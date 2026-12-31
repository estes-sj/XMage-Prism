package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.j256.ormlite.dao.DaoManager;
import com.j256.ormlite.jdbc.JdbcConnectionSource;
import com.j256.ormlite.table.TableUtils;
import mage.game.result.ResultProtos;
import mage.server.AuthorizedUser;
import mage.server.record.TableRecord;
import org.apache.shiro.crypto.hash.Sha256Hash;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class AnalyticsPlayersTest {

    /** A match of so many games; a name with a * is a computer player. */
    private static ResultProtos.MatchProto match(long end, int games, String... names) {
        ResultProtos.MatchProto.Builder match = ResultProtos.MatchProto.newBuilder().setGames(games).setEndTimeMs(end);
        for (String name : names) {
            match.addPlayers(ResultProtos.MatchPlayerProto.newBuilder().setName(name.replace("*", "")).setHuman(!name.endsWith("*")));
        }
        return match.build();
    }

    private static TableRecord table(ResultProtos.MatchProto match) {
        return new TableRecord(ResultProtos.TableProto.newBuilder().setMatch(match).build(), match.getEndTimeMs());
    }

    private static List<String> lines(JsonNode list) {
        List<String> out = new ArrayList<>();
        list.forEach(p -> out.add(p.path("name").asText() + " " + p.path("games").asInt() + (p.path("registered").asBoolean() ? " account" : " guest")));
        return out;
    }

    @Test
    void peopleAreRankedByTheirGamesInTheTimeAndEver() {
        ResultProtos.TableProto tourney = ResultProtos.TableProto.newBuilder().setTourney(ResultProtos.TourneyProto.newBuilder()
                .addRounds(ResultProtos.TourneyRoundProto.newBuilder().addMatches(match(200, 2, "bob", "cid")))).build();
        JsonNode players = Analytics.players(List.of(
                table(match(50, 3, "sam", "bob")),
                table(match(100, 1, "Sam", "Computer*", "Oxide_bot")),
                table(match(150, 0, "never")),
                new TableRecord(tourney, 200)), List.of("Sam", "idle"), 100, 1000, "");
        assertThat(lines(players.path("recent"))).containsExactly("bob 2 guest", "cid 2 guest", "Sam 1 account");
        assertThat(lines(players.path("ever"))).containsExactly("bob 5 guest", "Sam 4 account", "cid 2 guest");
        assertThat(players.path("registered").asInt()).isEqualTo(2);
        assertThat(players.path("guests").asInt()).isEqualTo(2);
        assertThat(players.path("recentCount").asInt()).isEqualTo(3);
        JsonNode earlier = Analytics.players(List.of(table(match(50, 3, "sam", "bob")), table(match(100, 1, "sam", "cid"))), List.of(), 0, 100, "");
        assertThat(lines(earlier.path("recent"))).containsExactly("bob 3 guest", "sam 3 guest");
        assertThat(earlier.path("newGuests").toString()).isEqualTo("{\"1970-01-01\":2}");
        // bob played before that time, Sam has an account
        assertThat(players.path("newGuests").toString()).isEqualTo("{\"1970-01-01\":1}");
    }

    @Test
    void onePlayersMatchesAndWhatTheyWon() {
        long day = 24 * 3_600_000;
        ResultProtos.MatchProto.Builder left = match(2 * day, 1, "sam", "Computer*").toBuilder().setGameType("Duel");
        left.getPlayersBuilder(0).setQuit(ResultProtos.MatchQuitStatus.QUIT);
        ResultProtos.MatchProto.Builder won = match(day, 3, "bob", "SAM", "Oxide_bot").toBuilder().setGameType("Free For All");
        won.getPlayersBuilder(1).setWins(2);
        JsonNode sam = Analytics.player(List.of(table(won.build()), table(left.build()), table(match(day, 0, "sam")), table(match(day, 1, "bob"))), List.of("Sam"), "sam");
        assertThat(sam.path("name").asText() + " " + sam.path("registered").asBoolean() + " " + sam.path("matchCount").asInt() + " " + sam.path("quit").asInt()).isEqualTo("Sam true 2 1");
        assertThat(sam.path("against").toString()).isEqualTo("{\"people\":{\"games\":3,\"won\":2},\"computers\":{\"games\":1,\"won\":0}}");
        assertThat(sam.path("days").path("1970-01-02").path("won").asInt()).isEqualTo(2);
        assertThat(sam.path("matches").path(0).path("format").asText()).isEqualTo("Duel");
        assertThat(sam.path("matches").path(1).path("others").toString())
                .isEqualTo("[{\"name\":\"bob\",\"human\":true,\"won\":0},{\"name\":\"Oxide_bot\",\"human\":false,\"won\":0}]");
        assertThat(sam.path("met").toString()).isEqualTo("[{\"name\":\"bob\",\"games\":3}]");
        assertThat(Analytics.player(List.of(), List.of(), "nobody").path("matchCount").asInt()).isZero();
    }

    @Test
    void theCommanderOfAMatchIsFoundByTheTableItWasPlayedAt(@org.junit.jupiter.api.io.TempDir java.nio.file.Path tmp) throws Exception {
        CommanderStore.dir = tmp;
        CommanderStore.add("sam", 5, List.of("Thrasios", "Tymna"));
        CommanderStore.add("bob", 5, List.of("Krenko"));
        CommanderStore.add("bob", 6, List.of("Atraxa"));
        TableRecord known = new TableRecord(ResultProtos.TableProto.newBuilder().setStartTimeMs(5).setEndTimeMs(9).setMatch(match(9, 1, "sam", "bob", "Computer*")).build(), 9);
        TableRecord old = new TableRecord(ResultProtos.TableProto.newBuilder().setStartTimeMs(4).setEndTimeMs(8).setMatch(match(8, 1, "sam")).build(), 8);
        JsonNode matches = Analytics.player(List.of(known, old), List.of(), "sam").path("matches");
        assertThat(matches.path(0).path("commander").asText()).isEqualTo("Thrasios & Tymna");
        assertThat(matches.path(0).path("others").path(0).path("commander").asText()).isEqualTo("Krenko");
        assertThat(matches.path(1).has("commander")).isFalse();
        for (int i = 10; i < 10 + CommanderStore.MAX_MATCHES; i++) CommanderStore.add("bob", i, List.of("Krenko"));
        assertThat(CommanderStore.of("bob")).hasSize(CommanderStore.MAX_MATCHES).doesNotContainKey(5L);
        NameFiles.delete("sam", CommanderStore.dir);
        assertThat(CommanderStore.of("sam")).isEmpty();
    }

    @Test
    void puzzlesAreNoGames() {
        ResultProtos.MatchProto puzzle = match(60, 1, "sam", "Computer*").toBuilder().setName("Puzzle: Use it twice").build();
        // two people may call their table what they like
        ResultProtos.MatchProto named = match(70, 2, "sam", "bob").toBuilder().setName("Puzzle: us").build();
        List<TableRecord> records = List.of(table(puzzle), table(named));
        assertThat(lines(Analytics.players(records, List.of(), 0, 100, "").path("ever"))).containsExactly("bob 2 guest", "sam 2 guest");
        assertThat(Analytics.player(records, List.of(), "sam").path("matchCount").asInt()).isEqualTo(1);
    }

    @Test
    void whatWasBeforeTheCountComesOutOfTheMatchResults() {
        long day = 24 * 3_600_000;
        List<TableRecord> records = List.of(table(match(day, 3, "Sam", "bob")), table(match(2 * day, 5, "sam", "ann")), table(match(3 * day, 2, "late", "new")));
        var counted = Json.MAPPER.createObjectNode();
        counted.putObject("1970-01-03").putObject("").put("completed", 1).put("cutShort", 1);
        // the second day was counted in part, the third in full
        assertThat(Analytics.oldGames(counted, records, "1970-01-01", "1970-01-03").toString())
                .isEqualTo("{\"1970-01-03\":{\"\":{\"completed\":1,\"cutShort\":1,\"unknown\":3}},\"1970-01-02\":{\"\":{\"unknown\":3}}}");
        var made = Json.MAPPER.createObjectNode().put("first", "1970-01-03");
        var older = Json.MAPPER.createObjectNode();
        // bob is no account; "late" is old, but its first match says nothing about that
        assertThat(Analytics.oldAccounts(records, java.util.Map.of("sam", older, "ann", made, "late", older), "1970-01-01", "1970-01-03").toString())
                .isEqualTo("{\"1970-01-02\":1}");
    }

    @Test
    void timeAtTheTableIsRankedAndANameCanBeLookedUp() {
        long hour = 3_600_000;
        long day = 24 * hour;
        TableRecord longOne = new TableRecord(ResultProtos.TableProto.newBuilder().setStartTimeMs(day).setEndTimeMs(day + 2 * hour)
                .setMatch(ResultProtos.MatchProto.newBuilder().setGames(1).setEndTimeMs(day + 2 * hour).setGameType("Duel")
                        .addPlayers(ResultProtos.MatchPlayerProto.newBuilder().setName("sam").setHuman(true).setWins(1))).build(), day + 2 * hour);
        JsonNode players = Analytics.players(List.of(longOne, table(match(3 * day, 2, "SAM", "bob")), table(match(3 * day, 9, "cid"))), List.of("Samantha"), 2 * day, 9 * day, " sam");
        assertThat(players.path("everLongest").path(0).path("name").asText()).isEqualTo("SAM");
        assertThat(players.path("everLongest").path(0).path("minutes").asInt()).isEqualTo(120);
        assertThat(players.path("recentLongest").path(0).path("minutes").asInt()).isZero();
        assertThat(lines(players.path("found"))).containsExactly("SAM 3 guest", "Samantha 0 account");
        JsonNode sam = players.path("found").path(0);
        assertThat(sam.path("first").asText() + " " + sam.path("last").asText() + " " + sam.path("won").asInt()).isEqualTo("1970-01-02 1970-01-04 1");
        assertThat(sam.path("formats").path("Duel").asInt()).isEqualTo(1);
        assertThat(players.path("found").path(1).has("first")).isFalse();
    }

    @Test
    void theNamesOfAllAccounts() throws Exception {
        String url = "jdbc:h2:mem:names;DB_CLOSE_DELAY=-1";
        JdbcConnectionSource db = new JdbcConnectionSource(url);
        TableUtils.createTable(db, AuthorizedUser.class);
        for (String name : List.of("ann", "bob")) {
            DaoManager.createDao(db, AuthorizedUser.class).create(new AuthorizedUser(name, new Sha256Hash("pw", "salt", 1), name + "@x"));
        }
        assertThat(AccountData.names(url)).containsExactlyInAnyOrder("ann", "bob");
    }
}
