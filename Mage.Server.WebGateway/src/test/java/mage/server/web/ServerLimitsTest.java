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
    }

    @Test
    void onlyPlayingComputersCount() {
        assertThat(ServerLimits.computers(Stream.of(PlayerType.HUMAN, PlayerType.COMPUTER_MAD,
                PlayerType.COMPUTER_MONTE_CARLO, PlayerType.COMPUTER_DRAFT_BOT, null))).isEqualTo(2);
    }
}
