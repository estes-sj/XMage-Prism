package mage.server.web;

import mage.cards.repository.DatabaseUtils;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.assertj.core.api.Assertions.assertThat;

class DatabasePathTest {

    /** Only db/ is a volume: a database anywhere else is lost with the container, and every account with it. */
    @Test
    void theDatabasesAreInTheDbFolderAndOutliveAnInterruptedReader(@TempDir Path dir) throws Exception {
        String url = DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_USERS, false);
        assertThat(url).contains(":./db/");
        url = url.replace("./db/", dir + "/db/") + ";CACHE_SIZE=64";
        try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement()) {
            s.execute("create table t as select x id, space(400) || x text from system_range(1, 20000)");
        }
        assertThat(Files.exists(dir.resolve("db/authorized_user.h2.mv.db"))).isTrue();
        try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement()) {
            Thread reader = new Thread(() -> {
                Thread.currentThread().interrupt();
                try (Statement mine = c.createStatement()) {
                    mine.executeQuery("select max(text) from t");
                } catch (java.sql.SQLException e) {
                    // the interrupted one may fail, the others may not
                }
            });
            reader.start();
            reader.join();
            try (ResultSet r = s.executeQuery("select count(*) from t where length(text) > 0")) {
                r.next();
                assertThat(r.getInt(1)).isEqualTo(20000);
            }
        }
    }
}
