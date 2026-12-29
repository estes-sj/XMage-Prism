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
                new TableRecord(tourney, 200)), List.of("Sam", "idle"), 100);
        assertThat(lines(players.path("recent"))).containsExactly("bob 2 guest", "cid 2 guest", "Sam 1 account");
        assertThat(lines(players.path("ever"))).containsExactly("bob 5 guest", "Sam 4 account", "cid 2 guest");
        assertThat(players.path("registered").asInt()).isEqualTo(2);
        assertThat(players.path("guests").asInt()).isEqualTo(2);
        assertThat(players.path("recentCount").asInt()).isEqualTo(3);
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
