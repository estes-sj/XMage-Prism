package mage.server.web;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.google.protobuf.InvalidProtocolBufferException;
import com.j256.ormlite.dao.Dao;
import com.j256.ormlite.dao.DaoManager;
import com.j256.ormlite.jdbc.JdbcConnectionSource;
import com.j256.ormlite.stmt.DeleteBuilder;
import com.j256.ormlite.stmt.SelectArg;
import com.j256.ormlite.table.TableUtils;
import mage.cards.repository.DatabaseUtils;
import mage.db.EntityManager;
import mage.db.model.Feedback;
import mage.game.result.ResultProtos;
import mage.server.AuthorizedUser;
import mage.server.AuthorizedUserRepository;
import mage.server.record.UserStatsRepository;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Everything this server keeps for a registered name, to hand to its player or to delete with the account. A new store of
 * player data belongs in both, and in the privacy page (webclient/src/screens/Legal.tsx).
 */
final class AccountData {

    /** SQLite leaves deleted rows readable in the file otherwise */
    private static final String WIPE = "PRAGMA secure_delete = ON";

    private AccountData() {
    }

    /** The name of every account. */
    static List<String> names() throws SQLException {
        return names(DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_USERS, false));
    }

    static List<String> names(String usersDb) throws SQLException {
        JdbcConnectionSource db = new JdbcConnectionSource(usersDb);
        try {
            Dao<AuthorizedUser, Object> dao = DaoManager.createDao(db, AuthorizedUser.class);
            return dao.queryRaw(dao.queryBuilder().selectColumns("name").prepareStatementString()).getResults().stream().map(row -> row[0]).toList();
        } finally {
            db.closeQuietly();
        }
    }

    /** What the player may take along. Hashes of the password, the recovery code and the saved sign-ins say nothing and stay out. */
    static ObjectNode all(String user) throws IOException {
        ObjectNode out = Json.MAPPER.createObjectNode();
        out.put("name", user);
        out.set("decks", Json.MAPPER.valueToTree(DeckStore.list(user)));
        out.set("presets", Json.MAPPER.valueToTree(PresetStore.list(user)));
        out.set("settings", AccountSettings.read(user));
        out.set("friends", Json.MAPPER.valueToTree(FriendStore.of(user)));
        out.set("inbox", Json.MAPPER.valueToTree(InboxStore.of(user)));
        out.set("games", Json.MAPPER.valueToTree(RecordStore.list(user)));
        out.set("visits", Metrics.seenOf(user));
        out.set("commanders", Json.MAPPER.valueToTree(CommanderStore.of(user)));
        out.set("starredReplays", Json.MAPPER.valueToTree(KeptReplays.of(user)));
        // the pictures themselves are at /token-art/<id>
        out.set("tokenArt", Json.MAPPER.valueToTree(TokenArtStore.list(user)));
        out.set("feedback", Json.MAPPER.valueToTree(EntityManager.instance.getAllFeedbacks().stream()
                .filter(f -> user.equalsIgnoreCase(f.getUsername())).toList()));
        return out;
    }

    /**
     * Deletes it all. The account itself goes last: when something before it fails, the player still has the name and can
     * try again. Returns the names whose friend lists changed.
     */
    static List<String> delete(String user) throws IOException, SQLException {
        for (String match : KeptReplays.of(user)) {
            List<String> games = FinishedStore.merge(List.of()).stream().filter(m -> m.id().equals(match)).findFirst()
                    .map(Dto.FinishedMatch::games).orElse(List.of());
            KeptReplays.keep(user, match, games, false);
        }
        for (Dto.TokenArt art : TokenArtStore.list(user)) {
            TokenArtStore.delete(user, art.id());
        }
        // the statistics read the results they have not counted yet first, or the next read would bring the name back
        UserStatsRepository.instance.updateUserStats();
        deleteResults(DatabaseUtils.prepareSqliteConnection(DatabaseUtils.DB_NAME_RECORDS),
                DatabaseUtils.prepareSqliteConnection(DatabaseUtils.DB_NAME_STATS), user);
        deleteFeedback(DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_FEEDBACK, false), user);
        List<String> friends = FriendStore.forget(user);
        NameFiles.delete(user, FriendStore.dir, InboxStore.dir, DeckStore.DIR, PresetStore.DIR, RecordStore.dir, CommanderStore.dir, AccountSettings.dir, SignIns.dir);
        synchronized (AuthorizedUserRepository.getInstance()) {
            AuthorizedUserRepository.getInstance().remove(user);
            // the engine only logs a failed delete
            if (AuthorizedUserRepository.getInstance().getByName(user) != null) {
                throw new IOException("the account of " + user + " is still in the database");
            }
            // a code without an account means a lost account, see refuseLost
            // the last visit goes under this lock too, see Metrics.seenAccount
            NameFiles.delete(user, RecoveryStore.dir, Metrics.seenDir);
        }
        return friends;
    }

    /** The engine keeps the result of every match, and a line of statistics per name, for good. */
    static void deleteResults(String recordsDb, String statsDb, String user) throws SQLException {
        try (Connection db = DriverManager.getConnection(recordsDb); Statement read = db.createStatement()) {
            read.execute(WIPE);
            List<Long> theirs = new ArrayList<>();
            try (ResultSet rows = read.executeQuery("SELECT rowid, proto FROM table_history")) {
                while (rows.next()) {
                    if (played(rows.getBytes(2), user)) {
                        theirs.add(rows.getLong(1));
                    }
                }
            }
            try (PreparedStatement delete = db.prepareStatement("DELETE FROM table_history WHERE rowid = ?")) {
                for (long row : theirs) {
                    delete.setLong(1, row);
                    delete.executeUpdate();
                }
            }
        }
        try (Connection db = DriverManager.getConnection(statsDb); Statement wipe = db.createStatement()) {
            wipe.execute(WIPE);
            try (PreparedStatement delete = db.prepareStatement("DELETE FROM user_stats WHERE userName = ?")) {
                delete.setString(1, user);
                delete.executeUpdate();
            }
        }
    }

    private static boolean played(byte[] proto, String user) {
        try {
            ResultProtos.TableProto table = ResultProtos.TableProto.parseFrom(proto);
            return user.equals(table.getControllerName())
                    || table.getMatch().getPlayersList().stream().anyMatch(p -> user.equals(p.getName()))
                    || table.getTourney().getPlayersList().stream().anyMatch(p -> user.equals(p.getName()));
        } catch (InvalidProtocolBufferException e) {
            return false;
        }
    }

    static void deleteFeedback(String feedbackDb, String user) throws SQLException {
        JdbcConnectionSource db = new JdbcConnectionSource(feedbackDb);
        try {
            // the engine makes the table with the first message, and many servers never get one
            TableUtils.createTableIfNotExists(db, Feedback.class);
            Dao<Feedback, Object> dao = DaoManager.createDao(db, Feedback.class);
            DeleteBuilder<Feedback, Object> delete = dao.deleteBuilder();
            delete.where().eq("username", new SelectArg(user));
            delete.delete();
        } finally {
            db.closeQuietly();
        }
    }
}
