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
                ended - 60_000, ended, List.of("g" + id), true, false, false, 0, java.util.Map.of());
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

    @Test
    void aStarredReplayOutlivesTheWeekAndTheEnginesOwnFile() throws Exception {
        long now = System.currentTimeMillis();
        Files.writeString(tmp.resolve("gold.game"), "x");
        FinishedStore.merge(List.of(match("old", now - 6 * DAY)));
        KeptReplays.keep("ann", "old", List.of("gold"), true);
        assertThat(KeptReplays.of("ann")).containsExactly("old");
        assertThat(KeptReplays.of("bob")).isEmpty();

        Files.delete(tmp.resolve("gold.game")); // the engine's weekly clean
        FinishedStore.cache = new ArrayList<>(List.of(match("old", now - 9 * DAY)));
        List<Dto.FinishedMatch> after = FinishedStore.merge(List.of());
        assertThat(after).extracting(Dto.FinishedMatch::replayAvailable).containsExactly(true);
        assertThat(KeptReplays.ready("gold")).isTrue();
        assertThat(tmp.resolve("gold.game")).exists();

        KeptReplays.keep("ann", "old", List.of("gold"), false);
        assertThat(KeptReplays.has("old")).isFalse();
    }

    @Test
    void replaysPastAWeekOrTheNewestHundredGo() throws Exception {
        long now = System.currentTimeMillis();
        for (int i = 0; i < 103; i++) {
            Files.writeString(tmp.resolve("g" + i + ".game"), "x");
            assertThat(tmp.resolve("g" + i + ".game").toFile().setLastModified(now - i * 60_000L)).isTrue();
        }
        assertThat(tmp.resolve("g5.game").toFile().setLastModified(now - 8 * DAY)).isTrue();
        Files.writeString(tmp.resolve("finished.json"), "[]");
        FinishedStore.pruneReplays();
        assertThat(tmp.resolve("g0.game")).exists();
        assertThat(tmp.resolve("g100.game")).exists();
        assertThat(tmp.resolve("g101.game")).doesNotExist();
        assertThat(tmp.resolve("g5.game")).doesNotExist();
        assertThat(tmp.resolve("finished.json")).exists();
    }

    @Test
    void notesTurnsAndCommandersOfTheLastGame() {
        FinishedStore.note("g7", new FinishedStore.Facts(9, java.util.Map.of("ann", "Krenko, Mob Boss")));
        Dto.FinishedMatch m = FinishedStore.merge(List.of(match("7", System.currentTimeMillis()))).get(0);
        assertThat(m.turns()).isEqualTo(9);
        assertThat(m.commanders()).containsEntry("ann", "Krenko, Mob Boss");
    }
}
