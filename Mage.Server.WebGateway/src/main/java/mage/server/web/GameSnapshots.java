package mage.server.web;

import mage.MageObject;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.costs.mana.ManaCosts;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.common.continuous.BecomesFaceDownCreatureEffect;
import mage.abilities.effects.common.continuous.BecomesFaceDownCreatureEffect.FaceDownType;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.common.InfoEffect;
import mage.cards.Card;
import mage.cards.DoubleFacedCard;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.constants.CommanderCardType;
import mage.constants.Duration;
import mage.constants.MatchBufferTime;
import mage.constants.MatchTimeLimit;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.Counter;
import mage.counters.CounterType;
import mage.designations.CitysBlessing;
import mage.designations.DesignationType;
import mage.designations.Initiative;
import mage.designations.Monarch;
import mage.game.Game;
import mage.game.Table;
import mage.game.command.CommandObject;
import mage.game.command.Commander;
import mage.game.command.Emblem;
import mage.game.events.Listener;
import mage.game.events.TableEvent;
import mage.game.permanent.Permanent;
import mage.game.permanent.PermanentCard;
import mage.game.permanent.PermanentImpl;
import mage.game.permanent.PermanentToken;
import mage.game.permanent.token.Token;
import mage.players.Player;
import mage.util.CardUtil;
import mage.utils.timer.PriorityTimer;
import mage.util.functions.CopyTokenFunction;
import mage.util.functions.EmptyCopyApplier;
import mage.server.game.GameController;
import mage.watchers.common.CommanderInfoWatcher;
import mage.watchers.common.CommanderPlaysCountWatcher;
import mage.server.managers.ManagerFactory;
import org.apache.log4j.Logger;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.SecureRandom;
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
 * Writes every running game's board to a file at the start of each turn's first main phase, and puts such a board
 * back into a new game once every player agrees. Rollback only lives in memory, so this is how a game survives a server
 * restart or redeploy. The file names cards, not engine objects, so it still loads after the engine's code has changed.
 * With {@code SNAPSHOT_KEY} set the files are AES-GCM encrypted with that key, see {@link #seal}.
 * <p>
 * Lines are tab separated. {@code player} starts a player's section, the lines after it belong to that player:
 * <pre>
 * turn 7 / active alice / saved 2026-11-19T15:00:00Z
 * monarch alice / initiative bob / daynight day|night      (only when the game has them)
 * timer  matchSeconds  bufferSeconds                    (0 0 without a match timer)
 * player alice / life 33 / counter poison 2 / speed 2 / citysblessing
 * timeleft  seconds                                      (only with a match timer)
 * hand|library|graveyard  SET  NUMBER  Name               (library top first)
 * exile  SET  NUMBER  Name  time=3  facedown|up
 * battlefield  SET  NUMBER  Name  tapped|untapped  +1/+1=2,charge=1  controller  face  index  attachedTo  copyOf
 * token  className  Name  tapped|untapped  counters  controller  face  index  attachedTo  copyOf
 * emblem  className
 * commander  Name  ZONE  casts                            (where each commander is, and how often it was cast)
 * cmddamage  CommanderName  PlayerName  amount            (combat damage this commander dealt to a player)
 * </pre>
 * {@code face} is front, transformed or facedown:MORPHED (any BecomesFaceDownCreatureEffect.FaceDownType).
 * {@code copyOf} is SET|NUMBER|Name of the card a copy copies, or empty. {@code index} numbers the permanents of the whole file. {@code attachedTo} is the index of the permanent an Aura or
 * Equipment is on, {@code p:Name} for an Aura on a player, or empty. Files from before these fields still load.
 */
final class GameSnapshots {

    private static final Logger logger = Logger.getLogger(GameSnapshots.class);

    static final Path DIR = Paths.get("saved", "snapshots");
    private static final long KEEP_MS = 30L * 24 * 3600 * 1000;
    /** the newest turns of a game that are kept; a long game wrote one file a turn without end */
    static final int MAX_TURNS = 30;
    private static long lastPrune;

    /** game id to the turn last written, for every game that has a listener */
    private static final Map<UUID, Integer> watched = new ConcurrentHashMap<>();

    /** A load a player asked for: the board, and who still has to agree. */
    static final class Load {
        final List<String> lines;
        final Set<String> waiting = ConcurrentHashMap.newKeySet();
        /** sent with the question, so an answer to an older request does not count for this one */
        final String nonce = UUID.randomUUID().toString();

        Load(List<String> lines, Collection<String> waiting) {
            this.lines = lines;
            this.waiting.addAll(waiting);
        }
    }

    /** game id to the load waiting for answers, or for a safe moment once everyone agreed */
    static final Map<UUID, Load> loads = new ConcurrentHashMap<>();

    private static final String MAGIC = "XMSNAP1\n";
    private static final SecretKeySpec KEY = key();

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
            applyAgreed(game, table, controller);
            FinishedStore.note(game.getId().toString(), new FinishedStore.Facts(game.getTurnNum(), commanders(game)));
            Metrics.game(game, table);
        }
        Metrics.live(live);
        watched.keySet().retainAll(live);
        loads.keySet().retainAll(live);
        // old games go once an hour, not only when someone happens to list saved boards
        if (System.currentTimeMillis() - lastPrune > 3_600_000L) {
            lastPrune = System.currentTimeMillis();
            pruneOld();
            FinishedStore.pruneReplays();
            InboxStore.pruneGuests();
        }
    }

    private static Map<String, String> commanders(Game game) {
        Map<String, String> out = new java.util.LinkedHashMap<>();
        for (Player p : game.getPlayers().values()) {
            String names = game.getCommandersIds(p, mage.constants.CommanderCardType.COMMANDER_OR_OATHBREAKER, false).stream()
                    .map(game::getCard).filter(java.util.Objects::nonNull).map(mage.cards.Card::getName).collect(Collectors.joining(" & "));
            if (!names.isEmpty()) {
                out.put(p.getName(), names);
            }
        }
        return out;
    }

    /** Deletes the saved boards of games whose last save is older than KEEP_MS. */
    static void pruneOld() {
        if (!Files.isDirectory(DIR)) {
            return;
        }
        try (Stream<Path> games = Files.list(DIR)) {
            for (Path dir : games.filter(Files::isDirectory).collect(Collectors.toList())) {
                List<Path> files;
                try (Stream<Path> s = Files.list(dir)) {
                    files = s.collect(Collectors.toList());
                }
                long newest = 0;
                for (Path f : files) {
                    newest = Math.max(newest, Files.getLastModifiedTime(f).toMillis());
                }
                if (System.currentTimeMillis() - newest > KEEP_MS) {
                    for (Path f : files) {
                        Files.deleteIfExists(f);
                    }
                    Files.deleteIfExists(dir);
                }
            }
        } catch (IOException e) {
            logger.warn("could not prune old saved boards", e);
        }
    }

    /** Keeps the newest MAX_TURNS turn files of one game. */
    static void keepNewest(Path dir) throws IOException {
        List<Path> turns;
        try (Stream<Path> s = Files.list(dir)) {
            turns = s.filter(f -> f.getFileName().toString().matches("turn-\\d+\\.(snap|txt)"))
                    .sorted(java.util.Comparator.comparingInt(f -> Integer.parseInt(f.getFileName().toString().replaceAll("\\D", ""))))
                    .collect(Collectors.toList());
        }
        for (int i = 0; i < turns.size() - MAX_TURNS; i++) {
            Files.deleteIfExists(turns.get(i));
        }
    }

    /**
     * Puts down a load everyone agreed to, once the game thread waits for the priority player in a first main phase
     * with an empty stack.
     * While this holds the player's response lock the game thread cannot come out of its wait, so the board is safe
     * to change from here.
     */
    private static void applyAgreed(Game game, Table table, GameController controller) {
        Load load = loads.get(game.getId());
        Player p = game.getPlayer(game.getPriorityPlayerId());
        Object response = load == null || !load.waiting.isEmpty() || p == null ? null : field(p, "response");
        if (response == null) {
            return;
        }
        synchronized (response) {
            // boards are saved in the first main phase, loading in another step would leave combat or a draw behind
            if (!Boolean.TRUE.equals(field(p, "responseOpenedForAnswer")) || !game.getStack().isEmpty()
                    || game.getTurnStepType() != PhaseStep.PRECOMBAT_MAIN || !loads.remove(game.getId(), load)) {
                return;
            }
            boolean set = false;
            String said;
            try {
                // before restore, which saves the loaded board again
                String rules = restoreTimer(game, table, controller, load.lines);
                List<String> problems = restore(game, load.lines);
                if (rules != null) {
                    game.informPlayers(rules);
                }
                // a puzzle's board comes from no turn
                said = (load.lines.stream().noneMatch(l -> l.startsWith("turn\t")) ? "The board is set" : "Loaded the saved board of " + describe(load.lines))
                        + (problems.isEmpty() ? "" : ". Not put back: " + String.join(", ", problems));
                set = true;
                Metrics.boardLoaded(game.getId(), load.lines.stream().noneMatch(l -> l.startsWith("turn\t")));
            } catch (Exception e) {
                // restore empties the zones first, so a failure part way leaves a broken board
                logger.warn("could not load a saved board into game " + game.getId(), e);
                said = "Loading the saved board failed part way (" + e + "). Use Rollback to go back to the start of this turn";
            }
            game.informPlayers(said);
            controller.sendFreshGameViews();
            // after the views: the page takes its cover off with this
            WebSession.tellBoardLoaded(game.getId(), set, said);
        }
    }

    /** shortcut: reads HumanPlayer's private wait state by name, replace it if upstream exposes it; null for AI players */
    static Object field(Object o, String name) {
        for (Class<?> c = o.getClass(); c != null; c = c.getSuperclass()) {
            try {
                java.lang.reflect.Field f = c.getDeclaredField(name);
                f.setAccessible(true);
                return f.get(o);
            } catch (NoSuchFieldException e) {
                // look in the superclass
            } catch (IllegalAccessException e) {
                return null;
            }
        }
        return null;
    }

    /** Sets a private field of the engine's own class. */
    static void setField(Object o, String name, Object value) {
        try {
            java.lang.reflect.Field f = o.getClass().getDeclaredField(name);
            f.setAccessible(true);
            f.set(o, value);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }

    private static SecretKeySpec key() {
        String secret = System.getenv("SNAPSHOT_KEY");
        if (secret == null || secret.isEmpty()) {
            logger.warn("SNAPSHOT_KEY is not set, saved boards are written as plain text");
            return null;
        }
        try {
            return new SecretKeySpec(MessageDigest.getInstance("SHA-256").digest(secret.getBytes(StandardCharsets.UTF_8)), "AES");
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    /** The file's bytes: MAGIC, a random 12 byte IV, then the AES-GCM encrypted lines. Plain text without a key. */
    static byte[] seal(List<String> lines) throws Exception {
        byte[] text = (String.join("\n", lines) + "\n").getBytes(StandardCharsets.UTF_8);
        if (KEY == null) {
            return text;
        }
        byte[] iv = new byte[12];
        new SecureRandom().nextBytes(iv);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, iv));
        byte[] magic = MAGIC.getBytes(StandardCharsets.US_ASCII);
        byte[] body = cipher.doFinal(text);
        byte[] out = Arrays.copyOf(magic, magic.length + iv.length + body.length);
        System.arraycopy(iv, 0, out, magic.length, iv.length);
        System.arraycopy(body, 0, out, magic.length + iv.length, body.length);
        return out;
    }

    /** Reads a file {@link #seal} wrote. Files without MAGIC are plain text, as the server wrote them before the key. */
    static List<String> open(Path file) throws Exception {
        byte[] data = Files.readAllBytes(file);
        byte[] magic = MAGIC.getBytes(StandardCharsets.US_ASCII);
        if (data.length < magic.length + 12 || !Arrays.equals(Arrays.copyOf(data, magic.length), magic)) {
            return Arrays.asList(new String(data, StandardCharsets.UTF_8).split("\n"));
        }
        if (KEY == null) {
            throw new IllegalStateException("This saved board is encrypted and the server has no SNAPSHOT_KEY");
        }
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, KEY, new GCMParameterSpec(128, data, magic.length, 12));
        byte[] text = cipher.doFinal(data, magic.length + 12, data.length - magic.length - 12);
        return Arrays.asList(new String(text, StandardCharsets.UTF_8).split("\n"));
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
            Files.write(tmp, seal(write(game)));
            Files.move(tmp, dir.resolve(String.format("turn-%03d.snap", turn)), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            watched.put(game.getId(), turn);
            keepNewest(dir);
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
        Player monarch = game.getMonarchId() == null ? null : game.getPlayer(game.getMonarchId());
        Player initiative = game.getInitiativeId() == null ? null : game.getPlayer(game.getInitiativeId());
        if (monarch != null) {
            out.add("monarch\t" + monarch.getName());
        }
        if (initiative != null) {
            out.add("initiative\t" + initiative.getName());
        }
        if (game.hasDayNight()) {
            out.add("daynight\t" + (game.checkDayNight(true) ? "day" : "night"));
        }
        out.add("timer\t" + game.getPriorityTime() + "\t" + game.getBufferTime());
        Map<UUID, Integer> index = new HashMap<>();
        for (Permanent perm : game.getBattlefield().getAllPermanents()) {
            index.put(perm.getId(), index.size());
        }
        for (UUID playerId : game.getState().getPlayerList()) {
            Player p = game.getPlayer(playerId);
            if (p == null) {
                continue;
            }
            out.add("player\t" + p.getName());
            out.add("life\t" + p.getLife());
            if (game.getPriorityTime() > 0) {
                out.add("timeleft\t" + p.getPriorityTimeLeft());
            }
            for (Counter c : p.getCountersAsCopy().values()) {
                out.add("counter\t" + c.getName() + "\t" + c.getCount());
            }
            if (p.getSpeed() > 0) {
                out.add("speed\t" + p.getSpeed());
            }
            if (p.hasDesignation(DesignationType.CITYS_BLESSING)) {
                out.add("citysblessing");
            }
            p.getHand().getCards(game).forEach(c -> out.add(card("hand", c)));
            p.getLibrary().getCards(game).forEach(c -> out.add(card("library", c)));
            p.getGraveyard().getCards(game).forEach(c -> out.add(card("graveyard", c)));
            game.getExile().getAllCards(game).stream().filter(c -> c.isOwnedBy(playerId)).forEach(c -> out.add(card("exile", c)
                    + "\t" + counters(c.getCounters(game).values()) + "\t" + (c.isFaceDown(game) ? "facedown" : "up")));
            for (CommandObject o : game.getState().getCommand()) {
                if (o instanceof Emblem && playerId.equals(o.getControllerId())) {
                    out.add("emblem\t" + o.getClass().getName());
                }
            }
            for (Permanent perm : game.getBattlefield().getAllPermanents()) {
                if (!perm.isOwnedBy(playerId)) {
                    continue;
                }
                Player controller = game.getPlayer(perm.getControllerId());
                Player enchanted = perm.getAttachedTo() == null ? null : game.getPlayer(perm.getAttachedTo());
                Integer on = perm.getAttachedTo() == null ? null : index.get(perm.getAttachedTo());
                FaceDownType faceDown = BecomesFaceDownCreatureEffect.findFaceDownType(game, perm);
                MageObject copyOf = perm instanceof PermanentToken && ((PermanentToken) perm).getToken().getCopySourceCard() != null
                        ? ((PermanentToken) perm).getToken().getCopySourceCard() : perm.isCopy() ? perm.getCopyFrom() : null;
                String state = (perm.isTapped() ? "tapped" : "untapped") + "\t" + counters(perm.getCounters(game).values())
                        + "\t" + (controller == null ? "" : controller.getName())
                        + "\t" + (faceDown != null ? "facedown:" + faceDown : perm.isTransformed() ? "transformed" : "front")
                        + "\t" + index.get(perm.getId())
                        + "\t" + (enchanted != null ? "p:" + enchanted.getName() : on != null ? on : "")
                        + "\t" + (copyOf instanceof Card ? card("", (Card) copyOf).substring(1).replace('\t', '|') : "");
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

    private static String counters(Collection<Counter> counters) {
        return counters.stream().map(c -> c.getName() + "=" + c.getCount()).collect(Collectors.joining(","));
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
        /** the match timer in seconds, 0 for none, -1 for files from before it was saved */
        final int timer;

        Saved(String gameId, List<String> players, List<Integer> turns, List<String> active, long saved, int timer) {
            this.gameId = gameId;
            this.players = players;
            this.turns = turns;
            this.active = active;
            this.saved = saved;
            this.timer = timer;
        }
    }

    /** Saved games that any of the named players was in, newest first. Also drops games older than 30 days. */
    static List<Saved> list(Collection<String> playerNames) throws IOException {
        List<Saved> result = new ArrayList<>();
        if (!Files.isDirectory(DIR)) {
            return result;
        }
        try (Stream<Path> games = Files.list(DIR)) {
            for (Path dir : games.collect(Collectors.toList())) {
                List<Path> files;
                try (Stream<Path> s = Files.list(dir)) {
                    files = s.filter(f -> f.getFileName().toString().matches("turn-\\d+\\.(snap|txt)")).sorted().collect(Collectors.toList());
                }
                if (files.isEmpty()) {
                    continue;
                }
                long saved = Files.getLastModifiedTime(files.get(files.size() - 1)).toMillis();
                if (System.currentTimeMillis() - saved > KEEP_MS) {
                    for (Path f : files) {
                        Files.deleteIfExists(f);
                    }
                    Files.deleteIfExists(dir);
                    continue;
                }
                List<String> players = new ArrayList<>();
                List<Integer> turns = new ArrayList<>();
                List<String> active = new ArrayList<>();
                int timer;
                try {
                    List<String> first = open(files.get(0));
                    players = first.stream()
                            .filter(l -> l.startsWith("player\t")).map(l -> l.substring(7)).collect(Collectors.toList());
                    timer = timer(first);
                    // every person now at the table played that game: one shared name must not bring in a stranger's board
                    if (!players.containsAll(playerNames)) {
                        continue;
                    }
                    for (Path f : files) {
                        turns.add(Integer.parseInt(f.getFileName().toString().replaceAll("\\D", "")));
                        active.add(open(f).stream().limit(5).filter(l -> l.startsWith("active\t")).map(l -> l.substring(7)).findFirst().orElse(""));
                    }
                } catch (Exception e) {
                    // a wrong key or a damaged file must not hide the other saved games
                    logger.warn("could not read the saved boards in " + dir, e);
                    continue;
                }
                result.add(new Saved(dir.getFileName().toString(), players, turns, active, saved, timer));
            }
        }
        result.sort(Comparator.comparingLong((Saved s) -> s.saved).reversed());
        return result;
    }

    static Path file(UUID gameId, int turn) {
        Path snap = DIR.resolve(gameId.toString()).resolve(String.format("turn-%03d.snap", turn));
        return Files.exists(snap) ? snap : DIR.resolve(gameId.toString()).resolve(String.format("turn-%03d.txt", turn));
    }

    /**
     * Replaces every player's zones, life and counters and the turn number with the saved ones. Players are matched by
     * name, the rest in seat order. Call it only while the game waits for a player's answer, so the game thread is not
     * running.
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
            } else if (p != null && !p.isHuman()) {
                // only a computer takes over a seat of the saved game, never a person, who would see that player's hand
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

        Map<String, Permanent> byIndex = new HashMap<>();
        Map<Permanent, String> attachedTo = new LinkedHashMap<>();
        for (Map.Entry<String, Player> entry : byName.entrySet()) {
            restorePlayer(game, entry.getValue(), sections.get(entry.getKey()), byName, byIndex, attachedTo, problems);
        }
        attach(game, byName, byIndex, attachedTo, problems);
        restoreGlobals(game, lines, byName, problems);
        for (Map.Entry<String, Player> entry : byName.entrySet()) {
            restoreCommanderInfo(game, entry.getValue(), sections.get(entry.getKey()), byName, problems);
        }
        game.applyEffects();
        // so Rollback can go back to the loaded board
        game.saveRollBackGameState();
        // the turn was saved before the load, save it again with the loaded board
        watched.put(game.getId(), -1);
        maybeSave(game);
        return problems;
    }

    /** The saved match timer in seconds, 0 for none, -1 for files from before it was saved. */
    static int timer(List<String> lines) {
        return lines.stream().filter(l -> l.startsWith("timer\t")).map(l -> Integer.parseInt(l.split("\t")[1].trim())).findFirst().orElse(-1);
    }

    /** Says how a load would change the game's timer rules, or "" when it would not. */
    static String timerNote(Game game, List<String> lines) {
        int saved = timer(lines);
        if (saved > 0 && game.getPriorityTime() == 0) {
            return " That game had a " + (saved / 60) + " minute match timer, loading it turns this game's timer on.";
        }
        if (saved > 0 && saved != game.getPriorityTime()) {
            return " That game had a " + (saved / 60) + " minute match timer, loading it sets this game's clocks to the saved ones.";
        }
        return saved == 0 && game.getPriorityTime() > 0 ? " That game had no match timer, loading it turns this game's timer off." : "";
    }

    /**
     * Gives the game the saved board's match timer, turning it on or off when the new game was made with other rules,
     * and each player's saved time left. Files from before the timer was saved leave the timer as it is.
     *
     * @return a line for the chat when the rules changed, else null
     */
    @SuppressWarnings("unchecked")
    static String restoreTimer(Game game, Table table, GameController controller, List<String> lines) {
        String[] t = lines.stream().filter(l -> l.startsWith("timer\t")).map(l -> l.split("\t", -1)).findFirst().orElse(null);
        if (t == null) {
            return null;
        }
        int limit = Integer.parseInt(t[1].trim());
        int buffer = t.length > 2 ? Integer.parseInt(t[2].trim()) : 0;
        Map<String, Integer> left = new HashMap<>();
        String name = null;
        for (String line : lines) {
            String[] f = line.split("\t", -1);
            if (f[0].equals("player")) {
                name = f[1];
            } else if (f[0].equals("timeleft") && name != null) {
                left.put(name, Integer.parseInt(f[1].trim()));
            }
        }
        boolean changed = (limit > 0) != (game.getPriorityTime() > 0);
        game.setPriorityTime(limit);
        game.setBufferTime(buffer);
        // the next game of the match takes its timer from the options
        if (table != null && table.getMatch() != null) {
            Arrays.stream(MatchTimeLimit.values()).filter(m -> m.getPrioritySecs() == limit).findFirst()
                    .ifPresent(table.getMatch().getOptions()::setMatchTimeLimit);
            Arrays.stream(MatchBufferTime.values()).filter(m -> m.getBufferSecs() == buffer).findFirst()
                    .ifPresent(table.getMatch().getOptions()::setMatchBufferTime);
        }
        // shortcut: reads GameController's private timer map by name, replace it if upstream exposes it
        Map<UUID, PriorityTimer> timers = (Map<UUID, PriorityTimer>) field(controller, "timers");
        if (limit == 0) {
            if (timers != null) {
                // a running timer would still make its player lose on time
                timers.values().forEach(PriorityTimer::cancel);
                timers.clear();
            }
            game.getPlayers().values().forEach(p -> p.setPriorityTimeLeft(0));
            return changed ? "The saved game had no match timer, so this game's timer is now off" : null;
        }
        for (Player p : game.getPlayers().values()) {
            p.setPriorityTimeLeft(left.getOrDefault(p.getName(), limit));
            p.setBufferTimeLeft(buffer);
            PriorityTimer timer = timers == null ? null : timers.get(p.getId());
            if (timer != null) {
                timer.setCount(p.getPriorityTimeLeft());
            }
        }
        // the player being waited for already passed resumeTimer while the game had no timer; this makes the timer,
        // the other players get theirs the next time they are waited for
        Player waited = game.getPlayer(game.getPriorityPlayerId());
        if (waited != null && timers != null && !timers.containsKey(waited.getTurnControlledBy())) {
            game.resumeTimer(waited.getTurnControlledBy());
        }
        return changed ? "The saved game had a match timer of " + (limit / 60) + " minutes, so this game's timer is now on" : null;
    }

    private static void restorePlayer(Game game, Player p, List<String[]> lines, Map<String, Player> byName,
                                      Map<String, Permanent> byIndex, Map<Permanent, String> attachedTo, List<String> problems) {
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

        // empty the player's zones, without leave-the-battlefield triggers; a copy, removing from the live list while
        // walking it throws as soon as the board has two permanents
        for (Permanent perm : new ArrayList<>(game.getBattlefield().getAllPermanents())) {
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
        p.getAttachments().clear();
        game.getState().getCommand().removeIf(o -> o instanceof Emblem && p.getId().equals(o.getControllerId()));

        List<Card> library = new ArrayList<>(), hand = new ArrayList<>(), graveyard = new ArrayList<>(), exile = new ArrayList<>();
        Map<Card, String[]> battlefield = new LinkedHashMap<>();
        Map<Card, String[]> exiled = new LinkedHashMap<>();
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
                case "speed":
                    p.initSpeed(game);
                    while (p.getSpeed() < Integer.parseInt(f[1])) {
                        p.increaseSpeed(game);
                    }
                    break;
                case "citysblessing":
                    if (!p.hasDesignation(DesignationType.CITYS_BLESSING)) {
                        p.addDesignation(new CitysBlessing());
                    }
                    break;
                case "emblem":
                    try {
                        game.addEmblem((Emblem) Class.forName(f[1]).getConstructor().newInstance(), null, p.getId());
                    } catch (Exception | LinkageError e) {
                        problems.add(p.getName() + "'s emblem " + f[1].substring(f[1].lastIndexOf('.') + 1));
                    }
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
                        if (f[0].equals("exile")) {
                            exiled.put(card, f);
                        }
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
        // time counters keep suspend going, a face down exiled card stays hidden
        for (Map.Entry<Card, String[]> e : exiled.entrySet()) {
            for (String part : at(e.getValue(), 4).split(",")) {
                int eq = part.lastIndexOf('=');
                CounterType type = eq < 1 ? null : CounterType.findByName(part.substring(0, eq));
                if (type != null) {
                    e.getKey().getCounters(game).addCounter(type.createInstance(Integer.parseInt(part.substring(eq + 1))));
                }
            }
            if (at(e.getValue(), 5).equals("facedown")) {
                e.getKey().setFaceDown(true, game);
            }
        }

        game.loadCards(battlefield.keySet(), p.getId());
        for (Map.Entry<Card, String[]> e : battlefield.entrySet()) {
            String[] f = e.getValue();
            // the back face makes PermanentCard start transformed, without the event transforming fires
            Card side = at(f, 7).equals("transformed") && e.getKey() instanceof DoubleFacedCard
                    ? ((DoubleFacedCard) e.getKey()).getRightHalfCard() : CardUtil.getDefaultCardSideForBattlefield(game, e.getKey());
            side.setZone(Zone.BATTLEFIELD, game);
            side.setOwnerId(p.getId());
            // the controller given here is the one the permanent keeps when effects reset each update
            Player controller = byName.getOrDefault(at(f, 6), p);
            Permanent perm = put(game, controller, new PermanentCard(side, controller.getId(), game), f[4], f[5], problems);
            remember(perm, f, 8, byIndex, attachedTo);
            if (at(f, 7).startsWith("facedown:")) {
                faceDown(game, perm, f[7], problems);
            }
            if (!at(f, 10).isEmpty()) {
                copy(game, p, perm, f[10], problems);
            }
        }
        for (String[] f : tokens) {
            remember(restoreToken(game, byName.getOrDefault(at(f, 5), p), f, problems), f, 7, byIndex, attachedTo);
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

    /** The turn number, the monarch, the initiative and day or night, set straight in the state so no events fire. */
    private static void restoreGlobals(Game game, List<String> lines, Map<String, Player> byName, List<String> problems) {
        for (String line : lines) {
            String[] f = line.split("\t", -1);
            Player p = f.length > 1 ? byName.get(f[1]) : null;
            switch (f[0]) {
                case "turn":
                    game.getState().setTurnNum(Integer.parseInt(f[1].trim()));
                    break;
                case "monarch":
                    if (p != null) {
                        if (game.getMonarchId() == null) {
                            game.getState().addDesignation(new Monarch(), game, p.getId());
                        }
                        game.getState().setMonarchId(p.getId());
                    }
                    break;
                case "initiative":
                    // shortcut: the Undercity room reached is not saved, the player starts the dungeon again
                    if (p != null) {
                        if (game.getInitiativeId() == null) {
                            game.getState().addDesignation(new Initiative(), game, p.getId());
                        }
                        game.getState().setInitiativeId(p.getId());
                    }
                    break;
                case "daynight":
                    try {
                        // GameState.setDaytime is package private, Game.setDaytime would transform the loaded permanents again
                        java.lang.reflect.Method m = game.getState().getClass().getDeclaredMethod("setDaytime", boolean.class);
                        m.setAccessible(true);
                        m.invoke(game.getState(), f[1].equals("day"));
                    } catch (Exception e) {
                        problems.add("day or night");
                    }
                    break;
                default:
                    break;
            }
        }
    }

    private static Card cardFrom(String setNumberName) {
        String[] s = setNumberName.split("\\|", 3);
        CardInfo info = s.length < 3 ? null : CardRepository.instance.findCardWithPreferredSetAndNumber(s[2], s[0], s[1]);
        return info == null ? null : info.createCard();
    }

    /** Makes a restored permanent a copy of the named card again, as Clone's own copy effect would. */
    private static void copy(Game game, Player p, Permanent perm, String copyOf, List<String> problems) {
        Card from = cardFrom(copyOf);
        if (from == null) {
            problems.add("what " + perm.getName() + " copied");
            return;
        }
        Ability source = new SimpleStaticAbility(Zone.BATTLEFIELD, new InfoEffect("restored copy"));
        source.setSourceId(perm.getId());
        source.setControllerId(perm.getControllerId());
        game.copyPermanent(Duration.Custom, new PermanentCard(CardUtil.getDefaultCardSideForBattlefield(game, from), p.getId(), game),
                perm.getId(), source, new EmptyCopyApplier());
    }

    /** Turns a restored permanent face down again. Morph and disguise bring their own face down ability, the rest get one. */
    private static void faceDown(Game game, Permanent perm, String face, List<String> problems) {
        FaceDownType type;
        try {
            type = FaceDownType.valueOf(face.substring("facedown:".length()));
        } catch (IllegalArgumentException e) {
            problems.add(perm.getName() + " face down");
            return;
        }
        perm.setFaceDown(true, game);
        if (type == FaceDownType.MANIFESTED || type == FaceDownType.CLOAKED || type == FaceDownType.MANUAL) {
            // the turn face up cost manifest gives a creature card, see ManifestEffect
            ManaCosts costs = null;
            if (type != FaceDownType.MANUAL && perm.getMainCard().isCreature(game)) {
                costs = perm.getMainCard().getSpellAbility() != null ? perm.getMainCard().getSpellAbility().getManaCosts() : new ManaCostsImpl<>("{0}");
            }
            Ability source = new SimpleStaticAbility(Zone.BATTLEFIELD, new InfoEffect("restored face down"));
            source.setSourceId(perm.getId());
            source.setControllerId(perm.getControllerId());
            source.setWorksFaceDown(true);
            game.addEffect(new BecomesFaceDownCreatureEffect(costs, new MageObjectReference(perm.getId(), perm.getZoneChangeCounter(game), game),
                    Duration.Custom, type), source);
        }
    }

    /** field i of a line, or empty for files written before it existed */
    private static String at(String[] f, int i) {
        return i < f.length ? f[i] : "";
    }

    private static void remember(Permanent perm, String[] f, int indexField, Map<String, Permanent> byIndex, Map<Permanent, String> attachedTo) {
        if (perm != null && !at(f, indexField).isEmpty()) {
            byIndex.put(f[indexField], perm);
            if (!at(f, indexField + 1).isEmpty()) {
                attachedTo.put(perm, f[indexField + 1]);
            }
        }
    }

    /** Puts Auras and Equipment back on what they were on, setting both sides directly so no attach events fire. */
    private static void attach(Game game, Map<String, Player> byName, Map<String, Permanent> byIndex, Map<Permanent, String> attachedTo, List<String> problems) {
        Ability source = new SimpleStaticAbility(Zone.OUTSIDE, new InfoEffect("restored board"));
        for (Map.Entry<Permanent, String> e : attachedTo.entrySet()) {
            String on = e.getValue();
            Player player = on.startsWith("p:") ? byName.get(on.substring(2)) : null;
            Permanent target = on.startsWith("p:") ? null : byIndex.get(on);
            if (player != null) {
                player.getAttachments().add(e.getKey().getId());
                e.getKey().attachTo(player.getId(), source, game);
            } else if (target != null) {
                target.getAttachments().add(e.getKey().getId());
                e.getKey().attachTo(target.getId(), source, game);
            } else {
                problems.add("what " + e.getKey().getName() + " was attached to");
            }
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
    private static Permanent put(Game game, Player p, PermanentImpl perm, String tapped, String counters, List<String> problems) {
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
        return perm;
    }

    private static Permanent restoreToken(Game game, Player p, String[] f, List<String> problems) {
        Token token;
        try {
            // a token copy of a card is made again from that card, the token class alone is a blank token
            Card copyOf = at(f, 9).isEmpty() ? null : cardFrom(f[9]);
            token = copyOf != null ? CopyTokenFunction.createTokenCopy(copyOf, game) : (Token) Class.forName(f[1]).getConstructor().newInstance();
        } catch (Exception | LinkageError e) {
            problems.add(p.getName() + "'s " + f[2] + " token");
            return null;
        }
        return put(game, p, new PermanentToken(token, p.getId(), game), f[3], f[4], problems);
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
