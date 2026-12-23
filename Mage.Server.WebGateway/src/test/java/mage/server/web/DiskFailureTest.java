package mage.server.web;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.file.FileSystemException;

import static org.assertj.core.api.Assertions.assertThat;

class DiskFailureTest {

    @Test
    void onlyDiskTroubleIsReplacedByThePlainSentence() {
        assertThat(WebSession.diskFailure(new FileSystemException("saved/presets/41.json.tmp", null, "Read-only file system"))).isTrue();
        assertThat(WebSession.diskFailure(new java.io.FileNotFoundException("saved/decks/41.json.tmp (Read-only file system)"))).isTrue();
        assertThat(WebSession.diskFailure(new IOException("No space left on device"))).isTrue();
        assertThat(WebSession.diskFailure(new IOException("That site did not answer."))).isFalse();
        assertThat(WebSession.diskFailure(new IllegalStateException("No space left"))).isFalse();
    }
}
