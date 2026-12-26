package mage.server.web;

import com.j256.ormlite.dao.Dao;
import com.j256.ormlite.dao.DaoManager;
import com.j256.ormlite.jdbc.JdbcConnectionSource;
import com.j256.ormlite.table.TableUtils;
import mage.db.model.Feedback;
import mage.game.result.ResultProtos;
import mage.server.record.TableRecord;
import mage.server.record.UserStats;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Date;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class AccountDataTest {

    @TempDir
    Path tmp;

    private static ResultProtos.TableProto match(String a, String b, long end) {
        return ResultProtos.TableProto.newBuilder().setControllerName(a).setEndTimeMs(end).setMatch(ResultProtos.MatchProto.newBuilder()
                .addPlayers(ResultProtos.MatchPlayerProto.newBuilder().setName(a))
                .addPlayers(ResultProtos.MatchPlayerProto.newBuilder().setName(b))).build();
    }

    @Test
    void theEnginesResultsAndStatisticsOfTheNameGoAndTheOthersStay() throws Exception {
        String records = "jdbc:sqlite:" + tmp.resolve("records.db"), stats = "jdbc:sqlite:" + tmp.resolve("stats.db");
        JdbcConnectionSource recordsDb = new JdbcConnectionSource(records), statsDb = new JdbcConnectionSource(stats);
        TableUtils.createTable(recordsDb, TableRecord.class);
        TableUtils.createTable(statsDb, UserStats.class);
        Dao<TableRecord, Object> recordDao = DaoManager.createDao(recordsDb, TableRecord.class);
        recordDao.create(new TableRecord(match("ann", "bob", 1), 1));
        recordDao.create(new TableRecord(match("bob", "ann", 2), 2));
        recordDao.create(new TableRecord(match("bob", "cid", 3), 3));
        Dao<UserStats, Object> statsDao = DaoManager.createDao(statsDb, UserStats.class);
        for (String name : List.of("ann", "bob")) {
            statsDao.create(new UserStats(ResultProtos.UserStatsProto.newBuilder().setName(name).build(), 3));
        }
        AccountData.deleteResults(records, stats, "ann");
        assertThat(recordDao.queryForAll()).extracting(r -> r.getProto().getEndTimeMs()).containsExactly(3L);
        assertThat(statsDao.queryForAll()).extracting(s -> s.getProto().getName()).containsExactly("bob");
        for (String f : List.of("records.db", "stats.db")) {
            assertThat(Files.readString(tmp.resolve(f), StandardCharsets.ISO_8859_1)).contains("bob").doesNotContain("ann");
        }
    }

    @Test
    void theFeedbackOfTheNameGoes() throws Exception {
        String url = "jdbc:h2:mem:feedback;DB_CLOSE_DELAY=-1";
        JdbcConnectionSource db = new JdbcConnectionSource(url);
        TableUtils.createTable(db, Feedback.class);
        Dao<Feedback, Object> dao = DaoManager.createDao(db, Feedback.class);
        dao.create(new Feedback("ann", "t", "Bug", "m", "ann@example.org", "192.0.2.1", new Date(), "new"));
        dao.create(new Feedback("bob", "t", "Bug", "m", "", "192.0.2.2", new Date(), "new"));
        AccountData.deleteFeedback(url, "ann");
        assertThat(dao.queryForAll()).extracting(Feedback::getUsername).containsExactly("bob");
    }

    @Test
    void anAccountGoesOnAServerThatNeverGotFeedback() throws Exception {
        AccountData.deleteFeedback("jdbc:h2:mem:nofeedback;DB_CLOSE_DELAY=-1", "ann");
    }

    @Test
    void theNameLeavesEveryFriendList() throws Exception {
        FriendStore.dir = tmp;
        FriendStore.ask("ann", "bob");
        FriendStore.answer("bob", "ann", true);
        FriendStore.ask("ann", "cid");
        FriendStore.ask("dee", "bob");
        Files.writeString(tmp.resolve(NameFiles.hex("eve") + ".json"), "{damaged");
        assertThat(FriendStore.forget("ann")).containsExactlyInAnyOrder("bob", "cid");
        assertThat(FriendStore.of("bob").friends()).isEmpty();
        assertThat(FriendStore.of("bob").asks()).containsExactly("dee");
        assertThat(FriendStore.of("cid").asks()).isEmpty();
    }

    @Test
    void onlyTheFilesOfTheNameAreDeleted() throws Exception {
        String ann = NameFiles.hex("Ann"), small = NameFiles.hex("ann");
        // a name of another spelling with files of its own may be another player's, see NameFiles.bringHome
        for (String f : List.of(ann + ".json", ann + ".json.damaged", small + ".json.moved", small + ".json", NameFiles.hex("Anna") + ".json", "index.json")) {
            Files.writeString(tmp.resolve(f), "[]");
        }
        NameFiles.delete("Ann", tmp, tmp.resolve("missing"));
        try (var left = Files.list(tmp)) {
            assertThat(left.map(f -> f.getFileName().toString())).containsExactlyInAnyOrder(small + ".json", NameFiles.hex("Anna") + ".json", "index.json");
        }
    }
}
