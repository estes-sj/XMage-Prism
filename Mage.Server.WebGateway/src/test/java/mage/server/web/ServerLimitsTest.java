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
        Path file = dir.resolve("server.properties");
        ServerLimits.Limits env = new ServerLimits.Limits(28, 40);
        assertThat(ServerLimits.limits(file, env, 60)).as("no file").isEqualTo(env);
        check(file, env, "# a note\nMAX_AI_PLAYERS=30\nMAX_AI_PLAYERS_HELPED = 48 \n", 30, 48);
        check(file, env, "MAX_AI_PLAYERS=20", 20, 40);
        check(file, env, "MAX_AI_PLAYERS_HELPED=50\r\n", 28, 50);
        check(file, env, "MAX_AI_PLAYERS=0\nMAX_AI_PLAYERS_HELPED=0", 0, 0);
        check(file, env, "MAX_AI_PLAYERS=50\nMAX_AI_PLAYERS_HELPED=30", 50, 50);
        check(file, env, "MAX_AI_PLAYERS=900\nMAX_AI_PLAYERS_HELPED=9999", 60, 60);
        check(file, env, "MAX_AI_PLAYERS=lots\nMAX_AI_PLAYERS_HELPED=45", 28, 45);
        check(file, env, "MAX_AI_PLAYERS=-5\nMAX_AI_PLAYERS_HELPED=", 28, 40);
        check(file, env, "MAX_AI_PLAYERS=\\u00zz", 28, 40);
        check(file, env, "", 28, 40);
        // no MAX_AI_PLAYERS_HELPED anywhere: a helper adds nothing to the file's number
        check(file, new ServerLimits.Limits(28, 0), "MAX_AI_PLAYERS=10", 10, 10);
        Files.delete(file);
        assertThat(ServerLimits.limits(file, env, 60)).as("file gone again").isEqualTo(env);
    }

    private static void check(Path file, ServerLimits.Limits env, String text, int alone, int helped) throws IOException {
        Files.writeString(file, text);
        assertThat(ServerLimits.limits(file, env, 60)).as(text).isEqualTo(new ServerLimits.Limits(alone, helped));
    }

    @Test
    void aTenthOfTheGameThreadsStaysFree() {
        assertThat(ServerLimits.maxGames(44)).isEqualTo(40);
        assertThat(ServerLimits.maxGames(10)).isEqualTo(9);
        assertThat(ServerLimits.maxGames(1)).isEqualTo(1);
    }

    @Test
    void aPlayerWhoIsAwayGivesWayAlsoOneOverTheLimitButNotBecauseTheHelperWent() {
        assertThat(ServerLimits.mayMakeRoom(40, 40, 40)).as("full").isTrue();
        assertThat(ServerLimits.mayMakeRoom(41, 40, 40)).as("two tables started at once").isTrue();
        assertThat(ServerLimits.mayMakeRoom(49, 48, 48)).as("the same with a helper").isTrue();
        assertThat(ServerLimits.mayMakeRoom(45, 40, 48)).as("the helper just went").isFalse();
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
