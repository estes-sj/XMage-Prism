package mage.server.web;

import org.apache.log4j.Logger;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Makes sure an open H2 database is being written to disk. H2 1.4.197 starts its writer thread before it notes the thread
 * down, and a thread that looks before that ends at once. Everything then stays in memory until a clean stop, so a crash
 * loses every name registered since the start.
 */
final class DiskWriter {

    private static final Logger logger = Logger.getLogger(DiskWriter.class);

    private DiskWriter() {
    }

    /** Call it while the database is open elsewhere: the thread ends with the last connection. */
    static void ensure(String url, String dbName) {
        try (Connection db = DriverManager.getConnection(url); Statement set = db.createStatement()) {
            for (int i = 0; i < 20; i++) {
                Thread.sleep(100); // a thread that came too early is gone by now
                if (runs(dbName)) {
                    return;
                }
                logger.warn("Nothing writes " + dbName + " to disk, starting H2's writer again");
                set.execute("SET WRITE_DELAY " + (500 + i % 2)); // only a changed value starts a new thread
            }
            logger.error("Nothing writes " + dbName + " to disk: a crash loses what is new since this start");
        } catch (SQLException e) {
            logger.error("Could not check that " + dbName + " is written to disk", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    static boolean runs(String dbName) {
        return Thread.getAllStackTraces().keySet().stream().map(Thread::getName)
                .anyMatch(name -> name.startsWith("MVStore background writer") && name.contains(dbName));
    }
}
