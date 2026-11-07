package mage.server.web;

import mage.ObjectColor;
import mage.constants.CardType;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.choices.Choice;
import mage.interfaces.callback.ClientCallback;
import mage.players.PlayableObjectsList;
import mage.server.web.dto.Dto;
import mage.util.MultiAmountMessage;
import mage.view.AbilityPickerView;
import mage.view.CardView;
import mage.view.CardsView;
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
import mage.view.TableView;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Maps the engine's view objects to the wire DTOs. This is the only class that knows both sides.
 */
final class ViewMapper {

    private ViewMapper() {
    }

    /** Maps the payload of a server callback. Returns null when the callback type has no DTO yet. */
    static Object payload(ClientCallback call) {
        Object data = call.getData();
        switch (call.getMethod()) {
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
                if (data instanceof GameClientMessage) {
                    return gameEvent((GameClientMessage) data);
                }
                if (data instanceof String) {
                    return new Dto.GameEvent(null, (String) data, null, null, null, null, null, null, null, null, null);
                }
                return null;
            case END_GAME_INFO:
                return data instanceof GameEndView ? gameEnd((GameEndView) data) : null;
            case CHATMESSAGE:
            case SERVER_MESSAGE:
                return data instanceof ChatMessage ? chat((ChatMessage) data) : null;
            case START_GAME:
            case JOINED_TABLE:
                return data instanceof TableClientMessage ? tableEvent((TableClientMessage) data) : null;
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
        return new Dto.GameEvent(
                m.getGameView() == null ? null : game(m.getGameView()),
                m.getMessage(),
                m.isFlag(),
                ids(m.getTargets()),
                cards(m.getCardsView1(), null),
                m.getMin(),
                m.getMax(),
                options(m.getOptions()),
                choice == null ? null : choice(choice),
                null,
                amountLabels);
    }

    static Dto.GameEvent gameEvent(GameView view, String message) {
        return new Dto.GameEvent(game(view), message, null, null, null, null, null, null, null, null, null);
    }

    static Dto.GameEvent abilityEvent(AbilityPickerView view) {
        List<Dto.AbilityOption> abilities = new ArrayList<>();
        view.getChoices().forEach((id, text) -> abilities.add(new Dto.AbilityOption(id.toString(), text)));
        return new Dto.GameEvent(view.getGameView() == null ? null : game(view.getGameView()), view.getMessage(),
                null, null, null, null, null, null, null, abilities, null);
    }

    static Dto.Game game(GameView g) {
        PlayableObjectsList playable = g.getCanPlayObjects();
        PlayerView me = g.getMyPlayer();
        List<Dto.Player> players = new ArrayList<>();
        for (PlayerView p : g.getPlayers()) {
            players.add(player(p, playable));
        }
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
                cards(g.getMyHand(), playable),
                cards(g.getStack(), playable),
                combat);
    }

    static Dto.Player player(PlayerView p, PlayableObjectsList playable) {
        List<Dto.Card> battlefield = new ArrayList<>();
        for (PermanentView perm : p.getBattlefield().values()) {
            battlefield.add(card(perm, playable));
        }
        List<Dto.Card> command = new ArrayList<>();
        for (CommandObjectView obj : p.getCommandObjectList()) {
            if (obj instanceof CardView) {
                command.add(card((CardView) obj, playable));
            }
        }
        return new Dto.Player(
                str(p.getPlayerId()),
                p.getName(),
                p.getControlled(),
                p.isHuman(),
                p.getLife(),
                p.getLibraryCount(),
                p.getHandCount(),
                p.isActive(),
                p.hasPriority(),
                p.hasLeft(),
                p.isMonarch(),
                p.isInitiative(),
                p.getWins(),
                p.getWinsNeeded(),
                counters(p.getCounters()),
                mana(p.getManaPool()),
                battlefield,
                cards(p.getGraveyard(), playable),
                cards(p.getExile(), playable),
                command);
    }

    static Dto.Card card(CardView c, PlayableObjectsList playable) {
        Dto.PermanentState state = null;
        if (c instanceof PermanentView) {
            PermanentView p = (PermanentView) c;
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
                    str(p.getAttachedTo()));
        }
        return new Dto.Card(
                str(c.getId()),
                c.getDisplayName(),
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
                c.getLoyalty(),
                c.getDefense(),
                c.isFaceDown(),
                c.isToken(),
                c.isAbility(),
                c instanceof CommanderView,
                commanderInfo(c),
                playable != null && c.getId() != null && playable.containsObject(c.getId()),
                c.isCanAttack(),
                c.isCanBlock(),
                c.getZone() == null ? null : c.getZone().name(),
                counters(c.getCounters()),
                state);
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

    private static String stripTags(String s) {
        return s == null ? "" : s.replaceAll("<[^>]*>", "").trim();
    }

    static List<Dto.Card> cards(CardsView view, PlayableObjectsList playable) {
        if (view == null) {
            return List.of();
        }
        List<Dto.Card> out = new ArrayList<>();
        for (CardView c : view.values()) {
            out.add(card(c, playable));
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
        return new Dto.GameEnd(v.getGameInfo(), v.getMatchInfo(), v.getAdditionalInfo(),
                v.hasWon(), v.getWins(), v.getLoses(), v.getWinsNeeded());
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

    static Dto.Table table(TableView t, boolean owned) {
        List<Dto.Seat> seats = new ArrayList<>();
        for (SeatView s : t.getSeats()) {
            seats.add(new Dto.Seat(str(s.getPlayerId()), s.getPlayerName(),
                    s.getPlayerType() == null ? null : s.getPlayerType().name()));
        }
        return new Dto.Table(
                str(t.getTableId()),
                t.getTableName(),
                t.getControllerName(),
                owned,
                t.getGameType(),
                t.getDeckType(),
                t.getTableState() == null ? null : t.getTableState().name(),
                t.getSeatsInfo(),
                t.isTournament(),
                t.isPassworded(),
                t.getCreateTime() == null ? 0 : t.getCreateTime().getTime(),
                seats);
    }

    // ---- helpers ----

    private static Dto.ManaPool mana(ManaPoolView m) {
        if (m == null) {
            return new Dto.ManaPool(0, 0, 0, 0, 0, 0);
        }
        return new Dto.ManaPool(m.getWhite(), m.getBlue(), m.getBlack(), m.getRed(), m.getGreen(), m.getColorless());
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
