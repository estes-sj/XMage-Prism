package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import mage.db.model.Feedback;
import mage.server.web.dto.Dto;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.FileTime;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.stream.Stream;

/**
 * Answers to a player's feedback from the people who run the server, one JSON file per registered name under saved/inbox.
 * Only the player sees them. A guest's belongs to the browser, not to the name, which the next one could take: the page keeps a
 * random key, and the file is called after its hash, the number to answer to. It goes 30 days after the last feedback or answer.
 */
final class InboxStore {

    private static final Logger logger = Logger.getLogger(InboxStore.class);

    static final int MAX_MESSAGES = 50;
    static final int MAX_TEXT = 2000;
    /** how many of the newest feedback messages can be answered */
    private static final int MAX_LIST = 100;
    static final Duration GUEST_DAYS = Duration.ofDays(30);
    static Path dir = Paths.get("saved", "inbox"); // tests point it elsewhere

    private InboxStore() {
    }

    /** Newest last. */
    static List<Dto.InboxMessage> of(String user) throws IOException {
        return load(file(user));
    }

    private static synchronized List<Dto.InboxMessage> load(Path f) throws IOException {
        return Json.load(f, new TypeReference<List<Dto.InboxMessage>>() {
        }, new ArrayList<>());
    }

    static synchronized void add(String user, String feedback, String about, String text) throws IOException {
        List<Dto.InboxMessage> list = new ArrayList<>(of(user));
        list.add(new Dto.InboxMessage(feedback, about, text, System.currentTimeMillis(), false));
        write(file(user), newestOf(list));
    }

    static synchronized void read(String user) throws IOException {
        read(file(user));
    }

    private static void read(Path f) throws IOException {
        List<Dto.InboxMessage> list = load(f);
        if (list.stream().allMatch(Dto.InboxMessage::read)) return;
        write(f, list.stream().map(m -> new Dto.InboxMessage(m.feedback(), m.about(), m.text(), m.at(), true)).toList());
    }

    /** The file of the browser with this key, null when it is not one the page makes. */
    private static Path guestFile(String key) {
        if (!key.matches("[0-9a-f]{32}")) return null;
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8));
            return dir.resolve("guest-" + HexFormat.of().formatHex(hash, 0, 8) + ".json");
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /** A guest sent feedback: opens the browser's inbox, or keeps it for longer, and returns its number, "" without a key. */
    static synchronized String openGuest(String key) throws IOException {
        Path f = guestFile(key);
        if (f == null) return "";
        write(f, load(f));
        return f.getFileName().toString().replace(".json", "");
    }

    static synchronized List<Dto.InboxMessage> ofGuest(String key, boolean read) throws IOException {
        Path f = guestFile(key);
        if (f == null || !Files.exists(f)) return new ArrayList<>();
        if (read) {
            FileTime since = Files.getLastModifiedTime(f);
            read(f);
            Files.setLastModifiedTime(f, since); // reading does not keep it for longer
        }
        return load(f);
    }

    /** The browser signed in with an account: what waited for the guest moves there. The number stays good for a later answer. */
    static synchronized void moveGuest(String key, String user) throws IOException {
        List<Dto.InboxMessage> theirs = ofGuest(key, false);
        if (theirs.isEmpty()) return;
        List<Dto.InboxMessage> all = new ArrayList<>(of(user));
        all.addAll(theirs);
        all.sort(Comparator.comparingLong(Dto.InboxMessage::at));
        write(file(user), newestOf(all));
        write(guestFile(key), List.of());
    }

    static synchronized void pruneGuests() {
        if (!Files.isDirectory(dir)) return;
        FileTime oldest = FileTime.from(Instant.now().minus(GUEST_DAYS));
        try (Stream<Path> files = Files.list(dir)) {
            for (Path f : files.filter(f -> f.getFileName().toString().startsWith("guest-")).toList()) {
                if (Files.getLastModifiedTime(f).compareTo(oldest) < 0) Files.deleteIfExists(f);
            }
        } catch (IOException e) {
            logger.warn("could not delete old inboxes of guests", e);
        }
    }

    private static List<Dto.InboxMessage> newestOf(List<Dto.InboxMessage> list) {
        return list.subList(Math.max(0, list.size() - MAX_MESSAGES), list.size());
    }

    /** The engine's list has no ids: the time and the name are one, as nobody sends twice in a second. */
    static String idOf(Feedback f) {
        return f.getCreatedDate().getTime() + " " + f.getUsername();
    }

    static List<Feedback> newest(List<Feedback> all) {
        return all.stream().filter(f -> f.getCreatedDate() != null && f.getUsername() != null)
                .sorted(Comparator.comparing(Feedback::getCreatedDate).reversed()).limit(MAX_LIST).toList();
    }

    private static Path file(String user) {
        return dir.resolve(NameFiles.hex(user) + ".json");
    }

    private static void write(Path f, List<Dto.InboxMessage> list) throws IOException {
        Files.createDirectories(dir);
        DeckStore.requireRoom(dir, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), list);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
