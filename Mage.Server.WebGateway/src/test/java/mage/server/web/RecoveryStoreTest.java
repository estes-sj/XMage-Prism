package mage.server.web;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RecoveryStoreTest {

    private final Path before = RecoveryStore.dir;

    @AfterEach
    void putBack() {
        RecoveryStore.dir = before;
    }

    @Test
    void aNameWithACodeButNoAccountIsKeptForItsOwner(@TempDir Path dir) throws Exception {
        RecoveryStore.dir = dir;
        String code = RecoveryStore.issue("LostTest");
        assertThatThrownBy(() -> RecoveryStore.refuseLost("LostTest")).hasMessageContaining("recovery code");
        RecoveryStore.refuseLost("Newcomer");
        assertThat(RecoveryStore.check("LostTest", code, "192.0.2.1")).isTrue();
        assertThat(RecoveryStore.check("LostTest", "AAAA", "192.0.2.1")).isFalse();
    }

    @Test
    void aDamagedCodeFileSaysSo(@TempDir Path dir) throws Exception {
        RecoveryStore.dir = dir;
        String code = RecoveryStore.issue("DamagedTest");
        try (var files = Files.list(dir)) {
            Files.writeString(files.findFirst().orElseThrow(), "AAA");
        }
        assertThatThrownBy(() -> RecoveryStore.check("DamagedTest", code, "192.0.2.1")).hasMessageContaining("cannot read");
    }
}
