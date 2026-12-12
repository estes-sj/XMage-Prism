package mage.server.web;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TokenArtStoreTest {

    /** the PNG signature is all the store checks */
    private static final String PNG = Base64.getEncoder().encodeToString(new byte[]{(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 0, 0});

    @TempDir
    Path tmp;

    @BeforeEach
    void useTemporaryFolder() {
        TokenArtStore.dir = tmp;
    }

    @Test
    void putListDelete() throws Exception {
        int id = TokenArtStore.put("ann", "Goblin", PNG).get(0).id();
        assertThat(TokenArtStore.list("ann")).extracting(a -> a.name()).containsExactly("Goblin");
        assertThat(TokenArtStore.list("bob")).isEmpty();
        assertThat(Files.isRegularFile(TokenArtStore.file(TokenArtStore.art(id)))).isTrue();

        assertThat(TokenArtStore.delete("bob", id)).isEmpty();
        assertThat(TokenArtStore.art(id)).isNotNull();
        assertThat(TokenArtStore.delete("ann", id)).isEmpty();
        assertThat(TokenArtStore.art(id)).isNull();
        assertThat(tmp.resolve(id + ".png")).doesNotExist();
    }

    @Test
    void nameList() {
        assertThat(TokenArtStore.listed("Ann", " bob, ann ")).isTrue();
        assertThat(TokenArtStore.listed("an", "ann")).isFalse();
        assertThat(TokenArtStore.listed("ann", null)).isFalse();
        assertThat(TokenArtStore.listed("", ",")).isFalse();
    }

    @Test
    void idsAreNotReused() throws Exception {
        int first = TokenArtStore.put("ann", "Goblin", PNG).get(0).id();
        TokenArtStore.delete("ann", first);
        assertThat(TokenArtStore.put("ann", "Goblin", PNG).get(0).id()).isGreaterThan(first);
    }

    @Test
    void capPerName() throws Exception {
        for (int i = 0; i < TokenArtStore.MAX_PER_USER; i++) {
            TokenArtStore.put("ann", "Goblin", PNG);
        }
        assertThatThrownBy(() -> TokenArtStore.put("ann", "Goblin", PNG)).hasMessageContaining("Delete one first");
        assertThat(TokenArtStore.put("bob", "Goblin", PNG)).hasSize(1);
    }

    @Test
    void refusesWhatIsNotAPicture() {
        String text = Base64.getEncoder().encodeToString("<svg onload=alert(1)>".getBytes());
        assertThatThrownBy(() -> TokenArtStore.put("ann", "Goblin", text)).hasMessageContaining("Only PNG");
        assertThatThrownBy(() -> TokenArtStore.put("ann", "Goblin", "%%%")).hasMessageContaining("could not be read");
        assertThatThrownBy(() -> TokenArtStore.put("ann", " ", PNG)).hasMessageContaining("token name");
    }
}
