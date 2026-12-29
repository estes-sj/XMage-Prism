package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import mage.db.model.Feedback;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Answers to a player's feedback from the people who run the server, one JSON file per registered name under saved/inbox.
 * Only the player sees them. A guest has none: the next one to take the name could read them.
 */
final class InboxStore {

    static final int MAX_MESSAGES = 50;
    static final int MAX_TEXT = 2000;
    /** how many of the newest feedback messages can be answered */
    private static final int MAX_LIST = 100;
    static Path dir = Paths.get("saved", "inbox"); // tests point it elsewhere

    private InboxStore() {
    }

    /** Newest last. */
    static synchronized List<Dto.InboxMessage> of(String user) throws IOException {
        return Json.load(file(user), new TypeReference<List<Dto.InboxMessage>>() {
        }, new ArrayList<>());
    }

    static synchronized void add(String user, String feedback, String about, String text) throws IOException {
        List<Dto.InboxMessage> list = new ArrayList<>(of(user));
        list.add(new Dto.InboxMessage(feedback, about, text, System.currentTimeMillis(), false));
        write(user, list.subList(Math.max(0, list.size() - MAX_MESSAGES), list.size()));
    }

    static synchronized void read(String user) throws IOException {
        List<Dto.InboxMessage> list = of(user);
        if (list.stream().allMatch(Dto.InboxMessage::read)) return;
        write(user, list.stream().map(m -> new Dto.InboxMessage(m.feedback(), m.about(), m.text(), m.at(), true)).toList());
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

    private static void write(String user, List<Dto.InboxMessage> list) throws IOException {
        Files.createDirectories(dir);
        Path f = file(user);
        DeckStore.requireRoom(dir, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), list);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
