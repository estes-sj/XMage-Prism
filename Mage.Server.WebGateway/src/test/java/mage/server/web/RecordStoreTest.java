package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RecordStoreTest {

    @TempDir
    Path tmp;

    private static Dto.PlayedGame game(String id, String result) {
        return new Dto.PlayedGame(id, 0, result, "Commander", "Krenko", "R", List.of(new Dto.Opponent("bob", true)), 7, 12, "");
    }

    @Test
    void countsAGameOnceAndRefusesNonsense() throws Exception {
        RecordStore.dir = tmp;
        RecordStore.add("ann", game("g1", "won"));
        assertThat(RecordStore.add("ann", game("g1", "lost"))).hasSize(1);
        assertThat(RecordStore.add("ann", game("g2", "lost"))).extracting(Dto.PlayedGame::result).containsExactly("won", "lost");
        assertThat(RecordStore.list("bob")).isEmpty();
        assertThatThrownBy(() -> RecordStore.add("ann", game("g3", "cheated"))).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void clientErrorsKeepOnlyTheKnownFields() throws Exception {
        ClientErrors.dir = tmp;
        Metrics.dir = tmp;
        ClientErrors.add("{\"message\":\"boom\",\"name\":\"ann\"}", "1.2.3.4");
        String line = Files.readString(tmp.resolve("client-errors.log"));
        assertThat(line).contains("boom").doesNotContain("ann").doesNotContain("1.2.3.4");
        assertThatThrownBy(() -> ClientErrors.add("x".repeat(ClientErrors.MAX_BODY + 1), "1.2.3.4")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void anInviteNamesTheTableSafely() {
        assertThat(InvitePage.escape("<b>\"x\"</b>")).isEqualTo("&lt;b&gt;&quot;x&quot;&lt;/b&gt;");
    }
}
