package mage.server.web;

import mage.ObjectColor;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.constants.CardType;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.choices.Choice;
import mage.constants.PlayerAction;
import mage.interfaces.callback.ClientCallback;
import mage.interfaces.callback.ClientCallbackMethod;
import mage.players.PlayableObjectsList;
import mage.server.web.dto.Dto;
import mage.util.MultiAmountMessage;
import mage.view.AbilityPickerView;
import mage.view.AbilityView;
import mage.view.StackAbilityView;
import mage.view.CardView;
import mage.view.CardsView;
import mage.view.ExileView;
import mage.view.LookedAtView;
import mage.view.RevealedView;
import mage.view.SimpleCardView;
import mage.view.SimpleCardsView;
import mage.view.ChatMessage;
import mage.view.CombatGroupView;
import mage.view.CommandObjectView;
import mage.view.CommanderView;
import mage.view.CounterView;
import mage.view.GameClientMessage;
import mage.view.GameEndView;
import mage.view.GameView;
import mage.view.ManaPoolView;
import mage.view.PermanentView;
import mage.view.PlayerView;
import mage.view.SeatView;
import mage.view.TableClientMessage;
import mage.view.MatchView;
import mage.view.TableView;
import mage.view.UserRequestMessage;
import mage.view.UsersView;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Maps the engine's view objects to the wire DTOs. This is the only class that knows both sides.
 */
final class ViewMapper {

    private ViewMapper() {
    }

    /**
     * What the mapping needs besides the view itself. The engine does not mark attackers and blockers on the
     * cards (CardView.canAttack is never set on the server); like the Swing client, the gateway reads them from
     * the prompt's options.
     */
    private record Marks(PlayableObjectsList playable, Set<UUID> attackers, Set<UUID> blockers) {
        static final Marks NONE = new Marks(null, Set.of(), Set.of());
    }

    /** Maps the payload of a server callback. Returns null when the callback type has no DTO yet. */
    static Object payload(ClientCallback call) {
        return call.getData() instanceof WebCallbackHandler.Mapped mapped ? mapped.dto() : payload(call.getMethod(), call.getObjectId(), call.getData());
    }

    static Object payload(ClientCallbackMethod method, UUID objectId, Object data) {
        switch (method) {
            case GAME_INIT:
            case GAME_UPDATE:
            case REPLAY_INIT:
            case REPLAY_UPDATE:
                return data instanceof GameView ? gameEvent((GameView) data, null) : null;
            case GAME_CHOOSE_ABILITY:
                return data instanceof AbilityPickerView ? abilityEvent((AbilityPickerView) data) : null;
            case GAME_ERROR:
            case GAME_ASK:
            case GAME_TARGET:
            case GAME_SELECT:
            case GAME_CHOOSE_PILE:
            case GAME_CHOOSE_CHOICE:
            case GAME_PLAY_MANA:
            case GAME_PLAY_XMANA:
            case GAME_GET_AMOUNT:
            case GAME_GET_MULTI_AMOUNT:
            case GAME_UPDATE_AND_INFORM:
            case GAME_INFORM_PERSONAL:
            case GAME_OVER:
            case REPLAY_DONE:
                if (data instanceof GameClientMessage) {
                    return gameEvent((GameClientMessage) data);
                }
                if (data instanceof String) {
                    return new Dto.GameEvent(null, (String) data, null, null, null, null, null, null, null, null, null, null, null);
                }
                return null;
            case END_GAME_INFO:
                return data instanceof GameEndView ? gameEnd((GameEndView) data) : null;
            case CHATMESSAGE:
            case SERVER_MESSAGE:
                return data instanceof ChatMessage ? chat((ChatMessage) data) : null;
            case START_GAME:
            case JOINED_TABLE:
            case WATCHGAME:
                return data instanceof TableClientMessage ? tableEvent((TableClientMessage) data) : null;
            case REPLAY_GAME:
                // no data, the game id is the callback's object id
                return new Dto.TableEvent(null, null, null, str(objectId), null, false);
            case SIDEBOARD:
            case CONSTRUCT:
                return data instanceof TableClientMessage ? deckRequest((TableClientMessage) data, method == ClientCallbackMethod.CONSTRUCT) : null;
            case USER_REQUEST_DIALOG:
                return data instanceof UserRequestMessage ? userRequest((UserRequestMessage) data) : null;
            case SHOW_USERMESSAGE:
                if (data instanceof List && ((List<?>) data).size() == 2) {
                    return new Dto.Chat("", System.currentTimeMillis(), String.valueOf(((List<?>) data).get(1)), null, "USER_INFO", String.valueOf(((List<?>) data).get(0)));
                }
                return null;
            default:
                return null;
        }
    }

    // ---- game ----

    static Dto.GameEvent gameEvent(GameClientMessage m) {
        Choice choice = m.getChoice();
        List<String> amountLabels = null;
        List<MultiAmountMessage> amounts = m.getMessages();
        if (amounts != null) {
            amountLabels = amounts.stream().map(MultiAmountMessage::toString).collect(Collectors.toList());
        }
        Map<String, Serializable> opts = m.getOptions();
        Marks marks = new Marks(null, uuidSet(opts, "possibleAttackers"), uuidSet(opts, "possibleBlockers"));
        Object special = opts == null ? null : opts.get("specialButton");
        // like the Swing client: a "Special" button whenever the engine has special actions for this player (convoke,
        // delve and improvise while paying, turning a face-down creature up while holding priority)
        if (special == null && m.getGameView() != null && m.getGameView().getSpecial()) {
            special = "Special";
        }
        return new Dto.GameEvent(
                m.getGameView() == null ? null : game(m.getGameView(), marks),
                m.getMessage(),
                m.isFlag(),
                ids(m.getTargets()),
                cards(m.getCardsView1(), marks),
                cards(m.getCardsView2(), marks),
                m.getMin(),
                m.getMax(),
                options(m.getOptions()),
                choice == null ? null : choice(choice),
                null,
                amountLabels,
                special == null ? null : String.valueOf(special));
    }

    static Dto.GameEvent gameEvent(GameView view, String message) {
        return new Dto.GameEvent(game(view, Marks.NONE), message, null, null, null, null, null, null, null, null, null, null, null);
    }

    static Dto.GameEvent abilityEvent(AbilityPickerView view) {
        List<Dto.AbilityOption> abilities = new ArrayList<>();
        view.getChoices().forEach((id, text) -> abilities.add(new Dto.AbilityOption(id.toString(), text)));
        return new Dto.GameEvent(view.getGameView() == null ? null : game(view.getGameView(), Marks.NONE), view.getMessage(),
                null, null, null, null, null, null, null, null, abilities, null, null);
    }

    static Dto.Game game(GameView g, Marks marks) {
        Marks m = new Marks(g.getCanPlayObjects(), marks.attackers(), marks.blockers());
        PlayerView me = g.getMyPlayer();
        List<Dto.Player> players = new ArrayList<>();
        for (PlayerView p : g.getPlayers()) {
            players.add(player(p, m));
        }
        // the engine's turn list adds each player at the front (CircularList.add), so turns run backwards through
        // the order the view lists: send them in turn order. shortcut: ignores Aeon Engine's reversed turn order
        java.util.Collections.reverse(players);
        List<Dto.CombatGroup> combat = new ArrayList<>();
        for (CombatGroupView c : g.getCombat()) {
            combat.add(new Dto.CombatGroup(
                    str(c.getDefenderId()),
                    c.getDefenderName(),
                    c.isBlocked(),
                    keys(c.getAttackers()),
                    keys(c.getBlockers())));
        }
        return new Dto.Game(
                g.getTurn(),
                g.getPhase() == null ? null : g.getPhase().name(),
                g.getStep() == null ? null : g.getStep().name(),
                str(g.getActivePlayerId()),
                g.getPriorityPlayerName(),
                me == null ? null : str(me.getPlayerId()),
                players,
                cards(g.getMyHand(), m),
                cards(g.getStack(), m),
                combat,
                groups(g.getRevealed(), m),
                lookedAtGroups(g.getLookedAt()),
                exileGroups(g.getExile(), m),
                otherHands(g),
                groups(g.getCompanion(), m),
                m.playable() == null ? List.of() : m.playable().getObjects().keySet().stream().map(UUID::toString).toList());
    }

    /** Hands arrive as set codes and numbers only, the cards are built from the card database like the Swing client does. */
    private static List<Dto.CardGroup> otherHands(GameView g) {
        List<Dto.CardGroup> out = new ArrayList<>();
        for (Map<String, SimpleCardsView> hands : List.of(g.getWatchedHands(), g.getOpponentHands())) {
            for (Map.Entry<String, SimpleCardsView> hand : hands.entrySet()) {
                List<Dto.Card> cards = new ArrayList<>();
                for (SimpleCardView simple : hand.getValue().values()) {
                    Dto.Card card = fromDatabase(simple);
                    if (card != null) {
                        cards.add(card);
                    }
                }
                out.add(new Dto.CardGroup(hand.getKey(), cards));
            }
        }
        return out;
    }

    /** The whole card for a set code and number, null when the card database does not know it. */
    static Dto.Card fromDatabase(SimpleCardView simple) {
        mage.cards.repository.CardInfo info = mage.cards.repository.CardRepository.instance.findCard(simple.getExpansionSetCode(), simple.getCardNumber());
        mage.cards.Card card = info == null ? null : info.createMockCard();
        return card == null ? null : card(new CardView(card, simple), Marks.NONE);
    }

    private static List<Dto.CardGroup> groups(List<RevealedView> views, Marks marks) {
        List<Dto.CardGroup> out = new ArrayList<>();
        if (views != null) {
            for (RevealedView v : views) {
                out.add(new Dto.CardGroup(v.getName(), cards(v.getCards(), marks)));
            }
        }
        return out;
    }

    /** Looked-at cards come as ids with a set and number only, like hands: without a name some printings find no picture. */
    private static List<Dto.CardGroup> lookedAtGroups(List<LookedAtView> views) {
        List<Dto.CardGroup> out = new ArrayList<>();
        if (views != null) {
            for (LookedAtView v : views) {
                List<Dto.Card> cards = new ArrayList<>();
                if (v.getCards() != null) {
                    for (SimpleCardView c : v.getCards().values()) {
                        Dto.Card known = fromDatabase(c);
                        cards.add(known != null ? known : new Dto.Card(str(c.getId()), "", c.getExpansionSetCode(), c.getCardNumber(), "", 0,
                                List.of(), List.of(), List.of(), List.of(), List.of(), null, null, null, null,
                                false, false, false, false, null, false, false, false, null, List.of(), null, List.of(), null, null, null, 0, null, false, false));
                    }
                }
                out.add(new Dto.CardGroup(v.getName(), cards));
            }
        }
        return out;
    }

    private static List<Dto.CardGroup> exileGroups(List<ExileView> views, Marks marks) {
        List<Dto.CardGroup> out = new ArrayList<>();
        if (views != null) {
            for (ExileView v : views) {
                out.add(new Dto.CardGroup(v.getName(), cards(v, marks)));
            }
        }
        return out;
    }

        static Dto.Player player(PlayerView p, Marks marks) {
        List<Dto.Card> battlefield = new ArrayList<>();
        for (PermanentView perm : p.getBattlefield().values()) {
            battlefield.add(card(perm, marks));
        }
        List<Dto.Card> command = new ArrayList<>();
        for (CommandObjectView obj : p.getCommandObjectList()) {
            if (obj instanceof CardView) {
                command.add(card((CardView) obj, marks));
            } else {
                // emblems, dungeons and planes have no card behind them: name, rules and image only
                command.add(new Dto.Card(str(obj.getId()), obj.getName(), obj.getExpansionSetCode(), "", "", 0,
                        List.of(), List.of(), List.of(), List.of(), obj.getRules() == null ? List.of() : new ArrayList<>(obj.getRules()),
                        "", "", "", "", false, false, false, false, null,
                        marks.playable() != null && marks.playable().containsObject(obj.getId()), false, false, "COMMAND",
                        List.of(), null, List.of(), null, null, obj.getImageFileName(), obj.getImageNumber(), null, false, false));
            }
        }
        return new Dto.Player(
                str(p.getPlayerId()),
                p.getName(),
                p.getControlled(),
                // an outside bot plays a person's seat, show it as a computer
                p.isHuman() && !BotRegistry.isBotName(p.getName()),
                p.getLife(),
                p.getLibraryCount(),
                p.getTopCard() == null ? null : card(p.getTopCard(), marks),
                p.getHandCount(),
                p.isActive(),
                p.hasPriority(),
                p.hasLeft(),
                p.isMonarch(),
                p.isInitiative(),
                p.getWins(),
                p.getWinsNeeded(),
                Math.max(0, p.getPriorityTimeLeftSecs()),
                p.isTimerActive(),
                p.getDesignationNames() == null ? List.of() : new ArrayList<>(p.getDesignationNames()),
                counters(p.getCounters()),
                mana(p.getManaPool()),
                battlefield,
                cards(p.getGraveyard(), marks),
                cards(p.getExile(), marks),
                command,
                p.getStatesSavedSize(),
                cards(p.getSideboard(), marks),
                passedSkip(p));
    }

    private static String passedSkip(PlayerView p) {
        if (p.isPassedTurn()) return "PASS_PRIORITY_UNTIL_NEXT_TURN";
        if (p.isPassedUntilEndOfTurn()) return "PASS_PRIORITY_UNTIL_TURN_END_STEP";
        if (p.isPassedUntilNextMain()) return "PASS_PRIORITY_UNTIL_NEXT_MAIN_PHASE";
        if (p.isPassedAllTurns()) return "PASS_PRIORITY_UNTIL_MY_NEXT_TURN";
        if (p.isPassedUntilStackResolved()) return "PASS_PRIORITY_UNTIL_STACK_RESOLVED";
        if (p.isPassedUntilEndStepBeforeMyTurn()) return "PASS_PRIORITY_UNTIL_END_STEP_BEFORE_MY_NEXT_TURN";
        return null;
    }

    static Dto.Card card(CardView c, Marks marks) {
        return card(c, marks, true);
    }

    /** cards of a deck list, sorted by name so nothing tells their order in the library */
    static List<Dto.Card> deckCards(java.util.Collection<mage.cards.Card> cards) {
        return cards.stream().map(c -> card(new CardView(c), Marks.NONE, false))
                .sorted(java.util.Comparator.comparing(Dto.Card::name)).collect(java.util.stream.Collectors.toList());
    }

    private static Dto.Card card(CardView c, Marks marks, boolean withSource) {
        Dto.PermanentState state = null;
        if (c instanceof PermanentView) {
            PermanentView p = (PermanentView) c;
            List<String> printed = printedRules(p);
            state = new Dto.PermanentState(
                    p.isTapped(),
                    p.getDamage(),
                    p.hasSummoningSickness(),
                    p.isPhasedIn(),
                    p.isCopy(),
                    p.isFlipped(),
                    p.isTransformed(),
                    p.getNameController(),
                    strings(p.getAttachments()),
                    str(p.getAttachedTo()),
                    gainedRules(c.getRules(), printed),
                    lostRules(c.getRules(), printed),
                    p.getRestrictions() == null ? List.of() : new ArrayList<>(p.getRestrictions()),
                    p.getPtChanges().stream().map(x -> new Dto.PtChange(x.source, x.label, x.power, x.toughness, x.thisTurn)).collect(Collectors.toList()),
                    printed == null ? null : p.getOriginal().getPower(),
                    printed == null ? null : p.getOriginal().getToughness(),
                    p.getNameOwner() == null || p.getNameOwner().isEmpty() ? null : p.getNameOwner(),
                    c.getRules().stream().filter(r -> r.startsWith(mage.abilities.effects.common.continuous.ChangeTextTargetEffect.TextChangedAbility.PREFIX))
                            .collect(Collectors.toList()));
        }
        return new Dto.Card(
                str(c.getId()),
                displayName(c),
                c.getExpansionSetCode(),
                c.getCardNumber(),
                c.getManaCostStr(),
                c.getManaValue(),
                c.getCardTypes().stream().map(CardType::toString).collect(Collectors.toList()),
                c.getSubTypes().stream().map(SubType::toString).collect(Collectors.toList()),
                c.getSuperTypes().stream().map(SuperType::toString).collect(Collectors.toList()),
                colors(c.getColor()),
                c.getRules() == null ? List.of() : new ArrayList<>(c.getRules()),
                c.getPower(),
                c.getToughness(),
                // the engine writes "0" for both on every permanent with counters (a Saga with lore counters)
                c.getCardTypes().contains(CardType.PLANESWALKER) ? c.getLoyalty() : "",
                c.getCardTypes().contains(CardType.BATTLE) ? c.getDefense() : "",
                c.isFaceDown(),
                c.isToken(),
                c.isAbility(),
                // on the stack and on the battlefield too, where the engine sends it as an ordinary card with a commander's rules
                commanderInfo(c) != null,
                commanderInfo(c),
                marks.playable() != null && c.getId() != null && marks.playable().containsObject(c.getId()),
                marks.attackers().contains(c.getId()),
                marks.blockers().contains(c.getId()),
                c.getZone() == null ? null : c.getZone().name(),
                counters(c.getCounters()),
                state,
                c.getTargets() == null ? List.of() : strings(c.getTargets()),
                abilityId(c),
                abilityRule(c),
                c.getImageFileName(),
                c.getImageNumber(),
                withSource ? sourceOf(c, marks) : null,
                backFace(c),
                twoFaced(c));
    }

    private static final Pattern CAST_COUNT = Pattern.compile("(\\d+) times? played from the command zone");
    private static final Pattern COMMANDER_DAMAGE = Pattern.compile("did (\\d+) combat damage to player (.+?)\\.?$");

    /** Reads the commander lines the engine adds to a commander's rules, null for every other card. */
    static Dto.CommanderInfo commanderInfo(CardView c) {
        if (c.getRules() == null) {
            return null;
        }
        boolean commander = c instanceof CommanderView;
        int casts = 0;
        Map<String, Integer> damage = new LinkedHashMap<>();
        for (String rule : c.getRules()) {
            String text = stripTags(rule);
            if (!text.startsWith("Commander")) {
                continue;
            }
            commander = true;
            Matcher cast = CAST_COUNT.matcher(text);
            if (cast.find()) {
                casts = Integer.parseInt(cast.group(1));
            }
            Matcher dmg = COMMANDER_DAMAGE.matcher(text);
            if (dmg.find()) {
                damage.put(dmg.group(2).trim(), Integer.parseInt(dmg.group(1)));
            }
        }
        return commander ? new Dto.CommanderInfo(casts, casts * 2, damage) : null;
    }

    /** The card an ability view comes from, mapped without a source of its own. */
    private static Dto.Card sourceOf(CardView c, Marks marks) {
        CardView source = sourceView(c);
        return source == null ? null : card(source, marks, false);
    }

    private static CardView sourceView(CardView c) {
        if (c instanceof AbilityView) {
            return ((AbilityView) c).getSourceCard();
        }
        if (c instanceof StackAbilityView) {
            return ((StackAbilityView) c).getSourceCard();
        }
        return null;
    }

    /** The rules the permanent has before any effect, null when there is nothing to compare against (face down, another face, a copy). */
    private static List<String> printedRules(PermanentView p) {
        CardView original = p.getOriginal();
        if (original == null || p.isFaceDown() || original.getName() == null || !original.getName().equals(p.getName())) {
            return null;
        }
        return abilityRules(original.getRules());
    }

    /** The ability lines of a rules list: no hints, no "chosen color" notes, no commander bookkeeping. */
    private static List<String> abilityRules(List<String> rules) {
        List<String> out = new ArrayList<>();
        for (String rule : rules == null ? List.<String>of() : rules) {
            if (rule.startsWith(mage.abilities.hint.HintUtils.HINT_START_MARK)) {
                break;
            }
            if (!rule.startsWith("<font") && !rule.startsWith("<span") && !stripTags(rule).startsWith("Commander")) {
                out.add(rule);
            }
        }
        return out;
    }

    private static String ruleKey(String rule) {
        return stripTags(rule).replaceAll("\\s+", " ").toLowerCase(java.util.Locale.ROOT);
    }

    private static List<Integer> gainedRules(List<String> rules, List<String> printed) {
        if (printed == null || rules == null) {
            return List.of();
        }
        java.util.Set<String> keys = printed.stream().map(ViewMapper::ruleKey).collect(Collectors.toSet());
        List<String> current = abilityRules(rules);
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < rules.size(); i++) {
            if (current.contains(rules.get(i)) && !keys.contains(ruleKey(rules.get(i)))) {
                out.add(i);
            }
        }
        return out;
    }

    private static List<String> lostRules(List<String> rules, List<String> printed) {
        if (printed == null || rules == null) {
            return List.of();
        }
        java.util.Set<String> keys = abilityRules(rules).stream().map(ViewMapper::ruleKey).collect(Collectors.toSet());
        return printed.stream().filter(r -> !keys.contains(ruleKey(r))).collect(Collectors.toList());
    }

    /** The name to show: the display name, or the source card's name for views (such as triggers) that have no display name. */
    /** set|number|name of a card the database knows, whether it is the second face (cards are mapped on every update) */
    private static final Map<String, Boolean> BACK_FACES = new ConcurrentHashMap<>();

    /**
     * A modal double-faced card played or cast as its second face keeps the front's set and number, so the name tells
     * the faces apart. A transformed permanent says so itself (PermanentState.transformed).
     */
    private static boolean backFace(CardView c) {
        String set = c.getExpansionSetCode();
        if (c.isToken() || c.isAbility() || c.isFaceDown() || set == null || set.isEmpty() || c.getCardNumber() == null) {
            return false;
        }
        return BACK_FACES.computeIfAbsent(set + "|" + c.getCardNumber() + "|" + c.getName(), k -> {
            CardInfo front = CardRepository.instance.findCard(set, c.getCardNumber());
            return front != null && !front.getName().equals(c.getName())
                    && c.getName().equals(front.getDoubleFacedSecondSideName());
        });
    }

    private static final Map<String, Boolean> TWO_FACED = new ConcurrentHashMap<>();

    /** A transforming or modal double-faced card, from the card database: its printing has a picture of each face. */
    private static boolean twoFaced(CardView c) {
        String set = c.getExpansionSetCode();
        if (c.isToken() || c.isAbility() || c.isFaceDown() || set == null || set.isEmpty() || c.getCardNumber() == null || c.getCardNumber().isEmpty()) {
            return false;
        }
        return TWO_FACED.computeIfAbsent(set + "|" + c.getCardNumber(), k -> {
            CardInfo front = CardRepository.instance.findCard(set, c.getCardNumber());
            return front != null && !front.isMeldCard() && front.isDoubleFacedCard();
        });
    }

    private static String displayName(CardView c) {
        String name = c.getDisplayName();
        return name == null || name.isEmpty() ? c.getName() : name;
    }

    /** An ability the engine shows as a card has no set; the view of the ability itself is the card, or an inner view. */
    private static CardView abilityView(CardView c) {
        if (c.getAbility() != null) {
            return c.getAbility();
        }
        String set = c.getExpansionSetCode();
        return (set == null || set.isEmpty()) && c.getRules() != null && !c.getRules().isEmpty() ? c : null;
    }

    private static String abilityId(CardView c) {
        CardView ability = abilityView(c);
        return ability == null ? null : str(ability.getId());
    }

    private static String abilityRule(CardView c) {
        CardView ability = abilityView(c);
        if (ability == null || ability.getRules() == null || ability.getRules().isEmpty()) {
            return null;
        }
        // the engine's own wording for ordering, the source card's name stands in for {this}
        CardView source = sourceView(c);
        String name = source != null ? displayName(source) : displayName(c);
        return ability.getRules().get(0).replace("{this}", name == null ? "" : name);
    }

    private static String stripTags(String s) {
        return s == null ? "" : s.replaceAll("<[^>]*>", "").trim();
    }

    static List<Dto.Card> cards(CardsView view, Marks marks) {
        if (view == null) {
            return List.of();
        }
        List<Dto.Card> out = new ArrayList<>();
        for (CardView c : view.values()) {
            out.add(card(c, marks));
        }
        return out;
    }

    static Dto.Choice choice(Choice c) {
        Map<String, String> options = new LinkedHashMap<>();
        if (c.isKeyChoice() && c.getKeyChoices() != null) {
            options.putAll(c.getKeyChoices());
        } else if (c.getChoices() != null) {
            for (String s : c.getChoices()) {
                options.put(s, s);
            }
        }
        return new Dto.Choice(c.getMessage(), c.getSubMessage(), c.isRequired(), options);
    }

    static Dto.GameEnd gameEnd(GameEndView v) {
        List<Dto.Player> players = new ArrayList<>();
        if (v.getPlayers() != null) {
            for (PlayerView p : v.getPlayers()) {
                players.add(player(p, Marks.NONE));
            }
        }
        return new Dto.GameEnd(v.getGameInfo(), v.getMatchInfo(), v.getAdditionalInfo(),
                v.hasWon(), v.getWins(), v.getLoses(), v.getWinsNeeded(), players);
    }

    // ---- chat, lobby ----

    static Dto.Chat chat(ChatMessage m) {
        return new Dto.Chat(
                m.getUsername(),
                m.getTime() == null ? 0 : m.getTime().getTime(),
                m.getMessage(),
                m.getColor() == null ? null : m.getColor().name(),
                m.getMessageType() == null ? null : m.getMessageType().name(),
                m.getTurnInfo());
    }

    static Dto.TableEvent tableEvent(TableClientMessage m) {
        return new Dto.TableEvent(str(m.getRoomId()), str(m.getCurrentTableId()), str(m.getParentTableId()),
                str(m.getGameId()), str(m.getPlayerId()), m.getFlag());
    }

    static Dto.DeckRequest deckRequest(TableClientMessage m, boolean construct) {
        DeckSupport.DeckLists lists = DeckSupport.fromView(m.getDeck());
        return new Dto.DeckRequest(str(m.getCurrentTableId()), str(m.getParentTableId()), m.getTime(),
                construct || m.getFlag(), lists.name(), lists.main(), lists.sideboard());
    }

    static Dto.UserRequest userRequest(UserRequestMessage m) {
        List<Dto.RequestButton> buttons = new ArrayList<>();
        addButton(buttons, m.getButton1Text(), m.getButton1Action());
        addButton(buttons, m.getButton2Text(), m.getButton2Action());
        addButton(buttons, m.getButton3Text(), m.getButton3Action());
        return new Dto.UserRequest(m.getTitle(), m.getMessage(), str(m.getRelatedUserId()), m.getRelatedUserName(),
                str(m.getGameId()), str(m.getTableId()), str(m.getRoomId()), buttons);
    }

    private static void addButton(List<Dto.RequestButton> to, String text, PlayerAction action) {
        if (text != null) {
            to.add(new Dto.RequestButton(text, action == null ? null : action.name()));
        }
    }

    static Dto.RoomUser roomUser(UsersView u, long idleSecs, boolean drafting) {
        return new Dto.RoomUser(u.getUserName(), u.getFlagName(), u.getMatchHistory(), u.getMatchQuitRatio(),
                drafting ? "Drafting: 1" : u.getInfoGames(), u.getInfoPing(), u.getGeneralRating(), u.getConstructedRating(), u.getLimitedRating(), idleSecs);
    }

    static Dto.FinishedMatch finishedMatch(MatchView m) {
        List<String> games = new ArrayList<>();
        for (UUID g : m.getGames()) {
            games.add(g.toString());
        }
        return new Dto.FinishedMatch(str(m.getMatchId()), str(m.getTableId()), m.getName(), m.getGameType(), m.getDeckType(),
                m.getPlayers(), m.getResult(), m.getStartTime() == null ? 0 : m.getStartTime().getTime(),
                m.getEndTime() == null ? 0 : m.getEndTime().getTime(), games, m.isReplayAvailable(), m.isTournament(), m.isRated(), 0, java.util.Map.of());
    }

    static Dto.Table table(TableView t, String name, boolean owned, int turn) {
        List<Dto.Seat> seats = new ArrayList<>();
        for (SeatView s : t.getSeats()) {
            seats.add(new Dto.Seat(str(s.getPlayerId()), s.getPlayerName(),
                    s.getPlayerType() == null ? null : s.getPlayerType().name()));
        }
        return new Dto.Table(
                str(t.getTableId()),
                name,
                t.getControllerName(),
                owned,
                t.getGameType(),
                t.getDeckType(),
                t.getTableState() == null ? null : t.getTableState().name(),
                t.getSeatsInfo(),
                t.isTournament(),
                t.isPassworded(),
                t.getCreateTime() == null ? 0 : t.getCreateTime().getTime(),
                seats,
                t.getSkillLevel() == null ? null : t.getSkillLevel().name(),
                t.isRated(),
                t.getSpectatorsAllowed(),
                t.isLimited(),
                t.getQuitRatio(),
                t.getMinimumRating(),
                TableBrackets.of(t.getTableId()),
                Rematches.commander(t.getTableId()),
                turn);
    }

    // ---- helpers ----

    private static Dto.ManaPool mana(ManaPoolView m) {
        if (m == null) {
            return new Dto.ManaPool(0, 0, 0, 0, 0, 0, List.of());
        }
        // null from another XMage server: its mana pool view has no restricted parts (an addition of this fork)
        List<Dto.RestrictedMana> restricted = (m.getRestricted() == null ? List.<ManaPoolView>of() : m.getRestricted()).stream()
                .map(r -> new Dto.RestrictedMana(r.getRestriction(), r.getWhite(), r.getBlue(), r.getBlack(), r.getRed(), r.getGreen(), r.getColorless()))
                .collect(Collectors.toList());
        return new Dto.ManaPool(m.getWhite(), m.getBlue(), m.getBlack(), m.getRed(), m.getGreen(), m.getColorless(), restricted);
    }

    private static List<Dto.Counter> counters(List<CounterView> counters) {
        if (counters == null) {
            return List.of();
        }
        return counters.stream().map(c -> new Dto.Counter(c.getName(), c.getCount())).collect(Collectors.toList());
    }

    private static List<String> colors(ObjectColor color) {
        List<String> out = new ArrayList<>();
        if (color == null) {
            return out;
        }
        if (color.isWhite()) {
            out.add("W");
        }
        if (color.isBlue()) {
            out.add("U");
        }
        if (color.isBlack()) {
            out.add("B");
        }
        if (color.isRed()) {
            out.add("R");
        }
        if (color.isGreen()) {
            out.add("G");
        }
        return out;
    }

    private static Map<String, String> options(Map<String, Serializable> options) {
        if (options == null) {
            return null;
        }
        Map<String, String> out = new LinkedHashMap<>();
        options.forEach((k, v) -> out.put(k, String.valueOf(v)));
        return out;
    }

    private static Set<UUID> uuidSet(Map<String, Serializable> options, String key) {
        Object value = options == null ? null : options.get(key);
        Set<UUID> out = new java.util.HashSet<>();
        if (value instanceof Collection) {
            for (Object o : (Collection<?>) value) {
                if (o instanceof UUID) {
                    out.add((UUID) o);
                }
            }
        }
        return out;
    }

    private static List<String> ids(Set<UUID> ids) {
        return ids == null ? null : strings(ids);
    }

    private static List<String> strings(Collection<UUID> ids) {
        if (ids == null) {
            return List.of();
        }
        return ids.stream().map(UUID::toString).collect(Collectors.toList());
    }

    private static List<String> keys(CardsView view) {
        return view == null ? List.of() : strings(view.keySet());
    }

    private static String str(UUID id) {
        return id == null ? null : id.toString();
    }
}
