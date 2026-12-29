package mage.server.web;

import mage.db.model.Feedback;
import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;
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
