package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.game.result.ResultProtos;
import mage.server.record.TableRecord;
import mage.server.record.TableRecordRepository;
import org.apache.log4j.Logger;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.SQLException;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * What Metrics counted, put together for the people who run the server: the page at #/analytics, and one Discord message
 * for each day that ended, to ANALYTICS_WEBHOOK (set in .env, never in the repository; empty sends nothing).
 */
final class Analytics {

    private static final Logger logger = Logger.getLogger(Analytics.class);
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private static final int GOLD = 0xd8a63f;
    private static final int RED = 0xee6464;
    static final int MAX_DAYS = 365;
    /** the longest list of players sent to the page */
    static final int MAX_PLAYERS = 100;

    private Analytics() {
    }

    /** The last `days` days, today among them, with the games of that time added up: those of one version, or all when it is empty. */
    static ObjectNode page(int days, String version) throws SQLException {
        LocalDate from = LocalDate.now(ZoneOffset.UTC).minusDays(Math.max(1, Math.min(MAX_DAYS, days)) - 1L);
        List<JsonNode> all = Metrics.games(from);
        ObjectNode out = games(version.isEmpty() ? all : all.stream().filter(g -> version.equals(version(g))).toList());
        ObjectNode versions = out.putObject("versions");
        all.forEach(g -> versions.put(version(g), versions.path(version(g)).asInt() + 1));
        out.put("limit", ServerLimits.MAX_AI);
        out.set("days", Json.MAPPER.valueToTree(Metrics.days(from)));
        // shortcut: reads every match ever played, once a minute while the page is open; keep sums if that gets slow
        out.set("players", players(TableRecordRepository.instance.getAfter(0), AccountData.names(), from.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli()));
        return out;
    }

    /**
     * Who played the most games, since `from` and ever, out of the results the engine keeps by name. Computer players and
     * connected bots are left out. A name counts as registered when it is an account now, so also for games before that.
     */
    static ObjectNode players(List<TableRecord> records, Collection<String> accounts, long from) {
        Map<String, String> registered = new HashMap<>();
        accounts.forEach(a -> registered.put(a.toLowerCase(Locale.ROOT), a));
        Map<String, Integer> recent = new HashMap<>();
        Map<String, Integer> ever = new HashMap<>();
        Map<String, String> spelled = new HashMap<>();
        for (TableRecord record : records) {
            ResultProtos.TableProto table = record.getProto();
            if (table == null) continue;
            Stream.concat(Stream.of(table.getMatch()), table.getTourney().getRoundsList().stream().flatMap(r -> r.getMatchesList().stream())).forEach(match -> {
                for (ResultProtos.MatchPlayerProto p : match.getPlayersList()) {
                    // Sam and sam are one player
                    String key = p.getName().toLowerCase(Locale.ROOT);
                    if (match.getGames() == 0 || !p.getHuman() || BotRegistry.isBotName(key) && !registered.containsKey(key)) continue;
                    spelled.put(key, registered.getOrDefault(key, p.getName()));
                    ever.merge(key, match.getGames(), Integer::sum);
                    if (match.getEndTimeMs() >= from) recent.merge(key, match.getGames(), Integer::sum);
                }
            });
        }
        ObjectNode out = Json.MAPPER.createObjectNode();
        out.put("registered", registered.size());
        out.put("guests", ever.keySet().stream().filter(k -> !registered.containsKey(k)).count());
        Map.of("recent", recent, "ever", ever).forEach((field, games) -> {
            out.put(field + "Count", games.size());
            ArrayNode list = out.putArray(field);
            games.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey())).limit(MAX_PLAYERS)
                    .forEach(e -> list.addObject().put("name", spelled.get(e.getKey())).put("registered", registered.containsKey(e.getKey())).put("games", e.getValue()));
        });
        return out;
    }

    private static String version(JsonNode game) {
        String version = game.path("version").asText();
        return version.isEmpty() ? "unknown" : version;
    }

    /** Games by format and room, bots by kind and skill, and the commanders of people. */
    static ObjectNode games(List<JsonNode> games) {
        ObjectNode out = Json.MAPPER.createObjectNode();
        ArrayNode formats = out.putArray("formats");
        most(games.stream().collect(Collectors.groupingBy(g -> g.path("format").asText()))).forEach((format, list) -> {
            List<Double> minutes = list.stream().map(g -> g.path("minutes").asDouble()).sorted().toList();
            formats.addObject().put("format", format).put("games", list.size()).put("minutes", minutes.get(minutes.size() / 2));
        });
        // "random - tavern" was picked by chance, "tavern" by the host, see TableArenas.startsIn
        ArrayNode rooms = out.putArray("rooms");
        most(games.stream().filter(g -> g.path("people").asInt() > 0 && !g.path("room").asText().isEmpty())
                .collect(Collectors.groupingBy(g -> g.path("room").asText()))).forEach((room, list) -> {
            ObjectNode line = rooms.addObject().put("room", room).put("games", list.size())
                    .put("left", list.stream().filter(g -> !g.path("roomChanges").isEmpty()).count());
            ObjectNode to = line.putObject("movedTo");
            list.forEach(g -> g.path("roomChanges").forEach(r -> to.put(r.asText(), to.path(r.asText()).asInt() + 1)));
            ObjectNode by = line.putObject("versions");
            list.forEach(g -> by.put(version(g), by.path(version(g)).asInt() + 1));
        });
        List<JsonNode> seats = new ArrayList<>();
        games.forEach(g -> g.path("seats").forEach(seats::add));
        ArrayNode bots = out.putArray("bots");
        most(seats.stream().filter(s -> !human(s)).collect(Collectors.groupingBy(s -> s.path("kind").asText() + " " + s.path("skill").asInt())))
                .forEach((bot, list) -> {
                    int turns = list.stream().mapToInt(s -> s.path("ownTurns").asInt()).sum();
                    double seconds = list.stream().mapToDouble(s -> s.path("secondsPerTurn").asDouble() * s.path("ownTurns").asInt()).sum();
                    bots.addObject().put("kind", list.get(0).path("kind").asText()).put("skill", list.get(0).path("skill").asInt())
                            .put("games", list.size()).put("won", won(list))
                            .put("secondsPerTurn", turns == 0 ? 0 : Math.round(seconds / turns * 10) / 10.0)
                            .put("slowestTurn", list.stream().mapToDouble(s -> s.path("slowestTurn").asDouble()).max().orElse(0));
                });
        ArrayNode commanders = out.putArray("commanders");
        most(seats.stream().filter(s -> human(s) && s.has("commanders")).collect(Collectors.groupingBy(Analytics::commanders)))
                .entrySet().stream().limit(15).forEach(e -> commanders.addObject().put("name", e.getKey())
                        .put("games", e.getValue().size()).put("won", won(e.getValue())));
        return out;
    }

    private static boolean human(JsonNode seat) {
        return "human".equals(seat.path("kind").asText());
    }

    private static String commanders(JsonNode seat) {
        List<String> names = new ArrayList<>();
        seat.path("commanders").forEach(c -> names.add(c.asText()));
        return String.join(" & ", names);
    }

    private static long won(List<JsonNode> seats) {
        return seats.stream().filter(s -> "won".equals(s.path("result").asText())).count();
    }

    /** the largest group first, equal ones by name */
    private static Map<String, List<JsonNode>> most(Map<String, List<JsonNode>> groups) {
        return new TreeMap<>(groups).entrySet().stream()
                .sorted(Collections.reverseOrder(Comparator.comparingInt((Map.Entry<String, List<JsonNode>> e) -> e.getValue().size())))
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, java.util.LinkedHashMap::new));
    }

    // ---- the daily message ----

    /** The day that ended goes to Discord. Failing is only logged: the page keeps the day. */
    static void post(JsonNode day) {
        String url = System.getenv("ANALYTICS_WEBHOOK");
        if (url == null || url.isBlank()) return;
        try {
            LocalDate date = LocalDate.parse(day.path("day").asText());
            JsonNode before = Metrics.days(date.minusDays(1)).stream()
                    .filter(d -> date.minusDays(1).toString().equals(d.path("day").asText())).findFirst().orElse(null);
            ObjectNode sums = games(Metrics.games(date).stream().filter(g -> date.toString().equals(g.path("day").asText())).toList());
            HttpRequest request = HttpRequest.newBuilder(URI.create(url.trim())).timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(message(day, before, sums, ServerLimits.MAX_AI).toString())).build();
            HTTP.sendAsync(request, HttpResponse.BodyHandlers.discarding()).whenComplete((r, e) -> {
                if (e != null || r.statusCode() / 100 != 2) {
                    logger.warn("daily analytics not sent: " + (e != null ? e.getMessage() : "status " + r.statusCode()));
                }
            });
        } catch (RuntimeException e) {
            logger.warn("daily analytics not sent", e);
        }
    }

    /** `before` is the day before, or null when it was not counted; `sums` are the games of the day, see games(). */
    static ObjectNode message(JsonNode day, JsonNode before, JsonNode sums, int limit) {
        LocalDate date = LocalDate.parse(day.path("day").asText());
        int refused = n(day, "refused", "computers") + n(day, "refused", "games");
        int late = n(day, "mad", "late");
        int memory = n(day, "mad", "memory");
        ObjectNode payload = Json.MAPPER.createObjectNode();
        payload.put("username", "XMage Prism analytics");
        payload.putObject("allowed_mentions").putArray("parse");
        ObjectNode embed = payload.putArray("embeds").addObject();
        String version = day.path("version").asText();
        String old = before == null ? "" : before.path("version").asText();
        embed.put("title", date.format(DateTimeFormatter.ofPattern("EEEE, MMMM d", Locale.ENGLISH)) + (version.isEmpty() ? "" : " · version " + version));
        embed.put("description", (version.isEmpty() || old.isEmpty() || old.equals(version) ? "" : "🚀 New version: " + version + ", before it was " + old + ".\n") + (refused > 0 ? "⚠️ **" + count(refused, "table was", "tables were") + " refused** because the server was at its limit."
                : late + memory > 0 ? "Mad had to cut " + count(late + memory, "decision", "decisions") + " short. No table was refused."
                : n(day, "mostMemory") >= 85 || n(day, "mostProcessor") >= 90 || n(day, "mostComputers") * 10 >= limit * 9
                ? "The server came near its limits, but no table was refused."
                : "The server had room to spare all day."));
        embed.put("color", refused > 0 ? RED : GOLD);
        ArrayNode fields = embed.putArray("fields");

        List<String> players = new ArrayList<>();
        players.add("**" + n(day, "mostOnline") + "** online at the peak" + change(day, before, "mostOnline") + peakTime(day, date));
        players.add(count(n(day, "accounts"), "account", "accounts") + ", " + count(n(day, "guests"), "guest", "guests"));
        players.add(count(n(day, "newAccounts"), "new account", "new accounts"));
        field(fields, "👥 Players", players);

        List<String> games = new ArrayList<>();
        games.add("**" + n(day, "finished") + "** finished" + change(day, before, "finished"));
        games.add(n(day, "mostTables") + " tables at the peak" + change(day, before, "mostTables"));
        sums.path("formats").forEach(f -> {
            if (games.size() < 5) games.add(f.path("format").asText() + ": " + f.path("games").asInt() + ", " + Math.round(f.path("minutes").asDouble()) + " min");
        });
        field(fields, "🎲 Games", games);

        field(fields, "🖥️ Server", List.of(
                "**" + n(day, "mostComputers") + "** of " + limit + " computers at the peak" + change(day, before, "mostComputers"),
                "Memory " + n(day, "mostMemory") + "%, processor " + n(day, "mostProcessor") + "% at the peak",
                count(refused, "table", "tables") + " refused",
                "Mad cut short: " + late + " for time, " + memory + " for memory"));

        List<String> bots = new ArrayList<>();
        sums.path("bots").forEach(b -> {
            if (bots.size() < 6) bots.add(b.path("kind").asText() + ", skill " + b.path("skill").asInt() + ": won " + b.path("won").asInt() + " of "
                    + b.path("games").asInt() + ", " + b.path("secondsPerTurn").asDouble() + " s a turn");
        });
        if (!bots.isEmpty()) field(fields, "🤖 Computer players", bots);

        List<String> commanders = new ArrayList<>();
        sums.path("commanders").forEach(c -> {
            if (commanders.size() < 5) commanders.add(c.path("name").asText() + " (" + c.path("games").asInt() + ")");
        });
        if (!commanders.isEmpty()) field(fields, "👑 Commanders people played", commanders);

        List<String> rooms = new ArrayList<>();
        sums.path("rooms").forEach(r -> {
            if (rooms.size() < 5) rooms.add(r.path("room").asText() + ": " + r.path("games").asInt());
        });
        Map<String, Integer> skipped = sum(day.path("skipped"));
        if (!skipped.isEmpty()) {
            Map.Entry<String, Integer> top = Collections.max(skipped.entrySet(), Map.Entry.comparingByValue());
            rooms.add(count(skipped.values().stream().mapToInt(i -> i).sum(), "song", "songs") + " skipped, most often " + top.getKey() + " (" + top.getValue() + ")");
        }
        if (!rooms.isEmpty()) field(fields, "🎵 Rooms and songs", rooms);

        List<String> feedback = new ArrayList<>();
        sum(day.path("feedback")).forEach((kind, n) -> feedback.add(kind + ": " + n));
        if (!feedback.isEmpty()) field(fields, "💬 Feedback", feedback);

        Map<String, Integer> health = sum(day.path("health"));
        List<String> problems = new ArrayList<>();
        if (health.containsKey("pageErrors")) problems.add(count(health.get("pageErrors"), "page error", "page errors"));
        if (health.containsKey("lost")) problems.add(count(health.get("lost"), "connection lost in a game", "connections lost in a game"));
        if (health.containsKey("slowGames")) problems.add(count(health.get("slowGames"), "bot turn over 30 seconds", "bot turns over 30 seconds"));
        if (!problems.isEmpty()) field(fields, "🩺 Problems", problems);

        embed.putObject("footer").put("text", "The day runs from midnight to midnight UTC. More in the lobby: your name, Analytics");
        return payload;
    }

    /** Counts kept apart for each version, put together. */
    private static Map<String, Integer> sum(JsonNode versions) {
        Map<String, Integer> all = new TreeMap<>();
        versions.forEach(v -> v.fields().forEachRemaining(e -> all.merge(e.getKey(), e.getValue().asInt(), Integer::sum)));
        return all;
    }

    private static int n(JsonNode in, String... path) {
        for (String p : path) in = in.path(p);
        return in.asInt();
    }

    private static String count(int n, String one, String many) {
        return n + " " + (n == 1 ? one : many);
    }

    private static String change(JsonNode day, JsonNode before, String field) {
        int by = before == null || !before.has(field) ? 0 : n(day, field) - n(before, field);
        return by == 0 ? "" : by > 0 ? " (▲ " + by + ")" : " (▼ " + -by + ")";
    }

    /** Discord shows the time in the reader's own zone. */
    private static String peakTime(JsonNode day, LocalDate date) {
        int most = n(day, "mostOnline");
        for (int h = 0; most > 0 && h < 24; h++) {
            if (n(day, "mostOnlineByHour", "" + h) == most) return ", <t:" + date.atTime(h, 0).toEpochSecond(ZoneOffset.UTC) + ":t>";
        }
        return "";
    }

    private static void field(ArrayNode fields, String name, List<String> lines) {
        String text = String.join("\n", lines);
        fields.addObject().put("name", name).put("value", text.length() <= 1000 ? text : text.substring(0, 999) + "…").put("inline", true);
    }
}
