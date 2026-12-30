package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ServerAlertsTest {

    @Test
    void eachAlertIsSentOnceAlsoAfterARestart(@TempDir Path dir) throws IOException {
        Path file = dir.resolve("saved").resolve("alerts-sent.txt");
        assertThat(ServerAlerts.fresh(List.of("Welcome", "", "!"), file)).isEmpty();
        assertThat(ServerAlerts.fresh(List.of("!Restart at 4", "Welcome"), file)).containsExactly("Restart at 4");
        // the file is all a restarted server knows
        assertThat(ServerAlerts.fresh(List.of("!Restart at 4", "Welcome"), file)).isEmpty();
        assertThat(ServerAlerts.fresh(List.of("!Restart at 5", "!Restart at 4"), file)).containsExactly("Restart at 5");
        for (int i = 0; i < 30; i++) ServerAlerts.fresh(List.of("!n" + i), file);
        assertThat(java.nio.file.Files.readAllLines(file)).hasSize(20).endsWith("n29");
    }
}
