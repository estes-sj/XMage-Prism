package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.cards.Card;
import mage.cards.decks.Deck;
import mage.constants.CommanderCardType;
import mage.filter.FilterMana;
import mage.game.Game;
import mage.game.Table;
import mage.players.Player;
import mage.server.AuthorizedUserRepository;
import org.apache.log4j.AppenderSkeleton;
import org.apache.log4j.Logger;
import org.apache.log4j.spi.LoggingEvent;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * What is played here, without who: one line of JSON for every finished game in saved/metrics/games-YEAR.jsonl and one for
 * every day in saved/metrics/days.jsonl. No names, no addresses, no hands, and the day only (UTC), so a line cannot be laid
 * beside a list of who was here when. "v" is the version of the line: count it up when a field changes its meaning.
 * <p>
 * The one thing kept per name is the first and last day of an account in saved/seen, to count who comes back. It goes with
 * the account, see AccountData.
 */
final class Metrics {

    private static final Logger logger = Logger.getLogger(Metrics.class);
    static final int VERSION = 1;
    /** the kinds of feedback by their first word, see TYPES in Dialogs.tsx */
    private static final Map<String, String> FEEDBACK = Map.of("Bug", "Bug", "Feature", "Idea", "Card", "Card request", "Thank", "Thanks",
            "Question", "Question", "Player", "Player report");
    /** a bot's turn longer than this is counted as slow */
    private static final double SLOW_SECONDS = 30;
    private static final int MAX_VERSIONS = 20;
    /** more than there are songs; the page names them, and a stranger can make names up */
    private static final int MAX_SONGS = 1500;
    /** more than there are settings, and more than one of them has values; a stranger can make both up */
    private static final int MAX_SETTINGS = 150;
    private static final int MAX_VALUES = 40;
    /** more than the questions the page asks have answers; a stranger can make them up */
    private static final int MAX_ANSWERS = 100;
    /** what a page can say it runs on, see deviceOf in device.ts */
    private static final Map<String, Set<String>> DEVICE = Map.of("device", Set.of("Computer", "Phone", "Tablet"),
            "system", Set.of("Windows", "macOS", "Linux", "ChromeOS", "Android", "iOS", "iPadOS", "Other"),
            "browser", Set.of("Chrome", "Edge", "Firefox", "Safari", "Samsung Internet", "Opera", "Brave", "Vivaldi", "DuckDuckGo", "Other"));
    static Path dir = Paths.get("saved", "metrics"); // tests point both elsewhere
    static Path seenDir = Paths.get("saved", "seen");

    /** the day being counted, kept in today.json so a restart goes on with it; null until first used */
    private static ObjectNode today;
    private static boolean changed;
    /** who was counted today, so each tick looks at a player only once */
    private static final Set<String> counted = new HashSet<>();
    /** the guests of the day as salted hashes in guests.json, so none counts twice after a restart; the next day's replace them */
    private static ObjectNode guests;
    /** how many games each person finished today, under the same shortcut */
    private static final Map<String, Integer> played = new HashMap<>();
    /** how many looks each account was here for since its file was last written; a restart loses these few minutes */
    private static final Map<String, Integer> here = new HashMap<>();
    /** after so many looks, a half minute each, the time goes into the file */
    private static final int LOOKS_KEPT = 10;
    /** how many people played this many games or more in a day */
    private static final List<Integer> MARKS = List.of(1, 2, 3, 5, 10);
    /** the page version of the newest sign-in: the server is not told its own */
    private static String version = "";
    private static final Map<UUID, Run> running = new HashMap<>();
    /** by game, apart from its run: a page can tell before the game was first looked at */
    private static final Map<UUID, Shown> shown = new HashMap<>();
    /** the skill an outside bot was last invited with, by its name: the engine sees it as a person */
    private static final Map<String, Integer> botSkills = new HashMap<>();

    private Metrics() {
    }

    /** Somebody signed in here, not a bot: `page` is what the page said of itself, see pageFacts.ts. */
    record Visitor(String name, boolean account, JsonNode page) {
    }

    // ---- games ----

    /** A bot's turns: how many, how long together, and the longest. */
    static final class Turns {
        private int turn = -1;
        private double open;
        int count;
        double seconds;
        double longest;

        void add(int gameTurn, double secs) {
            if (gameTurn != turn) {
                close();
                turn = gameTurn;
            }
            open += secs;
        }

        void close() {
            if (turn < 0) return;
            count++;
            seconds += open;
            longest = Math.max(longest, open);
            open = 0;
            turn = -1;
        }
    }

    /** What people had behind the table in one game, what they played on, and the rooms the table moved to. */
    static final class Shown {
        private static final int MOST = 20; // a game with more changes than that is somebody playing with the setting
        final Map<String, List<String>> seen = new HashMap<>();
        final List<String> moves = new ArrayList<>();
        final Map<String, ObjectNode> devices = new HashMap<>();
        final Map<String, String> views = new HashMap<>();

        /** What somebody came into the game with. Coming back on another device changes nothing. */
        void on(String name, JsonNode page) {
            // a page of an older version does not tell
            if (page == null || !DEVICE.entrySet().stream().allMatch(e -> e.getValue().contains(page.path(e.getKey()).asText()))) return;
            ObjectNode device = Json.MAPPER.createObjectNode();
            for (String field : List.of("device", "system", "browser")) device.put(field, page.path(field).asText());
            devices.putIfAbsent(name, device.put("app", page.path("app").asBoolean()));
        }

        void see(String name, String arena) {
            add(seen.computeIfAbsent(name, n -> new ArrayList<>()), arena);
        }

        /** The flat board or the 3D table, as it was on the screen; who used both in one game counts as that. */
        void view(String name, String view) {
            if (view.equals("2D") || view.equals("3D")) views.merge(name, view, (a, b) -> a.equals(b) ? a : "Both");
        }

        void move(String arena) {
            add(moves, arena);
        }

        private static void add(List<String> list, String arena) {
            String shown = TableArenas.shown(arena);
            // a page that loads again tells the same once more
            if (shown != null && list.size() < MOST && (list.isEmpty() || !list.get(list.size() - 1).equals(shown))) list.add(shown);
        }

        /** The room the game started in, as `start` names it, when somebody saw it; otherwise the flat background they had. */
        String room(String start) {
            String name = start.substring(start.lastIndexOf(' ') + 1);
            List<List<String>> told = seen.values().stream().filter(l -> !l.isEmpty()).toList();
            // a page of an older version says nothing
            if (told.isEmpty() || told.stream().anyMatch(l -> l.contains(name))) return start;
            List<String> first = told.stream().map(l -> l.get(0)).distinct().toList();
            return first.size() == 1 ? first.get(0) : "flat - mixed";
        }
    }

    /** A running game, looked at every second. */
    private static final class Run {
        /** the match result has the same time, see CommanderStore */
        long tableStart;
        final Game game;
        final long start = System.nanoTime();
        long last = start;
        final ObjectNode line = Json.MAPPER.createObjectNode();
        final Map<UUID, ObjectNode> seats = new HashMap<>();
        final Map<UUID, Turns> bots = new HashMap<>();
        final List<String> people = new ArrayList<>();
        final Set<UUID> conceded = Collections.synchronizedSet(new HashSet<>());
        boolean written;

        Run(Game game) {
            this.game = game;
        }
    }

    /** Called every second for each running game, see GameSnapshots.watchAll. */
    static synchronized void game(Game game, Table table) {
        try {
            Run run = running.get(game.getId());
            if (run == null) {
                run = begin(game, table);
                running.put(game.getId(), run);
                add(1, "started");
            }
            long now = System.nanoTime();
            Turns turns = game.getActivePlayerId() == null ? null : run.bots.get(game.getActivePlayerId());
            if (turns != null && !game.hasEnded()) turns.add(game.getTurnNum(), waitsForPeople(run) ? 0 : (now - run.last) / 1e9);
            run.last = now;
            if (game.hasEnded()) finish(run);
        } catch (IOException | RuntimeException e) {
            logger.warn("could not count a game", e); // counting must never stop the saved boards
        }
    }

    /** The game waits for a person's answer: no bot's time. An outside bot is a person to the engine, but not to the count. */
    private static boolean waitsForPeople(Run run) {
        return run.game.getPlayers().values().stream()
                .anyMatch(p -> !run.bots.containsKey(p.getId()) && Boolean.TRUE.equals(GameSnapshots.field(p, "responseOpenedForAnswer")));
    }

    /** The games that are still there: any other is over, also when it went without an end. */
    static synchronized void live(Set<UUID> ids) {
        for (Iterator<Run> it = running.values().iterator(); it.hasNext(); ) {
            Run run = it.next();
            if (ids.contains(run.game.getId())) continue;
            it.remove();
            try {
                finish(run);
            } catch (IOException | RuntimeException e) {
                logger.warn("could not count a game", e);
            }
            shown.remove(run.game.getId());
        }
    }

    /** A player's page shows this room or flat background behind the table, and the board flat (2D) or as the 3D table. */
    static synchronized void background(UUID game, String name, String arena, String view) {
        Shown on = shown.computeIfAbsent(game, g -> new Shown());
        on.see(name, arena);
        on.view(name, view);
    }

    /** A player's page came into this game. */
    static synchronized void device(UUID game, String name, JsonNode page) {
        shown.computeIfAbsent(game, g -> new Shown()).on(name, page);
    }

    /** The whole table went to another room. */
    static synchronized void moved(UUID game, String arena) {
        shown.computeIfAbsent(game, g -> new Shown()).move(arena);
    }

    static synchronized void botSkill(String bot, int skill) {
        botSkills.put(bot, skill);
    }

    /** A saved board or a puzzle went into the game, so its length says little. */
    static synchronized void boardLoaded(UUID game, boolean puzzle) {
        Run run = running.get(game);
        if (run != null) run.line.put("board", true);
        if (!puzzle) health(version, "restored");
    }

    /** A player's connection closed. It counts while their game runs. */
    static synchronized void lost(UUID game) {
        Run run = running.get(game);
        if (run != null && !run.game.hasEnded()) health(version, "lost");
    }

    private static Run begin(Game game, Table table) {
        Run run = new Run(game);
        run.tableStart = table.getStartTime() == null ? 0 : table.getStartTime().getTime();
        List<Player> players = new ArrayList<>(game.getPlayers().values());
        run.line.put("v", VERSION);
        run.line.put("format", table.getGameType());
        run.line.put("deckType", table.getDeckType());
        run.line.put("room", TableArenas.startsIn(table.getId(), game.getId()));
        run.line.put("players", players.size());
        int people = 0;
        for (Player p : players) {
            ObjectNode seat = Json.MAPPER.createObjectNode();
            String kind = kind(p);
            seat.put("kind", kind);
            if ("human".equals(kind)) {
                people++;
                run.people.add(p.getName());
            } else {
                run.bots.put(p.getId(), new Turns());
                // the computers of the engine keep only their time limit, which follows from the skill
                int skill = "mad".equals(kind) ? number(GameSnapshots.field(p, "maxThinkTimeSecs")) // our patch: a second for each skill
                        : "montecarlo".equals(kind) ? number(GameSnapshots.field(p, "maxThinkTime")) / 2
                        : botSkills.getOrDefault(p.getName(), 0);
                seat.put("skill", skill);
            }
            deck(seat, game, p);
            run.seats.put(p.getId(), seat);
        }
        run.line.put("people", people);
        if (people > 1 && table.getMatch().getGames().size() == 1 && table.getCreateTime() != null) {
            run.line.put("waitSeconds", Math.max(0, (System.currentTimeMillis() - table.getCreateTime().getTime()) / 1000));
        }
        game.addTableEventListener((mage.game.events.Listener<mage.game.events.TableEvent>) event -> {
            // the engine marks a player who concedes as lost, only its words tell the two apart ("has conceded." is a computer)
            String said = event.getMessage();
            if (said == null || !said.contains(" conced")) return;
            for (Player p : game.getPlayers().values()) {
                if (said.equals(p.getLogName() + " wants to concede") || said.equals(p.getLogName() + " has conceded.")) run.conceded.add(p.getId());
            }
        });
        return run;
    }

    private static int number(Object o) {
        return o instanceof Integer i ? i : 0;
    }

    private static String kind(Player p) {
        String bot = p.isHuman() ? BotRegistry.BOTS.kindNamed(p.getName(), WebSession::userName) : null;
        return bot != null ? bot : p.isHuman() ? "human" : p.getClass().getSimpleName().contains("MCTS") ? "montecarlo" : "mad";
    }

    private static void deck(ObjectNode seat, Game game, Player p) {
        List<Card> commanders = game.getCommandersIds(p, CommanderCardType.COMMANDER_OR_OATHBREAKER, false).stream()
                .map(game::getCard).filter(java.util.Objects::nonNull).toList();
        Deck deck = p.getMatchPlayer() == null ? null : p.getMatchPlayer().getDeck();
        if (!commanders.isEmpty()) {
            ArrayNode names = seat.putArray("commanders");
            commanders.stream().map(Card::getName).sorted().forEach(names::add);
            if (deck != null) seat.put("bracket", Brackets.classify(deck).bracket());
        }
        FilterMana mana = new FilterMana();
        Collection<Card> cards = !commanders.isEmpty() || deck == null ? commanders : deck.getCards();
        cards.forEach(c -> mana.addAll(c.getColorIdentity()));
        seat.put("colors", (mana.isWhite() ? "W" : "") + (mana.isBlue() ? "U" : "") + (mana.isBlack() ? "B" : "")
                + (mana.isRed() ? "R" : "") + (mana.isGreen() ? "G" : ""));
    }

    private static void finish(Run run) throws IOException {
        if (run.written) return;
        run.written = true;
        Game game = run.game;
        run.line.put("day", day().toString());
        run.line.put("version", version);
        run.line.put("minutes", Math.round((run.last - run.start) / 6e9) / 10.0);
        run.line.put("turns", game.getTurnNum());
        List<UUID> order = new ArrayList<>(game.getPlayers().keySet());
        // the seat that went first leads the list, the others follow as they sit
        int first = order.indexOf(game.getStartingPlayerId());
        Collections.rotate(order, -Math.max(0, first));
        run.line.put("firstKnown", first >= 0);
        Shown behind = shown.getOrDefault(game.getId(), new Shown());
        run.line.put("room", behind.room(run.line.path("room").asText()));
        if (!behind.moves.isEmpty()) run.line.set("roomChanges", Json.MAPPER.valueToTree(behind.moves));
        ArrayNode seats = run.line.putArray("seats");
        for (UUID id : order) {
            ObjectNode seat = run.seats.get(id);
            Player p = game.getPlayer(id);
            if (seat == null || p == null) continue;
            seat.put("result", p.hasWon() ? "won" : p.hasTimerTimeout() || p.hasIdleTimeout() ? "timeout" : p.hasQuit() ? "left"
                    : run.conceded.contains(id) ? "conceded" : p.hasLost() ? "lost" : game.hasEnded() ? "draw" : "stopped");
            List<String> background = behind.seen.get(p.getName());
            if (background != null && !background.isEmpty() && "human".equals(seat.path("kind").asText())) seat.set("background", Json.MAPPER.valueToTree(background));
            if ("human".equals(seat.path("kind").asText()) && behind.devices.containsKey(p.getName())) seat.setAll(behind.devices.get(p.getName()));
            if ("human".equals(seat.path("kind").asText()) && behind.views.containsKey(p.getName())) seat.put("view", behind.views.get(p.getName()));
            Turns turns = run.bots.get(id);
            if (turns != null) {
                turns.close();
                seat.put("ownTurns", turns.count);
                seat.put("secondsPerTurn", turns.count == 0 ? 0 : tenth(turns.seconds / turns.count));
                seat.put("slowestTurn", tenth(turns.longest));
                if (turns.longest > SLOW_SECONDS) health(version, "slowGames");
            }
            seats.add(seat);
            if (run.tableStart > 0 && "human".equals(seat.path("kind").asText()) && seat.has("commanders")) {
                try {
                    CommanderStore.add(p.getName(), run.tableStart, Json.MAPPER.convertValue(seat.get("commanders"), new TypeReference<List<String>>() {
                    }));
                } catch (IOException | RuntimeException e) {
                    logger.warn("could not keep a commander", e); // the game counts anyway
                }
            }
        }
        add(1, "finished");
        for (String name : run.people) {
            int games = played.merge(name, 1, Integer::sum);
            add(1, "gamesOfPeople");
            if (MARKS.contains(games)) add(1, "playedAtLeast", "" + games);
        }
        append("games-" + day().getYear() + ".jsonl", run.line);
    }

    private static double tenth(double d) {
        return Math.round(d * 10) / 10.0;
    }

    // ---- days ----

    /** The page broke in somebody's browser, see ClientErrors. */
    static synchronized void pageError(String build) {
        health(build, "pageErrors");
    }

    /** Somebody went on to the next song: only which one is kept, by its file's name. */
    static synchronized void songSkipped(String song) {
        if (!song.matches("[a-z0-9-]{1,40}")) return;
        try {
            JsonNode all = current().path("skipped").path(versionKey());
            if (all.size() < MAX_SONGS || all.has(song)) add(1, "skipped", versionKey(), song);
        } catch (IOException e) {
            logger.warn("could not count a skipped song", e);
        }
    }

    /** Somebody answered a question the page asked by itself, see prompts.ts: counted as "highDetail.yes". */
    static synchronized void promptAnswered(String prompt, String answer) {
        if (!prompt.matches("[A-Za-z0-9]{1,40}") || !answer.matches("[a-z]{1,20}")) return;
        try {
            String key = prompt + "." + answer;
            JsonNode all = current().path("prompts").path(versionKey());
            if (all.size() < MAX_ANSWERS || all.has(key)) add(1, "prompts", versionKey(), key);
        } catch (IOException e) {
            logger.warn("could not count an answer", e);
        }
    }

    /** Feedback was sent: only its kind is kept, and a page can send any word. */
    static synchronized void feedback(String kind) {
        add(1, "feedback", versionKey(), FEEDBACK.getOrDefault(kind.split(" ")[0], "Other"));
    }

    /** A new account: its first day is known, unlike that of one from before this was counted. */
    static synchronized void registered(String user) {
        try {
            add(1, "newAccounts");
            write(seenFile(user), Json.MAPPER.createObjectNode().put("first", day().toString()));
        } catch (IOException | RuntimeException e) {
            logger.warn("could not count a new account", e);
        }
    }

    // ---- how near the server is to its limits ----

    /** What mad logs of a decision that was cut short, by the field it is counted in. Servers log only its warnings. */
    static final Map<String, String> MAD_SAYS = Map.of("late", "AI player thinks too long",
            "memory", "AI look-ahead stopped by memory");
    /** counted on mad's own threads, put into the day by load() */
    private static final Map<String, AtomicInteger> mad = MAD_SAYS.keySet().stream()
            .collect(Collectors.toMap(k -> k, k -> new AtomicInteger()));

    /** Mad cannot call the gateway, so its log is counted. */
    static void watchMad() {
        Logger.getLogger("mage.player.ai.ComputerPlayer6").addAppender(new AppenderSkeleton() {
            @Override
            protected void append(LoggingEvent event) {
                String said = String.valueOf(event.getMessage());
                MAD_SAYS.forEach((field, start) -> {
                    if (said.startsWith(start)) mad.get(field).incrementAndGet();
                });
            }

            @Override
            public void close() {
            }

            @Override
            public boolean requiresLayout() {
                return false;
            }
        });
    }

    /** the games running at the last look */
    static volatile int gamesNow;

    /**
     * Before each tick: the computers seated and the games running now, the share of the heap the last collection left in use, and the share of
     * the processor used since the last look, both in percent and below zero when unknown.
     */
    static synchronized void load(int computers, int games, int memory, int processor) {
        gamesNow = games;
        try {
            ObjectNode day = current();
            peak(day, "mostComputers", computers);
            peak(day, "mostGames", games);
            peak(day, "mostMemory", memory);
            peak(day, "mostProcessor", processor);
            mad.forEach((field, n) -> {
                int now = n.getAndSet(0);
                if (now > 0) add(now, "mad", field);
            });
        } catch (IOException e) {
            logger.warn("could not count the load", e);
        }
    }

    /** A table was refused because the server is at this limit, "computers" or "games". */
    static synchronized void refused(String limit) {
        add(1, "refused", limit);
    }

    /** Every half minute, with everybody signed in and the number of tables, waiting or playing, at this moment. */
    static synchronized void tick(List<Visitor> online, int tables) {
        try {
            ObjectNode day = current();
            Set<String> names = online.stream().map(Visitor::name).collect(Collectors.toSet());
            // the averages are sums over the number of looks, so days can be put together
            add(1, "looks");
            add(names.size(), "onlineSum");
            add(tables, "tablesSum");
            peak(day, "mostOnline", names.size());
            peak(day, "mostTables", tables);
            for (Visitor who : online) {
                // a guest who makes the name an account is seen as that too, or its last day would be missing
                if (!counted.add(who.name() + (who.account() ? " account" : ""))) continue;
                String said = who.page() == null ? "" : version(who.page().path("version").asText(""));
                if (!said.isEmpty()) version = said;
                if (who.account() && !seenAccount(who.name())) continue;
                visitor(who);
            }
            Set<String> accounts = online.stream().filter(Visitor::account).map(Visitor::name).collect(Collectors.toSet());
            accounts.forEach(name -> here.merge(name, 1, Integer::sum)); // two windows of one player are one
            for (Iterator<Map.Entry<String, Integer>> it = here.entrySet().iterator(); it.hasNext(); ) {
                Map.Entry<String, Integer> one = it.next();
                if (one.getValue() < LOOKS_KEPT && accounts.contains(one.getKey())) continue;
                it.remove();
                // under the lock account deletion takes, like seenAccount
                synchronized (AuthorizedUserRepository.getInstance()) {
                    if (AuthorizedUserRepository.getInstance().getByName(one.getKey()) != null) addTime(one.getKey(), one.getValue());
                }
            }
            if (!version.isEmpty()) day.put("version", version); // the last one of the day
            if (changed) {
                write(dir.resolve("today.json"), day);
                changed = false;
            }
        } catch (IOException | RuntimeException e) {
            logger.warn("could not count the day", e);
        }
    }

    /** One person is one visitor of the day: not again after a restart, and a guest who made an account moves over to those. */
    static synchronized void visitor(Visitor who) throws IOException {
        boolean known = guest(who.name(), !who.account());
        if (known && who.account()) add(-1, "guests");
        if (known) return;
        if (!who.account()) add(1, "guests");
        uses(who.page());
    }

    /** Somebody signed in on another XMage server through this one: one person a day for each server. The names there are not ours, so they are no visitors here. */
    static synchronized void elsewhere(String server, String name) {
        try {
            if (!guest(server + "\n" + name, true)) add(1, "elsewhere", server);
        } catch (IOException | RuntimeException e) {
            logger.warn("could not count a sign-in elsewhere", e); // counting must never stop a sign-in
        }
    }

    /** Whether this name was here as a guest today; `add` keeps it as one. */
    private static boolean guest(String name, boolean add) throws IOException {
        Path file = dir.resolve("guests.json");
        String now = day().toString();
        if (guests == null) guests = Json.loadShared(file, new TypeReference<ObjectNode>() {
        }, Json.MAPPER.createObjectNode());
        if (!now.equals(guests.path("day").asText(""))) {
            guests = Json.MAPPER.createObjectNode().put("day", now).put("salt", UUID.randomUUID().toString());
        }
        String key = UUID.nameUUIDFromBytes((guests.path("salt").asText() + name).getBytes(StandardCharsets.UTF_8)).toString();
        ObjectNode here = guests.withObject("/here");
        if (here.has(key)) return true;
        if (add) {
            here.put(key, true);
            write(file, guests);
        }
        return false;
    }

    /** Under the lock account deletion takes, so a file that went does not come back. */
    private static boolean seenAccount(String user) throws IOException {
        synchronized (AuthorizedUserRepository.getInstance()) {
            return AuthorizedUserRepository.getInstance().getByName(user) != null && seen(user);
        }
    }

    /** Marks the account as here today. False when it was already, before a restart. */
    static synchronized boolean seen(String user) throws IOException {
        ObjectNode saved = seenOf(user);
        LocalDate now = day();
        if (now.toString().equals(saved.path("last").asText(""))) return false;
        if (saved.has("first")) {
            LocalDate first = LocalDate.parse(saved.get("first").asText());
            LocalDate last = LocalDate.parse(saved.path("last").asText(first.toString()));
            for (int days : new int[]{1, 7, 30}) {
                // each account counts once for each: on its first visit that many days or more after it was made
                if (ChronoUnit.DAYS.between(first, last) < days && ChronoUnit.DAYS.between(first, now) >= days) add(1, "back", "" + days);
            }
        }
        add(1, "accounts");
        write(seenFile(user), saved.put("last", now.toString()));
        return true;
    }

    static void addTime(String user, int looks) throws IOException {
        ObjectNode saved = seenOf(user);
        write(seenFile(user), saved.put("minutes", saved.path("minutes").asDouble() + looks / 2.0));
    }

    /** The first and last day of an account and how many minutes it was signed in, empty when it was not here since this is counted. */
    static ObjectNode seenOf(String user) throws IOException {
        return Json.load(seenFile(user), new TypeReference<ObjectNode>() {
        }, Json.MAPPER.createObjectNode());
    }

    /** What the page is shown on and how, counted once a day for each player. Only the words known here. */
    private static void uses(JsonNode page) {
        if (page == null || !page.isObject()) return;
        add(1, "uses", page.path("touch").asBoolean() ? "touch" : "mouse");
        add(1, "uses", page.path("table3d").asBoolean() ? "table3d" : "table2d");
        if (page.path("highDetail").asBoolean()) add(1, "uses", "highDetail");
        if (page.path("songs").asBoolean()) add(1, "uses", "songs");
        JsonNode changed = page.path("changed");
        if (!changed.isObject()) return; // a page before 0.10.1 does not tell
        add(1, "settingsTold", versionKey());
        try {
            int left = MAX_SETTINGS;
            for (Iterator<Map.Entry<String, JsonNode>> it = changed.fields(); it.hasNext() && left-- > 0; ) {
                Map.Entry<String, JsonNode> setting = it.next();
                String value = setting.getValue().asText();
                if (!setting.getKey().matches("[A-Za-z0-9.]{1,50}") || !value.matches("[A-Za-z0-9. -]{1,30}")) continue;
                JsonNode all = current().path("settings").path(versionKey());
                JsonNode values = all.path(setting.getKey());
                if (all.size() >= MAX_SETTINGS && !all.has(setting.getKey()) || values.size() >= MAX_VALUES && !values.has(value)) continue;
                add(1, "settings", versionKey(), setting.getKey(), value);
            }
        } catch (IOException e) {
            logger.warn("could not count the settings", e);
        }
    }

    private static Path seenFile(String user) {
        return seenDir.resolve(NameFiles.hex(user) + ".json");
    }

    static LocalDate clock; // tests set the day

    private static int hour() {
        return java.time.LocalTime.now(ZoneOffset.UTC).getHour();
    }

    private static void most(ObjectNode in, String field, int n) {
        if (n > in.path(field).asInt()) in.put(field, n);
    }

    /** The most of the day, and of this hour (UTC). */
    private static void peak(ObjectNode day, String field, int n) {
        most(day, field, n);
        most(day.withObject("/" + field + "ByHour"), String.valueOf(hour()), n);
    }

    private static LocalDate day() {
        return clock != null ? clock : LocalDate.now(ZoneOffset.UTC);
    }

    /** The day being counted. One that is over gets its line first. */
    private static ObjectNode current() throws IOException {
        if (today == null) {
            today = Json.loadShared(dir.resolve("today.json"), new TypeReference<ObjectNode>() {
            }, Json.MAPPER.createObjectNode());
            if (version.isEmpty()) version = today.path("version").asText(""); // until somebody signs in after a restart
        }
        String now = day().toString();
        if (!now.equals(today.path("day").asText(""))) {
            ObjectNode ended = today;
            if (today.has("day")) {
                LocalDate over = LocalDate.parse(today.get("day").asText());
                today.put("accounts7", accountsSince(over.minusDays(6)));
                today.put("accounts30", accountsSince(over.minusDays(29)));
                append("days.jsonl", today);
            }
            today = Json.MAPPER.createObjectNode().put("v", VERSION).put("day", now);
            for (String field : new String[]{"newAccounts", "accounts", "guests", "started", "finished", "gamesOfPeople", "mostOnline", "mostTables"}) today.put(field, 0);
            counted.clear();
            played.clear();
            changed = false;
            write(dir.resolve("today.json"), today); // at once, or a restart would write the line again
            if (ended.has("day")) Analytics.post(ended); // reads the days, so only now that the new one stands
        }
        return today;
    }

    private static int accountsSince(LocalDate from) throws IOException {
        if (!Files.isDirectory(seenDir)) return 0;
        int n = 0;
        try (Stream<Path> files = Files.list(seenDir)) {
            for (Path f : files.filter(f -> f.getFileName().toString().endsWith(".json")).toList()) {
                String last = Json.loadShared(f, new TypeReference<ObjectNode>() {
                }, Json.MAPPER.createObjectNode()).path("last").asText("");
                if (last.compareTo(from.toString()) >= 0) n++; // days as text sort like days
            }
        }
        return n;
    }

    private static String version(String text) {
        return text.matches("[0-9a-z.-]{1,20}") ? text : "";
    }

    private static String versionKey() {
        return version.isEmpty() ? "unknown" : version;
    }

    private static void health(String build, String what) {
        String key = version(build).isEmpty() ? "unknown" : version(build);
        try {
            JsonNode all = current().path("health");
            // the page says its version, and a stranger can say any
            add(1, "health", all.size() >= MAX_VERSIONS && !all.has(key) ? "unknown" : key, what);
        } catch (IOException e) {
            logger.warn("could not count " + what, e);
        }
    }

    /** Adds to a number of the day; more words lead to one inside another. */
    private static void add(int n, String... path) {
        try {
            ObjectNode at = current();
            for (int i = 0; i < path.length - 1; i++) at = at.has(path[i]) ? (ObjectNode) at.get(path[i]) : at.putObject(path[i]);
            String field = path[path.length - 1];
            at.put(field, at.path(field).asInt() + n);
            changed = true;
        } catch (IOException e) {
            logger.warn("could not count " + String.join(" ", path), e);
        }
    }

    // ---- for Analytics ----

    /** The days since `from`, the oldest first, with the one being counted at the end. */
    static synchronized List<JsonNode> days(LocalDate from) {
        List<JsonNode> days = new ArrayList<>(lines("days.jsonl", from));
        try {
            days.add(current().deepCopy());
        } catch (IOException e) {
            logger.warn("could not read the day", e);
        }
        return days;
    }

    /** The finished games since `from`. shortcut: reads whole years, sum up old months once that takes seconds */
    static List<JsonNode> games(LocalDate from) {
        List<JsonNode> games = new ArrayList<>();
        for (int year = from.getYear(); year <= day().getYear(); year++) games.addAll(lines("games-" + year + ".jsonl", from));
        return games;
    }

    private static List<JsonNode> lines(String file, LocalDate from) {
        List<JsonNode> found = new ArrayList<>();
        if (!Files.isRegularFile(dir.resolve(file))) return found;
        try (Stream<String> all = Files.lines(dir.resolve(file))) {
            for (String line : (Iterable<String>) all::iterator) {
                try {
                    JsonNode node = Json.MAPPER.readTree(line);
                    if (node.path("day").asText().compareTo(from.toString()) >= 0) found.add(node);
                } catch (IOException e) {
                    logger.warn("damaged line in " + file); // cut off by a crash: the others still count
                }
            }
        } catch (IOException | java.io.UncheckedIOException e) {
            logger.warn("could not read " + file, e);
        }
        return found;
    }

    // ---- files ----

    private static void append(String file, ObjectNode line) throws IOException {
        Files.createDirectories(dir);
        Files.write(dir.resolve(file), (line + "\n").getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }

    private static void write(Path f, ObjectNode data) throws IOException {
        Files.createDirectories(f.getParent());
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), data);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    /** As after a restart: only the files know. */
    static synchronized void forget() {
        today = null;
        guests = null;
        changed = false;
        counted.clear();
        played.clear();
        here.clear();
        running.clear();
    }
}
