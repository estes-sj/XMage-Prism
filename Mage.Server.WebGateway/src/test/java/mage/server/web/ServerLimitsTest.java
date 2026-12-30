package mage.server.web;

import mage.players.PlayerType;
import org.junit.jupiter.api.Test;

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
