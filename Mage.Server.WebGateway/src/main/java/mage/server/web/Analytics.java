package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.game.result.ResultProtos;
import mage.server.record.TableRecord;
import mage.server.record.TableRecordRepository;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.SQLException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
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
    /** Match results before this day are left out: xmageprism.com ran its own tests then, with hundreds of made-up guests. */
    private static final long FIRST_PLAYERS = LocalDate.of(2026, 11, 23).atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli();
    /** the longest list of players sent to the page */
    static final int MAX_PLAYERS = 100;
    private static final int MAX_FOUND = 20;
    /** the newest matches of one player sent to the page */
    static final int MAX_MATCHES = 200;

    private Analytics() {
    }

    /**
     * The `days` days that end with `last` (today when it is empty), with the games of that time added up: those of one version, or all when it is
     * empty. `find` looks up players by a part of their name, `player` tells everything about one.
     */
    static ObjectNode page(int days, String last, String version, String find, String player) throws SQLException {
        LocalDate until = last.isEmpty() ? LocalDate.now(ZoneOffset.UTC) : LocalDate.parse(last);
        LocalDate from = until.minusDays(Math.max(1, Math.min(MAX_DAYS, days)) - 1L);
        List<JsonNode> all = upTo(until, Metrics.games(from));
        ObjectNode out = games(version.isEmpty() ? all : all.stream().filter(g -> version.equals(version(g))).toList());
        ObjectNode versions = out.putObject("versions");
        all.forEach(g -> versions.put(version(g), versions.path(version(g)).asInt() + 1));
        ObjectNode completed = out.putObject("completed");
        all.stream().filter(g -> "completed".equals(end(g))).forEach(g -> completed.put(g.path("day").asText(), completed.path(g.path("day").asText()).asInt() + 1));
        out.put("limit", ServerLimits.maxAi()).put("gamesNow", Metrics.gamesNow);
        ArrayNode servers = out.putArray("servers");
        RemoteServers.listed().forEach(s -> servers.add(s.name()));
        out.set("days", Json.MAPPER.valueToTree(upTo(until, Metrics.days(from))));
        // shortcut: reads every match ever played, once a minute while the page is open; keep sums if that gets slow
        List<String> accounts = AccountData.names();
        List<TableRecord> records = TableRecordRepository.instance.getAfter(FIRST_PLAYERS);
        Map<String, ObjectNode> seen = seen(accounts);
        String counted = Metrics.days(LocalDate.EPOCH).get(0).path("day").asText();
        out.put("first", Stream.concat(Stream.of(counted), matches(records).filter(m -> m.getGames() > 0).map(m -> day(m.getEndTimeMs()))).min(Comparator.naturalOrder()).get()).put("counted", counted);
        String old = until.toString().compareTo(counted) < 0 ? until.toString() : counted;
        ObjectNode players = players(records, accounts, millis(from), millis(until.plusDays(1)), find);
        visits(players, seen);
        players.set("oldAccounts", oldAccounts(records, seen, from.toString(), old));
        out.set("formatDays", oldGames(formatDays(all), records, from.toString(), old));
        out.set("deviceDays", seatDays(all, "device"));
        out.set("viewDays", seatDays(all, "view"));
        out.set("players", players);
        if (!player.isBlank()) out.set("player", player(records, accounts, player.trim()));
        return out;
    }

    /** The games of each day by type: how many were completed, and how many were not. */
    static ObjectNode formatDays(List<JsonNode> games) {
        ObjectNode out = Json.MAPPER.createObjectNode();
        for (JsonNode g : games) {
            ObjectNode line = line(out, g.path("day").asText(), g.path("format").asText());
            String field = "completed".equals(end(g)) ? "completed" : "cutShort";
            line.put(field, line.path(field).asInt() + 1);
        }
        return out;
    }

    /** The people in the games of each day by what they played on ("device") or saw ("view"). */
    static ObjectNode seatDays(List<JsonNode> games, String field) {
        ObjectNode out = Json.MAPPER.createObjectNode();
        for (JsonNode g : games) {
            for (JsonNode s : g.path("seats")) {
                if (!s.has(field)) continue;
                ObjectNode day = out.withObject("/" + g.path("day").asText());
                day.put(s.path(field).asText(), day.path(s.path(field).asText()).asInt() + 1);
            }
        }
        return out;
    }

    static List<JsonNode> upTo(LocalDate until, List<JsonNode> lines) {
        return lines.stream().filter(l -> l.path("day").asText().compareTo(until.toString()) <= 0).toList();
    }

    private static long millis(LocalDate day) {
        return day.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli();
    }

    /**
     * Adds the games from before this server counted them, out of the match results, as "unknown": those do not tell how a game
     * ended. `counted` is the first day that was counted, often not from its start, so that one is filled up.
     */
    static ObjectNode oldGames(ObjectNode days, List<TableRecord> records, String from, String counted) {
        Map<String, Map<String, Integer>> old = new TreeMap<>();
        matches(records).forEach(m -> {
            String day = day(m.getEndTimeMs());
            if (m.getGames() > 0 && day.compareTo(from) >= 0 && day.compareTo(counted) <= 0) old.computeIfAbsent(day, d -> new TreeMap<>()).merge(m.getGameType(), m.getGames(), Integer::sum);
        });
        old.forEach((day, formats) -> formats.forEach((format, games) -> {
            JsonNode known = days.path(day).path(format);
            int more = games - known.path("completed").asInt() - known.path("cutShort").asInt();
            if (more > 0) line(days, day, format).put("unknown", more);
        }));
        return days;
    }

    /** Accounts older than the count of new ones, by the day of their first match: nothing tells when they were made. */
    static ObjectNode oldAccounts(List<TableRecord> records, Map<String, ObjectNode> seen, String from, String counted) {
        Map<String, Long> first = new HashMap<>();
        seen.forEach((name, visits) -> {
            if (!visits.has("first")) first.put(name.toLowerCase(Locale.ROOT), Long.MAX_VALUE);
        });
        matches(records).filter(m -> m.getGames() > 0).forEach(m -> m.getPlayersList().forEach(p ->
                first.computeIfPresent(p.getName().toLowerCase(Locale.ROOT), (k, t) -> Math.min(t, m.getEndTimeMs()))));
        ObjectNode out = Json.MAPPER.createObjectNode();
        first.values().stream().filter(t -> t < Long.MAX_VALUE).map(Analytics::day).filter(d -> d.compareTo(from) >= 0 && d.compareTo(counted) <= 0)
                .forEach(d -> out.put(d, out.path(d).asInt() + 1));
        return out;
    }

    private static Stream<ResultProtos.MatchProto> matches(List<TableRecord> records) {
        return records.stream().map(TableRecord::getProto).filter(java.util.Objects::nonNull)
                .flatMap(t -> Stream.concat(Stream.of(t.getMatch()), t.getTourney().getRoundsList().stream().flatMap(r -> r.getMatchesList().stream())));
    }

    private static ObjectNode line(ObjectNode days, String day, String format) {
        ObjectNode formats = days.has(day) ? (ObjectNode) days.get(day) : days.putObject(day);
        return formats.has(format) ? (ObjectNode) formats.get(format) : formats.putObject(format);
    }

    static Map<String, ObjectNode> seen(Collection<String> accounts) {
        Map<String, ObjectNode> seen = new HashMap<>();
        for (String name : accounts) {
            try {
                seen.put(name, Metrics.seenOf(name));
            } catch (IOException e) {
                logger.warn("could not read the visits of an account", e);
            }
        }
        return seen;
    }

    /** Who was signed in the longest since that is counted, and the visits of the accounts found. Guests leave none. */
    static void visits(ObjectNode players, Map<String, ObjectNode> seen) {
        ArrayNode list = players.putArray("onSite");
        seen.entrySet().stream().filter(e -> e.getValue().path("minutes").asInt() > 0)
                .sorted(Comparator.comparingDouble((Map.Entry<String, ObjectNode> e) -> e.getValue().path("minutes").asDouble()).reversed().thenComparing(Map.Entry.comparingByKey()))
                .limit(MAX_PLAYERS).forEach(e -> list.addObject().put("name", e.getKey()).put("minutes", e.getValue().path("minutes").asInt()).put("last", e.getValue().path("last").asText()));
        players.path("found").forEach(p -> {
            if (p.path("registered").asBoolean() && seen.containsKey(p.path("name").asText())) ((ObjectNode) p).set("visits", seen.get(p.path("name").asText()));
        });
    }

    /** A puzzle is a match against one computer under the name the page gives it (playPuzzle.ts), and no game anyone counts. */
    private static boolean puzzle(ResultProtos.MatchProto match) {
        return match.getName().startsWith("Puzzle: ") && match.getPlayersList().stream().filter(ResultProtos.MatchPlayerProto::getHuman).count() == 1;
    }

    /** What the match results say of one name. */
    private static final class Played {
        int games;
        int won;
        long millis;
        long first = Long.MAX_VALUE;
        long last;
        final Map<String, Integer> formats = new TreeMap<>();

        void add(ResultProtos.MatchProto match, int wins) {
            games += match.getGames();
            won += wins;
            first = Math.min(first, match.getEndTimeMs());
            last = Math.max(last, match.getEndTimeMs());
            formats.merge(match.getGameType(), match.getGames(), Integer::sum);
        }
    }

    /**
     * Who played the most games and the longest, from `from` to before `to` and ever, out of the results the engine keeps by name, and the
     * players whose name contains `find`. Computer players and connected bots are left out. A name counts as registered when
     * it is an account now, so also for games before that.
     */
    static ObjectNode players(List<TableRecord> records, Collection<String> accounts, long from, long to, String find) {
        Map<String, String> registered = new HashMap<>();
        accounts.forEach(a -> registered.put(a.toLowerCase(Locale.ROOT), a));
        Map<String, Played> recent = new HashMap<>();
        Map<String, Played> ever = new HashMap<>();
        Map<String, String> spelled = new HashMap<>(registered);
        for (TableRecord record : records) {
            ResultProtos.TableProto table = record.getProto();
            if (table == null) continue;
            Set<String> seated = new HashSet<>();
            Stream.concat(Stream.of(table.getMatch()), table.getTourney().getRoundsList().stream().flatMap(r -> r.getMatchesList().stream())).forEach(match -> {
                if (puzzle(match)) return;
                for (ResultProtos.MatchPlayerProto p : match.getPlayersList()) {
                    // Sam and sam are one player
                    String key = p.getName().toLowerCase(Locale.ROOT);
                    if (match.getGames() == 0 || !p.getHuman() || BotRegistry.isBotName(key) && !registered.containsKey(key)) continue;
                    seated.add(key);
                    spelled.put(key, registered.getOrDefault(key, p.getName()));
                    ever.computeIfAbsent(key, k -> new Played()).add(match, p.getWins());
                    if (match.getEndTimeMs() >= from && match.getEndTimeMs() < to) recent.computeIfAbsent(key, k -> new Played()).add(match, p.getWins());
                }
            });
            // a table that never started says 0
            long millis = table.getStartTimeMs() == 0 ? 0 : Math.max(0, table.getEndTimeMs() - table.getStartTimeMs());
            for (String key : seated) {
                ever.get(key).millis += millis;
                if (recent.containsKey(key) && table.getEndTimeMs() >= from && table.getEndTimeMs() < to) recent.get(key).millis += millis;
            }
        }
        ObjectNode out = Json.MAPPER.createObjectNode();
        out.put("registered", registered.size());
        out.put("guests", ever.keySet().stream().filter(k -> !registered.containsKey(k)).count());
        // a guest leaves no other trace, so a new one is a name that is no account and finished its first match that day
        ObjectNode newGuests = out.putObject("newGuests");
        ever.forEach((k, p) -> {
            if (!registered.containsKey(k) && p.first >= from && p.first < to) newGuests.put(day(p.first), newGuests.path(day(p.first)).asInt() + 1);
        });
        Comparator<Map.Entry<String, Played>> byGames = Comparator.comparingInt((Map.Entry<String, Played> e) -> e.getValue().games).reversed().thenComparing(Map.Entry.comparingByKey());
        Comparator<Map.Entry<String, Played>> byTime = Comparator.comparingLong((Map.Entry<String, Played> e) -> e.getValue().millis).reversed().thenComparing(Map.Entry.comparingByKey());
        Map.of("recent", recent, "ever", ever).forEach((field, played) -> {
            out.put(field + "Count", played.size());
            Map.of("", byGames, "Longest", byTime).forEach((kind, order) -> {
                ArrayNode list = out.putArray(field + kind);
                played.entrySet().stream().sorted(order).limit(MAX_PLAYERS).forEach(e -> list.add(line(spelled, registered, e)));
            });
        });
        String part = find.trim().toLowerCase(Locale.ROOT);
        ArrayNode found = out.putArray("found");
        if (part.isEmpty()) return out;
        registered.keySet().forEach(k -> ever.computeIfAbsent(k, x -> new Played())); // an account can be without a game
        ever.entrySet().stream().filter(e -> e.getKey().contains(part)).sorted(byGames).limit(MAX_FOUND).forEach(e -> {
            Played p = e.getValue();
            ObjectNode line = line(spelled, registered, e);
            found.add(line);
            if (p.games > 0) line.put("first", day(p.first)).put("last", day(p.last)).set("formats", Json.MAPPER.valueToTree(p.formats));
        });
        return out;
    }

    /** One player's matches, newest first, and the games won by type, by who sat there, by person met and by day. */
    static ObjectNode player(List<TableRecord> records, Collection<String> accounts, String name) {
        ObjectNode out = Json.MAPPER.createObjectNode();
        String account = accounts.stream().filter(name::equalsIgnoreCase).findFirst().orElse(null);
        out.put("name", account == null ? name : account).put("registered", account != null);
        List<ObjectNode> matches = new ArrayList<>();
        Map<String, Integer> met = new HashMap<>();
        Map<String, Map<Long, List<String>>> commanders = new HashMap<>();
        for (TableRecord record : records) {
            ResultProtos.TableProto table = record.getProto();
            if (table == null) continue;
            matches(List.of(record)).filter(m -> m.getGames() > 0 && !puzzle(m)).forEach(m -> {
                ResultProtos.MatchPlayerProto me = m.getPlayersList().stream().filter(p -> p.getHuman() && name.equalsIgnoreCase(p.getName())).findFirst().orElse(null);
                if (me == null) return;
                ObjectNode match = Json.MAPPER.createObjectNode().put("end", m.getEndTimeMs()).put("format", m.getGameType()).put("deckType", m.getDeckType())
                        .put("games", m.getGames()).put("won", me.getWins()).put("draws", m.getDraws())
                        .put("left", me.getQuit() == ResultProtos.MatchQuitStatus.QUIT)
                        .put("timeout", me.getQuit() == ResultProtos.MatchQuitStatus.IDLE_TIMEOUT || me.getQuit() == ResultProtos.MatchQuitStatus.TIMER_TIMEOUT);
                // a tournament's time is that of all its rounds
                if (table.hasMatch() && table.getStartTimeMs() > 0) match.put("minutes", Math.max(0, table.getEndTimeMs() - table.getStartTimeMs()) / 60_000);
                commanders(match, commanders, me.getName(), table.getStartTimeMs());
                ArrayNode others = match.putArray("others");
                boolean people = false;
                for (ResultProtos.MatchPlayerProto p : m.getPlayersList()) {
                    if (p == me) continue;
                    boolean human = p.getHuman() && (!BotRegistry.isBotName(p.getName().toLowerCase(Locale.ROOT)) || accounts.stream().anyMatch(p.getName()::equalsIgnoreCase));
                    ObjectNode other = others.addObject().put("name", p.getName()).put("human", human).put("won", p.getWins());
                    if (human) commanders(other, commanders, p.getName(), table.getStartTimeMs());
                    if (human) met.merge(p.getName(), m.getGames(), Integer::sum);
                    people |= human;
                }
                add(out, "formats", m.getGameType(), m.getGames(), me.getWins());
                add(out, "against", people ? "people" : "computers", m.getGames(), me.getWins());
                add(out, "days", day(m.getEndTimeMs()), m.getGames(), me.getWins());
                if (match.path("left").asBoolean() || match.path("timeout").asBoolean()) out.put("quit", out.path("quit").asInt() + 1);
                matches.add(match);
            });
        }
        matches.sort(Comparator.comparingLong((ObjectNode m) -> m.path("end").asLong()).reversed());
        out.put("matchCount", matches.size());
        ArrayNode list = out.putArray("matches");
        matches.stream().limit(MAX_MATCHES).forEach(list::add);
        ArrayNode people = out.putArray("met");
        met.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey())).limit(MAX_FOUND)
                .forEach(e -> people.addObject().put("name", e.getKey()).put("games", e.getValue()));
        return out;
    }

    /** `read` keeps the files that were read. */
    private static void commanders(ObjectNode seat, Map<String, Map<Long, List<String>>> read, String name, long tableStart) {
        List<String> played = read.computeIfAbsent(name, n -> {
            try {
                return CommanderStore.of(n);
            } catch (IOException e) {
                logger.warn("could not read the commanders of a player", e);
                return Map.of();
            }
        }).get(tableStart);
        if (played != null) seat.put("commander", String.join(" & ", played));
    }

    private static void add(ObjectNode out, String group, String key, int games, int won) {
        ObjectNode sums = out.withObject("/" + group);
        ObjectNode sum = sums.has(key) ? (ObjectNode) sums.get(key) : sums.putObject(key);
        sum.put("games", sum.path("games").asInt() + games).put("won", sum.path("won").asInt() + won);
    }

    private static ObjectNode line(Map<String, String> spelled, Map<String, String> registered, Map.Entry<String, Played> e) {
        return Json.MAPPER.createObjectNode().put("name", spelled.get(e.getKey())).put("registered", registered.containsKey(e.getKey()))
                .put("games", e.getValue().games).put("won", e.getValue().won).put("minutes", e.getValue().millis / 60_000);
    }

    private static String day(long millis) {
        return Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC).toLocalDate().toString();
    }

    /**
     * How a game ended: "completed" when somebody was beaten and, if people played, one of them stayed to the end. Otherwise
     * "stopped" (it went without an end), "left" (also a timeout) or "conceded". The engine names a winner in those too: after
     * the last person is gone the computers play on by themselves.
     */
    static String end(JsonNode game) {
        List<JsonNode> seats = new ArrayList<>();
        game.path("seats").forEach(seats::add);
        List<JsonNode> gone = seats.stream().filter(s -> human(s) && Set.of("conceded", "left", "timeout").contains(s.path("result").asText())).toList();
        List<JsonNode> stayed = seats.stream().filter(s -> !gone.contains(s)).toList();
        if (seats.isEmpty() || seats.stream().anyMatch(s -> "stopped".equals(s.path("result").asText()))) return "stopped";
        if (stayed.size() > 1 && (seats.stream().noneMatch(Analytics::human) || stayed.stream().anyMatch(Analytics::human))) return "completed";
        return gone.stream().allMatch(s -> "conceded".equals(s.path("result").asText())) ? "conceded" : "left";
    }

    /** The middle one, 0 without games. */
    private static double minutes(List<JsonNode> games) {
        List<Double> minutes = games.stream().map(g -> g.path("minutes").asDouble()).sorted().toList();
        return minutes.isEmpty() ? 0 : minutes.get(minutes.size() / 2);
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
            Map<Boolean, List<JsonNode>> done = list.stream().collect(Collectors.partitioningBy(g -> "completed".equals(end(g))));
            ObjectNode line = formats.addObject().put("format", format).put("games", list.size())
                    .put("completed", done.get(true).size()).put("minutes", minutes(done.get(true))).put("minutesCutShort", minutes(done.get(false)));
            ObjectNode ends = line.putObject("cutShort");
            done.get(false).forEach(g -> ends.put(end(g), ends.path(end(g)).asInt() + 1));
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
        // every person in every game, so a game of three people counts three times
        List<JsonNode> told = seats.stream().filter(s -> s.has("device")).toList();
        out.put("devicesUnknown", seats.stream().filter(Analytics::human).count() - told.size());
        ArrayNode devices = out.putArray("devices");
        most(told.stream().collect(Collectors.groupingBy(s -> s.path("device").asText()))).forEach((device, list) -> devices.addObject()
                .put("device", device).put("players", list.size()).put("app", list.stream().filter(s -> s.path("app").asBoolean()).count())
                .put("games", games.stream().filter(g -> played(g).contains(device)).count()));
        ArrayNode browsers = out.putArray("browsers");
        most(told.stream().collect(Collectors.groupingBy(s -> String.join("\n", s.path("browser").asText(), s.path("system").asText(), s.path("device").asText()))))
                .forEach((key, list) -> browsers.addObject().put("browser", key.split("\n")[0]).put("system", key.split("\n")[1]).put("device", key.split("\n")[2]).put("players", list.size()));
        List<JsonNode> saw = seats.stream().filter(s -> s.has("view")).toList();
        out.put("viewsUnknown", seats.stream().filter(Analytics::human).count() - saw.size());
        ArrayNode views = out.putArray("views");
        most(saw.stream().collect(Collectors.groupingBy(s -> s.path("view").asText()))).forEach((view, list) -> views.addObject().put("view", view).put("players", list.size())
                .put("computers", list.stream().filter(s -> "Computer".equals(s.path("device").asText())).count()));
        // only games in which every person's page told
        ArrayNode together = out.putArray("together");
        most(games.stream().filter(g -> g.path("people").asInt() > 1 && played(g).size() == g.path("people").asInt())
                .collect(Collectors.groupingBy(g -> played(g).stream().collect(Collectors.groupingBy(d -> d, TreeMap::new, Collectors.counting()))
                        .entrySet().stream().map(e -> e.getKey() + (e.getValue() > 1 ? " ×" + e.getValue() : "")).collect(Collectors.joining(", ")))))
                .forEach((mix, list) -> together.addObject().put("mix", mix).put("games", list.size()));
        ArrayNode commanders = out.putArray("commanders");
        most(seats.stream().filter(s -> human(s) && s.has("commanders")).collect(Collectors.groupingBy(Analytics::commanders)))
                .entrySet().stream().limit(15).forEach(e -> commanders.addObject().put("name", e.getKey())
                        .put("games", e.getValue().size()).put("won", won(e.getValue())));
        return out;
    }

    private static boolean human(JsonNode seat) {
        return "human".equals(seat.path("kind").asText());
    }

    /** What each person in this game played on, as far as their pages told. */
    private static List<String> played(JsonNode game) {
        List<String> on = new ArrayList<>();
        game.path("seats").forEach(s -> {
            if (s.has("device")) on.add(s.path("device").asText());
        });
        return on;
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
                    .POST(HttpRequest.BodyPublishers.ofString(message(day, before, sums, ServerLimits.maxAi()).toString())).build();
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
        day.path("elsewhere").fields().forEachRemaining(e -> players.add(e.getValue().asInt() + " on " + e.getKey()));
        players.add(count(n(day, "newAccounts"), "new account", "new accounts"));
        field(fields, "👥 Players", players);

        List<String> games = new ArrayList<>();
        int completed = 0;
        for (JsonNode f : sums.path("formats")) completed += f.path("completed").asInt();
        games.add("**" + n(day, "finished") + "** played" + change(day, before, "finished") + ", " + completed + " to the end");
        games.add(n(day, "mostTables") + " tables at the peak" + change(day, before, "mostTables"));
        sums.path("formats").forEach(f -> {
            if (games.size() < 5) games.add(f.path("format").asText() + ": " + f.path("games").asInt()
                    + (f.path("completed").asInt() == 0 ? "" : ", " + Math.round(f.path("minutes").asDouble()) + " min to the end"));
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
