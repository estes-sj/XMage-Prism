package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** A damaged file must neither stop the server nor be replaced by an empty one. */
class DamagedStoreTest {

    @TempDir
    Path tmp;

    @Test
    void aPlayersDamagedFileIsRefusedAndKept() throws Exception {
        FriendStore.dir = tmp;
        FriendStore.ask("ann", "bob");
        FriendStore.answer("bob", "ann", true);
        Path file = Files.list(tmp).filter(p -> p.toString().endsWith(".json")).findFirst().orElseThrow();
        for (String bad : new String[]{"", "null", "{\"friends\":[\"bo", "[]"}) {
            Files.writeString(file, bad);
            assertThatThrownBy(() -> {
                FriendStore.ask("ann", "cid");
                FriendStore.ask("bob", "cid");
                FriendStore.of("ann");
                FriendStore.of("bob");
            }).as(bad).isInstanceOf(IllegalArgumentException.class).hasMessageContaining("Nothing was changed");
            assertThat(Files.readString(file)).isEqualTo(bad);
        }
    }

    @Test
    void aSharedDamagedFileIsPutAside() throws Exception {
        FinishedStore.dir = tmp;
        FinishedStore.cache = null;
        Files.writeString(tmp.resolve("finished.json"), "[{\"id\":");
        Files.createDirectories(tmp.resolve("kept"));
        Files.writeString(tmp.resolve("kept/kept.json"), "{\"m1\":[\"an");
        assertThat(FinishedStore.merge(List.of())).isEmpty();
        assertThat(KeptReplays.of("ann")).isEmpty();
        assertThat(tmp.resolve("finished.json.damaged")).hasContent("[{\"id\":");
        assertThat(tmp.resolve("kept/kept.json.damaged")).hasContent("{\"m1\":[\"an");
    }

    @Test
    void onlyFriendsAreToldThatAFriendshipEnded() throws Exception {
        FriendStore.dir = tmp;
        assertThat(FriendStore.end("ann", "bob")).isFalse();
        FriendStore.ask("ann", "bob");
        FriendStore.answer("bob", "ann", true);
        assertThat(FriendStore.end("ann", "bob")).isTrue();
    }

    @Test
    void oneIpv6NetworkCountsAsOneAddress() {
        assertThat(WebSession.network("2001:db8:1:2:aaaa::1")).isEqualTo(WebSession.network("2001:db8:1:2:bbbb:1:2:3"));
        assertThat(WebSession.network("2001:db8:1:3::1")).isNotEqualTo(WebSession.network("2001:db8:1:2::1"));
        assertThat(WebSession.network("203.0.113.9")).isEqualTo("203.0.113.9");
        assertThat(WebSession.network("::ffff:203.0.113.9")).isEqualTo("::ffff:203.0.113.9");
        assertThat(WebSession.network("not:an:address")).isEqualTo("not:an:address");
        assertThat(WebSession.network("")).isEmpty();
    }
}
