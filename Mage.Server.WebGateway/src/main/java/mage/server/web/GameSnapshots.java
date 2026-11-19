package mage.server.web;

import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.common.InfoEffect;
import mage.cards.Card;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.constants.CommanderCardType;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.Counter;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.Table;
import mage.game.command.Commander;
import mage.game.events.Listener;
import mage.game.events.TableEvent;
import mage.game.permanent.Permanent;
import mage.game.permanent.PermanentCard;
import mage.game.permanent.PermanentImpl;
import mage.game.permanent.PermanentToken;
import mage.game.permanent.token.Token;
import mage.players.Player;
import mage.util.CardUtil;
import mage.server.game.GameController;
import mage.watchers.common.CommanderInfoWatcher;
import mage.watchers.common.CommanderPlaysCountWatcher;
import mage.server.managers.ManagerFactory;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Writes every running game's board to a text file at the start of each turn's first main phase, and puts such a board
 * back into a new game. Rollback only lives in memory, so this is how a game survives a server restart or redeploy.
 * The file names cards, not engine objects, so it still loads after the engine's code has changed.
 * <p>
 * Lines are tab separated. {@code player} starts a player's section, the lines after it belong to that player:
 * <pre>
 * turn 7 / active alice / saved 2026-11-19T15:00:00Z
 * player alice / life 33 / counter poison 2
 * hand|library|graveyard|exile  SET  NUMBER  Name          (library top first)
 * battlefield  SET  NUMBER  Name  tapped|untapped  +1/+1=2,charge=1
 * token  className  Name  tapped|untapped  counters
 * commander  Name  ZONE  casts                            (where each commander is, and how often it was cast)
 * cmddamage  CommanderName  PlayerName  amount            (combat damage this commander dealt to a player)
 * </pre>
 */
final class GameSnapshots {

    private static final Logger logger = Logger.getLogger(GameSnapshots.class);

    static final Path DIR = Paths.get("saved", "snapshots");
    private static final long KEEP_MS = 30L * 24 * 3600 * 1000;

    /** game id to the turn last written, for every game that has a listener */
    private static final Map<UUID, Integer> watched = new ConcurrentHashMap<>();

    private GameSnapshots() {
    }

    /** Adds the listener to games that started since the last call. Runs every few seconds. */
    static void watchAll(ManagerFactory managers) {
        Set<UUID> live = new HashSet<>();
        for (GameController controller : managers.gameManager().getGameController().values()) {
            Table table = managers.tableManager().getTable(controller.getTableId());
            Game game = table == null || table.getMatch() == null ? null : table.getMatch().getGame();
            if (game == null) {
                continue;
            }
            live.add(game.getId());
            if (watched.putIfAbsent(game.getId(), 0) == null) {
                game.addTableEventListener((Listener<TableEvent>) event -> {
                    if (event.getEventType() == TableEvent.EventType.UPDATE) {
                        maybeSave(game);
                    }
                });
            }
        }
        watched.keySet().retainAll(live);
    }

    private static void maybeSave(Game game) {
        int turn = game.getTurnNum();
        if (game.getTurnStepType() != PhaseStep.PRECOMBAT_MAIN || !game.getStack().isEmpty()
                || Objects.equals(watched.get(game.getId()), turn)) {
            return;
        }
        try {
            Path dir = DIR.resolve(game.getId().toString());
            Files.createDirectories(dir);
            Path tmp = dir.resolve("turn.tmp");
            Files.write(tmp, write(game), StandardCharsets.UTF_8);
            Files.move(tmp, dir.resolve(String.format("turn-%03d.txt", turn)), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            watched.put(game.getId(), turn);
        } catch (Exception e) {
            // a later update in the same main phase tries again
            logger.warn("could not save the board of game " + game.getId(), e);
        }
    }

    static List<String> write(Game game) {
        List<String> out = new ArrayList<>();
        out.add("# XMage board snapshot. Load it from the Game menu of a new game with the same players and decks.");
        out.add("turn\t" + game.getTurnNum());
        Player active = game.getPlayer(game.getActivePlayerId());
        out.add("active\t" + (active == null ? "" : active.getName()));
        out.add("saved\t" + Instant.now());
        for (UUID playerId : game.getState().getPlayerList()) {
            Player p = game.getPlayer(playerId);
            if (p == null) {
                continue;
            }
            out.add("player\t" + p.getName());
            out.add("life\t" + p.getLife());
            for (Counter c : p.getCountersAsCopy().values()) {
                out.add("counter\t" + c.getName() + "\t" + c.getCount());
            }
            p.getHand().getCards(game).forEach(c -> out.add(card("hand", c)));
            p.getLibrary().getCards(game).forEach(c -> out.add(card("library", c)));
            p.getGraveyard().getCards(game).forEach(c -> out.add(card("graveyard", c)));
            game.getExile().getAllCards(game).stream().filter(c -> c.isOwnedBy(playerId)).forEach(c -> out.add(card("exile", c)));
            for (Permanent perm : game.getBattlefield().getAllPermanents()) {
                if (!perm.isOwnedBy(playerId)) {
                    continue;
                }
                String state = (perm.isTapped() ? "tapped" : "untapped") + "\t" + perm.getCounters(game).values().stream()
                        .map(c -> c.getName() + "=" + c.getCount()).collect(Collectors.joining(","));
                if (perm instanceof PermanentToken) {
                    Token token = ((PermanentToken) perm).getToken();
                    out.add("token\t" + token.getClass().getName() + "\t" + perm.getName() + "\t" + state);
                } else if (perm instanceof PermanentCard) {
                    out.add(card("battlefield", ((PermanentCard) perm).getCard()) + "\t" + state);
                }
            }
            for (UUID id : game.getCommandersIds(p, CommanderCardType.ANY, false)) {
                Card c = game.getCard(id);
                if (c == null) {
                    continue;
                }
                CommanderPlaysCountWatcher casts = game.getState().getWatcher(CommanderPlaysCountWatcher.class);
                out.add("commander\t" + c.getName() + "\t" + game.getState().getZone(id) + "\t" + (casts == null ? 0 : casts.getPlaysCount(id)));
                CommanderInfoWatcher damage = game.getState().getWatcher(CommanderInfoWatcher.class, id);
                if (damage != null) {
                    damage.getDamageToPlayer().forEach((target, amount) -> {
                        Player hit = game.getPlayer(target);
                        if (hit != null) {
                            out.add("cmddamage\t" + c.getName() + "\t" + hit.getName() + "\t" + amount);
                        }
                    });
                }
            }
        }
        return out;
    }

    private static String card(String zone, Card c) {
        Card main = c.getMainCard();
        return zone + "\t" + main.getExpansionSetCode() + "\t" + main.getCardNumber() + "\t" + main.getName();
    }

    /** One saved game: who played and which turns can be loaded. */
    static final class Saved {
        final String gameId;
        final List<String> players;
        final List<Integer> turns;
        /** whose turn each saved turn was */
        final List<String> active;
        final long saved;

        Saved(String gameId, List<String> players, List<Integer> turns, List<String> active, long saved) {
            this.gameId = gameId;
            this.players = players;
            this.turns = turns;
            this.active = active;
            this.saved = saved;
        }
    }

    /** Saved games that the named player was in, newest first. Also drops games older than 30 days. */
    static List<Saved> list(String playerName) throws IOException {
        List<Saved> result = new ArrayList<>();
        if (!Files.isDirectory(DIR)) {
            return result;
        }
        try (Stream<Path> games = Files.list(DIR)) {
            for (Path dir : games.collect(Collectors.toList())) {
                List<Path> files;
                try (Stream<Path> s = Files.list(dir)) {
                    files = s.filter(f -> f.getFileName().toString().matches("turn-\\d+\\.txt")).sorted().collect(Collectors.toList());
                }
                if (files.isEmpty()) {
                    continue;
                }
                long saved = Files.getLastModifiedTime(files.get(files.size() - 1)).toMillis();
                if (System.currentTimeMillis() - saved > KEEP_MS) {
                    // shortcut: age is the only cleanup, add a size cap if the disk ever fills
                    for (Path f : files) {
                        Files.deleteIfExists(f);
                    }
                    Files.deleteIfExists(dir);
                    continue;
                }
                List<String> players = Files.readAllLines(files.get(0), StandardCharsets.UTF_8).stream()
                        .filter(l -> l.startsWith("player\t")).map(l -> l.substring(7)).collect(Collectors.toList());
                if (!players.contains(playerName)) {
                    continue;
                }
                List<Integer> turns = new ArrayList<>();
                List<String> active = new ArrayList<>();
                for (Path f : files) {
                    turns.add(Integer.parseInt(f.getFileName().toString().replaceAll("\\D", "")));
                    try (Stream<String> head = Files.lines(f, StandardCharsets.UTF_8)) {
                        active.add(head.limit(5).filter(l -> l.startsWith("active\t")).map(l -> l.substring(7)).findFirst().orElse(""));
                    }
                }
                result.add(new Saved(dir.getFileName().toString(), players, turns, active, saved));
            }
        }
        result.sort(Comparator.comparingLong((Saved s) -> s.saved).reversed());
        return result;
    }

    static Path file(UUID gameId, int turn) {
        return DIR.resolve(gameId.toString()).resolve(String.format("turn-%03d.txt", turn));
    }

    /**
     * Replaces every player's zones, life and counters with the saved ones. Players are matched by name, the rest in
     * seat order. Call it only while the game waits for a player's answer, so the game thread is not running.
     *
     * @return what could not be put back, for the chat
     */
    static List<String> restore(Game game, List<String> lines) {
        List<String> problems = new ArrayList<>();
        // split into sections per player
        LinkedHashMap<String, List<String[]>> sections = new LinkedHashMap<>();
        List<String[]> current = null;
        for (String line : lines) {
            if (line.isEmpty() || line.startsWith("#")) {
                continue;
            }
            String[] f = line.split("\t", -1);
            if (f[0].equals("player")) {
                current = new ArrayList<>();
                sections.put(f[1], current);
            } else if (current != null) {
                current.add(f);
            }
        }
        Map<String, Player> byName = new LinkedHashMap<>();
        List<Player> unmatched = new ArrayList<>();
        for (UUID id : game.getState().getPlayerList()) {
            Player p = game.getPlayer(id);
            if (p != null && sections.containsKey(p.getName())) {
                byName.put(p.getName(), p);
            } else if (p != null) {
                unmatched.add(p);
            }
        }
        for (String name : sections.keySet()) {
            if (!byName.containsKey(name)) {
                if (unmatched.isEmpty()) {
                    problems.add("no seat for " + name);
                    continue;
                }
                byName.put(name, unmatched.remove(0));
            }
        }

        for (Map.Entry<String, Player> entry : byName.entrySet()) {
            restorePlayer(game, entry.getValue(), sections.get(entry.getKey()), problems);
        }
        for (Map.Entry<String, Player> entry : byName.entrySet()) {
            restoreCommanderInfo(game, entry.getValue(), sections.get(entry.getKey()), byName, problems);
        }
        game.applyEffects();
        // the turn was saved before the load, save it again with the loaded board
        watched.put(game.getId(), -1);
        maybeSave(game);
        return problems;
    }

    private static void restorePlayer(Game game, Player p, List<String[]> lines, List<String> problems) {
        Ability source = new SimpleStaticAbility(Zone.OUTSIDE, new InfoEffect("restored board"));
        source.setControllerId(p.getId());

        // commanders keep their card, everything else is made new
        Map<String, Card> commanders = new HashMap<>();
        for (UUID id : game.getCommandersIds(p, CommanderCardType.ANY, false)) {
            Card c = game.getCard(id);
            if (c != null) {
                commanders.put(c.getName(), c);
                game.getState().getCommand().removeIf(o -> o instanceof Commander && o.getId().equals(id));
            }
        }

        // empty the player's zones, without leave-the-battlefield triggers
        for (Permanent perm : game.getBattlefield().getAllPermanents()) {
            if (perm.isOwnedBy(p.getId())) {
                game.getBattlefield().removePermanent(perm.getId());
                game.getState().setZone(perm.getId(), Zone.OUTSIDE);
            }
        }
        Stream.of(p.getHand().getCards(game), p.getLibrary().getCards(game), p.getGraveyard().getCards(game))
                .flatMap(Collection::stream).forEach(c -> game.getState().setZone(c.getId(), Zone.OUTSIDE));
        p.getHand().clear();
        p.getLibrary().clear();
        p.getGraveyard().clear();
        for (Card c : game.getExile().getAllCards(game)) {
            if (c.isOwnedBy(p.getId())) {
                game.getExile().removeCard(c);
                game.getState().setZone(c.getId(), Zone.OUTSIDE);
            }
        }
        p.loseAllCounters(source, game);

        List<Card> library = new ArrayList<>(), hand = new ArrayList<>(), graveyard = new ArrayList<>(), exile = new ArrayList<>();
        Map<Card, String[]> battlefield = new LinkedHashMap<>();
        List<String[]> tokens = new ArrayList<>();
        Set<String> commandersInCommand = new HashSet<>();
        for (String[] f : lines) {
            switch (f[0]) {
                case "life":
                    p.setLife(Integer.parseInt(f[1]), game, source);
                    break;
                case "counter":
                    CounterType type = CounterType.findByName(f[1]);
                    if (type == null) {
                        problems.add(p.getName() + "'s " + f[1] + " counters");
                    } else {
                        p.addCounters(type.createInstance(Integer.parseInt(f[2])), p.getId(), source, game);
                    }
                    break;
                case "commander":
                    if (f[2].equals("COMMAND")) {
                        commandersInCommand.add(f[1]);
                    }
                    break;
                case "token":
                    tokens.add(f);
                    break;
                case "hand":
                case "library":
                case "graveyard":
                case "exile":
                case "battlefield":
                    Card card = commanders.remove(f[3]);
                    if (card == null) {
                        CardInfo info = CardRepository.instance.findCardWithPreferredSetAndNumber(f[3], f[1], f[2]);
                        card = info == null ? null : info.createCard();
                    }
                    if (card == null) {
                        problems.add(p.getName() + "'s " + f[3]);
                        break;
                    }
                    if (f[0].equals("battlefield")) {
                        battlefield.put(card, f);
                    } else {
                        (f[0].equals("hand") ? hand : f[0].equals("library") ? library : f[0].equals("graveyard") ? graveyard : exile).add(card);
                    }
                    break;
                default:
                    break;
            }
        }
        // cheat puts each library card on top, so the saved top card goes last
        Collections.reverse(library);
        game.cheat(p.getId(), library, hand, Collections.emptyList(), graveyard, Collections.emptyList(), exile);

        game.loadCards(battlefield.keySet(), p.getId());
        for (Map.Entry<Card, String[]> e : battlefield.entrySet()) {
            Card side = CardUtil.getDefaultCardSideForBattlefield(game, e.getKey());
            side.setZone(Zone.BATTLEFIELD, game);
            side.setOwnerId(p.getId());
            put(game, p, new PermanentCard(side, p.getId(), game), e.getValue()[4], e.getValue()[5], problems);
        }
        for (String[] f : tokens) {
            restoreToken(game, p, f, problems);
        }
        // commanders the file does not name anywhere else go back to the command zone
        for (Card c : commanders.values()) {
            if (!commandersInCommand.contains(c.getName())) {
                problems.add(p.getName() + "'s commander " + c.getName() + " went to the command zone");
            }
            game.addCommander(new Commander(c));
            game.getState().setZone(c.getId(), Zone.COMMAND);
        }
    }

    /** Commander tax and commander damage live in watchers, which have no setters. */
    private static void restoreCommanderInfo(Game game, Player p, List<String[]> lines, Map<String, Player> byName, List<String> problems) {
        Map<String, UUID> ids = new HashMap<>();
        for (UUID id : game.getCommandersIds(p, CommanderCardType.ANY, false)) {
            Card c = game.getCard(id);
            if (c != null) {
                ids.put(c.getName(), id);
            }
        }
        for (String[] f : lines) {
            UUID id = f.length > 3 ? ids.get(f[1]) : null;
            if (id == null) {
                continue;
            }
            if (f[0].equals("commander")) {
                try {
                    // shortcut: reflection on the watcher's private map, replace it if upstream adds a setter
                    java.lang.reflect.Field field = CommanderPlaysCountWatcher.class.getDeclaredField("playsCount");
                    field.setAccessible(true);
                    @SuppressWarnings("unchecked")
                    Map<UUID, Integer> plays = (Map<UUID, Integer>) field.get(game.getState().getWatcher(CommanderPlaysCountWatcher.class));
                    plays.put(id, Integer.parseInt(f[3]));
                } catch (Exception e) {
                    problems.add("commander tax of " + f[1]);
                }
            } else if (f[0].equals("cmddamage")) {
                CommanderInfoWatcher damage = game.getState().getWatcher(CommanderInfoWatcher.class, id);
                Player hit = byName.get(f[2]);
                if (damage == null || hit == null) {
                    problems.add("commander damage of " + f[1] + " to " + f[2]);
                } else {
                    damage.getDamageToPlayer().put(hit.getId(), Integer.parseInt(f[3]));
                }
            }
        }
        // tax and damage show on the card as rules lines, which the watcher only rewrites when asked
        for (UUID id : ids.values()) {
            CommanderInfoWatcher info = game.getState().getWatcher(CommanderInfoWatcher.class, id);
            if (info != null) {
                info.addCardInfoToCommander(game);
            }
        }
    }

    private static void addCounters(Game game, Permanent perm, String list, List<String> problems) {
        for (String part : list.split(",")) {
            int eq = part.lastIndexOf('=');
            if (eq < 1) {
                continue;
            }
            CounterType type = CounterType.findByName(part.substring(0, eq));
            if (type == null) {
                problems.add(part + " on " + perm.getName());
            } else {
                // straight into the counters, so "whenever counters are put" abilities do not fire
                perm.getCounters(game).addCounter(type.createInstance(Integer.parseInt(part.substring(eq + 1))));
            }
        }
    }

    /**
     * Puts a permanent down as the file describes it. It skips entering the battlefield on purpose: entering would
     * fire triggers, apply "enters tapped" and starting counters, and ask Clone-like cards questions while the game
     * thread waits for the same player.
     */
    private static void put(Game game, Player p, PermanentImpl perm, String tapped, String counters, List<String> problems) {
        game.getState().addCard(perm);
        game.addPermanent(perm, game.getState().getNextPermanentOrderNumber());
        perm.setZone(Zone.BATTLEFIELD, game);
        perm.removeSummoningSickness();
        perm.setTapped(tapped.equals("tapped"));
        perm.getCounters(game).clear();
        addCounters(game, perm, counters, problems);
        // start the continuous effects of its static abilities, as CardUtil.putCardOntoBattlefieldWithEffects does
        for (ContinuousEffect effect : game.getState().getContinuousEffects().getLayeredEffects(game)) {
            Optional<Ability> ability = game.getState().getContinuousEffects().getLayeredEffectAbilities(effect).stream().findFirst();
            if (ability.isPresent() && perm.getId().equals(ability.get().getSourceId())) {
                effect.init(ability.get(), game, p.getId());
            }
        }
    }

    private static void restoreToken(Game game, Player p, String[] f, List<String> problems) {
        Token token;
        try {
            token = (Token) Class.forName(f[1]).getConstructor().newInstance();
        } catch (Exception | LinkageError e) {
            problems.add(p.getName() + "'s " + f[2] + " token");
            return;
        }
        put(game, p, new PermanentToken(token, p.getId(), game), f[3], f[4], problems);
    }

    /** For the chat: which turn the file is and whose turn it was. */
    static String describe(List<String> lines) {
        String turn = "", active = "";
        for (String l : lines) {
            if (l.startsWith("turn\t")) {
                turn = l.substring(5);
            } else if (l.startsWith("active\t")) {
                active = l.substring(7);
            }
        }
        return "turn " + turn + (active.isEmpty() ? "" : ", " + active + "'s turn");
    }

}
