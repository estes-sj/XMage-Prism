package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class FinishedStoreTest {

    private static final long DAY = 24L * 60 * 60 * 1000;

    @TempDir
    Path tmp;

    @BeforeEach
    void useTemporaryFolder() {
        FinishedStore.dir = tmp;
        FinishedStore.cache = null;
    }

    private static Dto.FinishedMatch match(String id, long ended) {
        return new Dto.FinishedMatch(id, "t" + id, "table " + id, "Two Player Duel", "Freeform", "ann, bob", "ann won",
                ended - 60_000, ended, List.of("g" + id), true, false, false);
    }

    @Test
    void keepsMatchesOverARestart() throws Exception {
        long now = System.currentTimeMillis();
        Files.writeString(tmp.resolve("g1.game"), "x");
        FinishedStore.merge(List.of(match("1", now - 1000), match("2", now - 2000)));

        FinishedStore.cache = null; // a restart: the room knows nothing yet
        List<Dto.FinishedMatch> after = FinishedStore.merge(List.of());
        assertThat(after).extracting(Dto.FinishedMatch::id).containsExactly("1", "2");
        // match 2 has no replay file (pruned), so it is listed without a replay
        assertThat(after).extracting(Dto.FinishedMatch::replayAvailable).containsExactly(true, false);
    }

    @Test
    void dropsMatchesOlderThanAWeekAndKeepsTheNewest100() {
        long now = System.currentTimeMillis();
        FinishedStore.merge(List.of(match("old", now - 8 * DAY)));
        List<Dto.FinishedMatch> many = new ArrayList<>();
        for (int i = 0; i < 120; i++) {
            many.add(match("m" + i, now - i * 1000L));
        }
        List<Dto.FinishedMatch> all = FinishedStore.merge(many);
        assertThat(all).hasSize(FinishedStore.MAX);
        assertThat(all.get(0).id()).isEqualTo("m0");
        assertThat(all).extracting(Dto.FinishedMatch::id).doesNotContain("old", "m100");
    }
}
