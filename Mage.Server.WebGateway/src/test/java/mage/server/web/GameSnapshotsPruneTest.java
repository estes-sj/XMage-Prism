package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

class GameSnapshotsPruneTest {

    @Test
    void keepsTheNewestTurnsByNumberNotByName(@TempDir Path dir) throws Exception {
        for (int turn = 1; turn <= 999; turn += 30) {
            Files.write(dir.resolve(String.format("turn-%03d.snap", turn)), new byte[1]);
        }
        Files.write(dir.resolve("turn-1000.snap"), new byte[1]);
        GameSnapshots.keepNewest(dir);
        try (var files = Files.list(dir)) {
            assertThat(files.map(f -> f.getFileName().toString())).hasSize(GameSnapshots.MAX_TURNS)
                    .contains("turn-1000.snap", "turn-991.snap").doesNotContain("turn-001.snap", "turn-091.snap");
        }
    }
}
