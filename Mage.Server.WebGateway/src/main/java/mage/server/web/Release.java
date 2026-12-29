package mage.server.web;

import org.apache.log4j.Logger;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;

/** The version of the page this server gives out, news for some hours after it first ran here. */
final class Release {

    private static final Logger logger = Logger.getLogger(Release.class);
    static final Duration NEWS = Duration.ofHours(8);

    private static String version = "";
    private static Instant since = Instant.MIN;

    private Release() {
    }

    /** At the start of the server: `page` holds the version, `kept` the last one that ran here and since when. */
    static synchronized void started(Path page, Path kept, Instant now) {
        version = "";
        try {
            if (!Files.isRegularFile(page)) return;
            String running = Files.readString(page).strip();
            String[] last = Files.isRegularFile(kept) ? Files.readString(kept).strip().split(" ") : new String[0];
            if (last.length == 2 && last[0].equals(running)) {
                since = Instant.parse(last[1]);
            } else {
                since = now;
                Files.createDirectories(kept.getParent());
                Files.writeString(kept, running + " " + now);
            }
            version = running;
        } catch (IOException | java.time.DateTimeException e) {
            logger.warn("the version of the page is not announced", e);
        }
    }

    /** The version to announce, empty when it is no news anymore. */
    static synchronized String news(Instant now) {
        return !version.isEmpty() && now.isBefore(since.plus(NEWS)) ? version : "";
    }
}
