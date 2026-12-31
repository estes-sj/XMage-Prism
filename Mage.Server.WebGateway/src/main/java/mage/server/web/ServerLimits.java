package mage.server.web;

import mage.constants.TableState;
import mage.game.Seat;
import mage.game.Table;
import mage.players.PlayerType;
import mage.server.DisconnectReason;
import mage.server.User;
import mage.server.managers.ManagerFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Map;
import java.util.Properties;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BooleanSupplier;
import java.util.stream.Stream;

/**
 * Server-wide limits the engine leaves open. Its maxAiOpponents only counts one tournament, and a game past
 * maxGameThreads waits in a queue with no word to its players, so both are refused here with a reason.
 */
final class ServerLimits {

    private static final Logger logger = Logger.getLogger(ServerLimits.class);

    /**
     * Computer players across all tables: when this server thinks for them alone (MAX_AI_PLAYERS, or 7 per GB of Java
     * heap), and while a machine in MAD_WORKERS thinks for Mad (MAX_AI_PLAYERS_HELPED).
     */
    record Limits(int alone, int helped) {
    }

    private static final String ALONE = "MAX_AI_PLAYERS";
    private static final String HELPED = "MAX_AI_PLAYERS_HELPED";
    private static final long HEAP = Runtime.getRuntime().maxMemory();
    private static final Limits ENV = new Limits(maxAi(System.getenv(ALONE), HEAP), maxAi(System.getenv(HELPED), 0));

    /** The owner's settings for a running server, read each time. A name it does not hold keeps its value from the environment. */
    static final Path FILE = Paths.get("saved", "server.properties");

    /** The file cannot go past this: a server out of memory takes every game with it. */
    private static final int TOP = Math.max(Math.max(ENV.alone(), ENV.helped()), maxAi(null, HEAP) * 2);

    private static volatile String lastRead = "";

    /** One Discord alert per limit in this time, so a rush of refusals is one message. */
    static final long ALERT_EVERY_MS = 15 * 60_000;

    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private static final Map<String, Long> LAST_ALERT = new ConcurrentHashMap<>();

    private ServerLimits() {
    }

    // a game with 3 computers took about 0.2 GB past a 1.7 GB base in the load test of 2026-12-18
    static int maxAi(String env, long heapBytes) {
        if (env != null && !env.isBlank()) return Integer.parseInt(env.trim());
        return (int) Math.round(heapBytes / (double) (1L << 30)) * 7;
    }

    static Limits limits(Path file, Limits env, int top) {
        String text;
        Properties set = new Properties();
        String wrong = "";
        try {
            text = Files.readString(file);
            set.load(new StringReader(text));
        } catch (NoSuchFileException e) {
            text = "";
        } catch (IOException | IllegalArgumentException e) {
            text = wrong = " Cannot read " + file + ": " + e;
        }
        int[] now = {env.alone(), env.helped()};
        String[] names = {ALONE, HELPED};
        for (int i = 0; i < names.length; i++) {
            String value = set.getProperty(names[i], "").trim();
            if (value.matches("\\d{1,6}")) now[i] = Math.min(top, Integer.parseInt(value));
            else if (!value.isEmpty()) wrong += " " + names[i] + " in " + file + " is not a whole number: " + value;
        }
        Limits limits = new Limits(now[0], Math.max(now[0], now[1]));
        // the lobby asks all the time, so only a change is logged
        if (!text.equals(lastRead)) {
            lastRead = text;
            String line = "computer player limit: " + limits.alone() + ", " + limits.helped() + " with a helper (at most " + top + ")." + wrong;
            if (wrong.isEmpty()) logger.info(line);
            else logger.warn(line);
        }
        return limits;
    }

    /** The most there can be with a helper. */
    static int maxAi() {
        return limits(FILE, ENV, TOP).helped();
    }

    /** How many there can be right now. When the helper goes, running games go on and only new computers are refused. */
    static int maxAiNow() {
        Limits l = limits(FILE, ENV, TOP);
        return l.helped() > l.alone() && helped() ? l.helped() : l.alone();
    }

    /** RemoteThinking.helped(): the computer player is a plugin with a class loader of its own. */
    private static boolean helped() {
        try {
            return (boolean) Class.forName("mage.player.ai.RemoteThinking", true, mage.server.util.PluginUtil.classLoader)
                    .getMethod("helped").invoke(null);
        } catch (ReflectiveOperationException | LinkageError e) {
            logger.warn("cannot tell whether a machine helps the computer players: " + e);
            return false;
        }
    }

    static int computers(Stream<PlayerType> seats) {
        return (int) seats.filter(t -> t != null && t.isAI() && t.isWorkablePlayer()).count();
    }

    /** A player away for longer than this gives way when the server is full; nobody loses a game to a short drop. */
    static final long AWAY_SECS = 5 * 60;

    /** When full, ends the games of whoever has been away longest, one at a time, until there is room or nobody is left. */
    private static synchronized void makeRoom(ManagerFactory managers, BooleanSupplier full) {
        while (full.getAsBoolean()) {
            User away = managers.userManager().getUsers().stream()
                    .filter(u -> u.getUserState() == User.UserState.Disconnected && u.getSecondsDisconnected() > AWAY_SECS)
                    .max(Comparator.comparingLong(User::getSecondsDisconnected)).orElse(null);
            if (away == null) return;
            logger.info("server full, ending the games of " + away.getName() + ", away for " + away.getDisconnectDuration());
            managers.userManager().disconnect(away.getId(), DisconnectReason.SessionExpired);
            // the game ends on its own thread
            for (int i = 0; i < 25 && full.getAsBoolean(); i++) {
                try {
                    Thread.sleep(200);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }
    }

    /** An outside bot counts too: it thinks elsewhere, but its game takes the same memory here. */
    static int computersNow(ManagerFactory managers) {
        return BotRegistry.BOTS.busy() + computers(managers.tableManager().getTables().stream()
                .filter(t -> t.getState() != TableState.FINISHED)
                .flatMap(t -> Arrays.stream(t.getSeats()).map(Seat::getPlayerType)));
    }

    /**
     * Past the limit because the helper just went, no player who is away should lose a game for that. Without that reason
     * two tables that started at once took the last place together, and there would be no room for up to an hour.
     */
    static boolean mayMakeRoom(int now, int limit, int most) {
        return now <= limit || limit == most;
    }

    /** Refuses `adding` more computer players when the tables that have not finished already hold the most. */
    static void checkComputers(ManagerFactory managers, int adding) {
        if (adding == 0) return;
        int limit = maxAiNow();
        if (mayMakeRoom(computersNow(managers), limit, maxAi())) makeRoom(managers, () -> computersNow(managers) + adding > limit);
        int now = computersNow(managers);
        if (now + adding > limit) {
            logger.info("computer player limit hit: " + now + " in use, " + adding + " asked, limit " + limit);
            Metrics.refused("computers");
            int most = maxAi();
            alert("computers", "Computer player limit hit", now + " computer players in use, a table asked for " + adding
                    + " more. Limit " + limit + (limit < most ? ", and " + most + " once a machine in MAD_WORKERS answers again."
                    : " (MAX_AI_PLAYERS in " + FILE + " or .env, else 7 per GB of heap)."));
            throw new IllegalArgumentException("The server is running as many computer players as it can right now ("
                    + limit + "). Try again in a few minutes, or play against people.");
        }
    }

    /**
     * How many games may start by hand. A tenth of the threads stays free: two tables that start at once both see the last
     * free place, and the next game of a match or a tournament round starts without asking here.
     */
    static int maxGames(int threads) {
        return threads - threads / 10;
    }

    /**
     * Refuses a new game when every game thread is busy: the engine would queue it and its players would wait on a frozen
     * table. A table whose match already started (one of only computers starts by itself) costs no new game.
     */
    static void checkGames(ManagerFactory managers, Table table) {
        if (table != null && table.getState() != TableState.WAITING && table.getState() != TableState.READY_TO_START) return;
        int max = maxGames(managers.configSettings().getMaxGameThreads());
        makeRoom(managers, () -> managers.gameManager().getNumberActiveGames() >= max);
        int now = managers.gameManager().getNumberActiveGames();
        if (now >= max) {
            logger.info("game limit hit: " + now + " games, limit " + max);
            Metrics.refused("games");
            alert("games", "Game limit hit", now + " games running, a new one was refused. Limit " + max + " (nine tenths of maxGameThreads).");
            throw new IllegalArgumentException("The server is running its most games at once right now ("
                    + max + "). Try again in a few minutes.");
        }
    }

    /** Posts to ALERT_WEBHOOK (a Discord webhook), at most once per limit every 15 minutes; empty turns alerts off. */
    static void alert(String limit, String title, String detail) {
        if (!due(limit, System.currentTimeMillis())) return;
        post(title, detail + " Players see a message asking them to try again in a few minutes."
                + " Further refusals in the next 15 minutes are only logged.");
    }

    /** Posts to ALERT_WEBHOOK; empty turns it off. */
    static void post(String title, String detail) {
        String url = System.getenv("ALERT_WEBHOOK");
        if (url == null || url.isBlank()) return;
        ObjectNode embed = Json.MAPPER.createObjectNode();
        embed.put("title", title);
        embed.put("description", detail);
        embed.put("color", 0xee6464);
        ObjectNode payload = Json.MAPPER.createObjectNode();
        payload.put("username", "XMage server");
        payload.putArray("embeds").add(embed);
        payload.putObject("allowed_mentions").putArray("parse");
        HttpRequest request = HttpRequest.newBuilder(URI.create(url.trim())).timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload.toString())).build();
        // never block the player's request on Discord
        HTTP.sendAsync(request, HttpResponse.BodyHandlers.discarding()).whenComplete((r, e) -> {
            if (e != null || r.statusCode() / 100 != 2) {
                logger.warn("alert not sent: " + (e != null ? e.getMessage() : "status " + r.statusCode()));
            }
        });
    }

    static synchronized boolean due(String limit, long nowMs) {
        Long last = LAST_ALERT.get(limit);
        if (last != null && nowMs - last < ALERT_EVERY_MS) return false;
        LAST_ALERT.put(limit, nowMs);
        return true;
    }
}
