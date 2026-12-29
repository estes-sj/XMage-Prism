package mage.server.web;

import mage.db.model.Feedback;
import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class InboxStoreTest {

    @TempDir
    Path tmp;

    @Test
    void anAnswerReachesOnlyItsPlayerAndIsNewUntilRead() throws Exception {
        InboxStore.dir = tmp;
        InboxStore.add("ann", "1 ann", "My hand", "Fixed in 0.10.0");
        assertThat(InboxStore.of("bob")).isEmpty();
        assertThat(InboxStore.of("ann")).extracting(Dto.InboxMessage::text, Dto.InboxMessage::read).containsExactly(org.assertj.core.groups.Tuple.tuple("Fixed in 0.10.0", false));
        InboxStore.read("ann");
        InboxStore.add("ann", "1 ann", "My hand", "Does it work now?");
        assertThat(InboxStore.of("ann")).extracting(Dto.InboxMessage::read).containsExactly(true, false);
        NameFiles.delete("ann", InboxStore.dir);
        assertThat(InboxStore.of("ann")).isEmpty();
    }

    @Test
    void aGuestsInboxBelongsToTheBrowserAndGoesAfterAMonth() throws Exception {
        InboxStore.dir = tmp;
        String key = "0123456789abcdef0123456789abcdef", other = "f".repeat(32);
        assertThat(InboxStore.openGuest("../ann")).isEmpty();
        assertThat(InboxStore.ofGuest(key, true)).isEmpty();
        String number = InboxStore.openGuest(key);
        assertThat(number).matches("guest-[0-9a-f]{16}");
        // as tools/answer.mjs writes it
        Path f = tmp.resolve(number + ".json");
        Files.writeString(f, "[{\"feedback\":\"\",\"about\":\"My hand\",\"text\":\"Fixed\",\"at\":5,\"read\":false}]");
        assertThat(InboxStore.ofGuest(other, false)).isEmpty();
        FileTime old = FileTime.from(Instant.now().minus(Duration.ofDays(29)));
        Files.setLastModifiedTime(f, old);
        assertThat(InboxStore.ofGuest(key, true)).extracting(Dto.InboxMessage::read).containsExactly(true);
        assertThat(Files.getLastModifiedTime(f).toInstant()).isBefore(Instant.now().minus(Duration.ofDays(28)));
        InboxStore.pruneGuests();
        assertThat(InboxStore.ofGuest(key, false)).hasSize(1);
        Files.setLastModifiedTime(f, FileTime.from(Instant.now().minus(Duration.ofDays(31))));
        InboxStore.add("ann", "1 ann", "t", "stays");
        InboxStore.pruneGuests();
        assertThat(InboxStore.ofGuest(key, false)).isEmpty();
        assertThat(InboxStore.of("ann")).hasSize(1);
    }

    @Test
    void whatWaitedForAGuestMovesToTheNewAccount() throws Exception {
        InboxStore.dir = tmp;
        String key = "0123456789abcdef0123456789abcdef";
        Path f = tmp.resolve(InboxStore.openGuest(key) + ".json");
        Files.writeString(f, "[{\"feedback\":\"\",\"about\":\"My hand\",\"text\":\"Fixed\",\"at\":5,\"read\":false}]");
        InboxStore.add("ann", "1 ann", "t", "later");
        InboxStore.moveGuest(key, "ann");
        InboxStore.moveGuest(key, "ann");
        assertThat(InboxStore.of("ann")).extracting(Dto.InboxMessage::text).containsExactly("Fixed", "later");
        assertThat(f).exists();
        assertThat(InboxStore.ofGuest(key, false)).isEmpty();
    }

    @Test
    void theOldestMessagesMakeRoom() throws Exception {
        InboxStore.dir = tmp;
        for (int i = 0; i < InboxStore.MAX_MESSAGES + 3; i++) InboxStore.add("ann", "1 ann", "t", "" + i);
        List<Dto.InboxMessage> kept = InboxStore.of("ann");
        assertThat(kept).hasSize(InboxStore.MAX_MESSAGES);
        assertThat(kept.get(0).text()).isEqualTo("3");
    }

    @Test
    void theNewestFeedbackComesFirst() {
        Feedback old = new Feedback("ann", "t", "Bug", "m", "", "", new Date(1000), "new");
        Feedback late = new Feedback("bob", "t", "Bug", "m", "", "", new Date(5000), "new");
        assertThat(InboxStore.newest(List.of(old, late))).containsExactly(late, old);
        assertThat(InboxStore.idOf(old)).isEqualTo("1000 ann");
    }
}
