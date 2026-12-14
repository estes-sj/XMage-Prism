package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class StoreRoomTest {

    @Test
    void aFullFolderTakesNoNewAccountButKeepsTheOldOnes(@TempDir Path dir) throws Exception {
        Path old = Files.write(dir.resolve("old.json"), new byte[100]);
        DeckStore.requireRoom(dir, dir.resolve("new.json"), 200);
        Files.write(dir.resolve("other.json"), new byte[100]);
        assertThatThrownBy(() -> DeckStore.requireRoom(dir, dir.resolve("new.json"), 200)).hasMessageContaining("no room");
        DeckStore.requireRoom(dir, old, 200);
    }
}
