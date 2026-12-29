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

class DiskWriterTest {

    @Test
    void aDatabaseWhoseWriterDiedIsWrittenAgainWhileItIsOpen(@TempDir Path dir) throws Exception {
        String url = DatabaseUtils.prepareH2Connection("writer_test.h2", false).replace("./db/", dir + "/");
        try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement()) {
            s.execute("SET WRITE_DELAY 0"); // ends the thread, as the race does
            Thread.sleep(200);
            assertThat(DiskWriter.runs("writer_test.h2")).isFalse();
            DiskWriter.ensure(url, "writer_test.h2");
            assertThat(DiskWriter.runs("writer_test.h2")).isTrue();
            s.execute("create table t as select 7 x");
            Thread.sleep(2500);
            // what a crash would leave behind
            Files.copy(dir.resolve("writer_test.h2.mv.db"), dir.resolve("copy.h2.mv.db"));
        }
        try (Connection c = DriverManager.getConnection(url.replace("writer_test", "copy")); Statement s = c.createStatement();
             ResultSet r = s.executeQuery("select x from t")) {
            r.next();
            assertThat(r.getInt(1)).isEqualTo(7);
        }
    }
}
