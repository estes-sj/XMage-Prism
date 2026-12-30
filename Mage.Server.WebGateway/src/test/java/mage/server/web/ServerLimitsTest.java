package mage.server.web;

import mage.players.PlayerType;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

class ServerLimitsTest {

    @Test
    void theComputerLimitFollowsTheHeapUnlessSet() {
        assertThat(ServerLimits.maxAi(null, 4L << 30)).isEqualTo(28);
        assertThat(ServerLimits.maxAi("", 8L << 30)).isEqualTo(56);
        assertThat(ServerLimits.maxAi(" 12 ", 4L << 30)).isEqualTo(12);
        assertThat(ServerLimits.maxAi(null, 0)).as("no MAX_AI_PLAYERS_HELPED adds nothing").isZero();
    }

    @Test
    void theFileChangesTheLimitOfARunningServer(@TempDir Path dir) throws IOException {
        Path file = dir.resolve("bot-limit.txt");
        ServerLimits.Limits env = new ServerLimits.Limits(28, 40);
        assertThat(ServerLimits.limits(file, env, 60)).as("no file").isEqualTo(env);
        String[] texts = {"30 48\n", "20", "0", "50 30", "900 9999", "", "lots", "-5", "30 48 60"};
        ServerLimits.Limits[] want = {new ServerLimits.Limits(30, 48), new ServerLimits.Limits(20, 20), new ServerLimits.Limits(0, 0),
                new ServerLimits.Limits(50, 50), new ServerLimits.Limits(60, 60), env, env, env, env};
        for (int i = 0; i < texts.length; i++) {
            Files.writeString(file, texts[i]);
            assertThat(ServerLimits.limits(file, env, 60)).as(texts[i]).isEqualTo(want[i]);
        }
        Files.delete(file);
        assertThat(ServerLimits.limits(file, env, 60)).as("file gone again").isEqualTo(env);
    }

    @Test
    void aTenthOfTheGameThreadsStaysFree() {
        assertThat(ServerLimits.maxGames(44)).isEqualTo(40);
        assertThat(ServerLimits.maxGames(10)).isEqualTo(9);
        assertThat(ServerLimits.maxGames(1)).isEqualTo(1);
    }

    @Test
    void onlyPlayingComputersCount() {
        assertThat(ServerLimits.computers(Stream.of(PlayerType.HUMAN, PlayerType.COMPUTER_MAD,
                PlayerType.COMPUTER_MONTE_CARLO, PlayerType.COMPUTER_DRAFT_BOT, null))).isEqualTo(2);
    }

    @Test
    void anAlertGoesOutOncePerLimitEveryFifteenMinutes() {
        long t = 1_000_000_000L;
        assertThat(ServerLimits.due("test-a", t)).isTrue();
        assertThat(ServerLimits.due("test-a", t + 60_000)).isFalse();
        assertThat(ServerLimits.due("test-b", t + 60_000)).isTrue();
        assertThat(ServerLimits.due("test-a", t + ServerLimits.ALERT_EVERY_MS)).isTrue();
    }
}
