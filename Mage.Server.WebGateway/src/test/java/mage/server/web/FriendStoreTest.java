package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FriendStoreTest {

    @TempDir
    Path tmp;

    @Test
    void bothMustAgreeAndEitherCanEndIt() throws Exception {
        FriendStore.dir = tmp;
        FriendStore.ask("ann", "bob");
        FriendStore.ask("ann", "bob");
        assertThat(FriendStore.of("ann").friends()).isEmpty();
        assertThat(FriendStore.of("bob").asks()).containsExactly("ann");
        FriendStore.answer("bob", "ann", true);
        assertThat(FriendStore.of("ann").friends()).containsExactly("bob");
        assertThat(FriendStore.of("bob").friends()).containsExactly("ann");
        assertThat(FriendStore.of("bob").asks()).isEmpty();
        assertThatThrownBy(() -> FriendStore.answer("bob", "cid", true)).isInstanceOf(IllegalArgumentException.class);
        FriendStore.end("bob", "ann");
        assertThat(FriendStore.of("ann").friends()).isEmpty();
        assertThat(FriendStore.of("bob").friends()).isEmpty();
    }

    @Test
    void askingBackIsAYesAndANoLeavesNothing() throws Exception {
        FriendStore.dir = tmp;
        FriendStore.ask("cid", "dee");
        FriendStore.ask("dee", "cid");
        assertThat(FriendStore.of("cid").friends()).containsExactly("dee");
        FriendStore.ask("eve", "dee");
        FriendStore.answer("dee", "eve", false);
        assertThat(FriendStore.of("dee").asks()).isEmpty();
        assertThat(FriendStore.of("eve").friends()).isEmpty();
        assertThatThrownBy(() -> FriendStore.ask("eve", "eve")).isInstanceOf(IllegalArgumentException.class);
    }
}
