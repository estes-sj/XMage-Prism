package mage.server.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class ReleaseTest {

    private static final Instant NOON = Instant.parse("2026-12-29T12:00:00Z");

    @TempDir
    Path tmp;

    @Test
    void aNewVersionIsNewsForEightHoursAlsoAfterARestart() throws Exception {
        Path page = tmp.resolve("version.txt");
        Path kept = tmp.resolve("saved/release.txt");
        Release.started(page, kept, NOON);
        assertThat(Release.news(NOON)).isEmpty(); // no page

        Files.writeString(page, "0.10.0\n");
        Release.started(page, kept, NOON);
        assertThat(Release.news(NOON)).isEqualTo("0.10.0");
        Instant restart = NOON.plus(Duration.ofHours(7));
        Release.started(page, kept, restart);
        assertThat(Release.news(restart)).isEqualTo("0.10.0");
        assertThat(Release.news(NOON.plus(Release.NEWS))).isEmpty();

        Files.writeString(page, "0.10.1");
        Release.started(page, kept, NOON.plus(Duration.ofDays(3)));
        assertThat(Release.news(NOON.plus(Duration.ofDays(3)))).isEqualTo("0.10.1");

        Files.writeString(kept, "0.10.1 yesterday");
        Release.started(page, kept, NOON);
        assertThat(Release.news(NOON)).isEmpty();
    }
}
