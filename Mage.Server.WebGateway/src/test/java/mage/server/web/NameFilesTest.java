package mage.server.web;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class NameFilesTest {

    private final Path decks = DeckStore.DIR;
    private final Path codes = RecoveryStore.dir;

    @AfterEach
    void putBack() {
        DeckStore.DIR = decks;
        RecoveryStore.dir = codes;
    }

    private static String names(String user) throws Exception {
        return DeckStore.list(user).stream().map(d -> d.name() + "=" + d.text()).sorted().collect(Collectors.joining(", "));
    }

    @Test
    void whatAnotherSpellingSavedComesHomeOnce(@TempDir Path dir) throws Exception {
        DeckStore.DIR = dir.resolve("decks");
        Path records = Files.createDirectories(dir.resolve("records"));
        DeckStore.put("Sam", "Burn", null, "one", 60);
        DeckStore.put("Sam", "Elves", null, "elves", 60);
        DeckStore.put("sam", "Burn", null, "two", 60);
        DeckStore.put("sam", "Elves", null, "elves", 60);
        DeckStore.put("Sammy", "Other", null, "other", 60);
        Files.writeString(records.resolve(NameFiles.hex("sAm") + ".json"), "[]");
        for (int i = 0; i < 2; i++) {
            NameFiles.bringHome("Sam", dir.resolve("recovery"), DeckStore.DIR, records);
        }
        assertThat(names("Sam")).isEqualTo("Burn (2)=two, Burn=one, Elves=elves");
        assertThat(names("Sammy")).isEqualTo("Other=other");
        assertThat(records.resolve(NameFiles.hex("Sam") + ".json")).exists();
    }

    @Test
    void aSpellingWithItsOwnCodeIsSomeoneElse(@TempDir Path dir) throws Exception {
        DeckStore.DIR = dir.resolve("decks");
        RecoveryStore.dir = dir.resolve("recovery");
        RecoveryStore.issue("Sam");
        DeckStore.put("Sam", "Secret", null, "one", 60);
        NameFiles.bringHome("sam", RecoveryStore.dir, DeckStore.DIR);
        assertThat(names("sam")).isEmpty();
        assertThat(names("Sam")).isEqualTo("Secret=one");
    }

    @Test
    void aLostNameIsKeptInEveryCase(@TempDir Path dir) throws Exception {
        RecoveryStore.dir = dir;
        RecoveryStore.issue("Sam");
        assertThatThrownBy(() -> RecoveryStore.refuseLost("sAM")).hasMessageContaining("recovery code");
        assertThat(RecoveryStore.owner("SAM")).isEqualTo("Sam");
        RecoveryStore.refuseLost("Sammy");
    }
}
