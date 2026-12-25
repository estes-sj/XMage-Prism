package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;

/**
 * The page settings of a registered player, one JSON file per name under saved/settings, so they are the same in every
 * browser. The values are the page's own: the server only stores them, and the page checks what it reads.
 */
final class AccountSettings {

    /** what every browser shares, the skips and stops, and the layout on a touch screen and with a mouse */
    private static final List<String> PARTS = List.of("ui", "engine", "touch", "mouse");
    private static final int MAX_DATA = 100_000;
    static Path dir = Paths.get("saved", "settings"); // tests point it elsewhere

    private AccountSettings() {
    }

    private static Path file(String user) {
        return dir.resolve(NameFiles.hex(user) + ".json");
    }

    /** What is saved, or null when nothing was yet. */
    static synchronized ObjectNode read(String user) throws IOException {
        return Json.load(file(user), new TypeReference<ObjectNode>() {
        }, null);
    }

    /** Saves the values sent and keeps the others, so two open browsers do not undo each other's changes. */
    static synchronized void put(String user, JsonNode changes) throws IOException {
        ObjectNode saved = read(user);
        if (saved == null) {
            saved = Json.MAPPER.createObjectNode();
        }
        for (Map.Entry<String, JsonNode> part : (Iterable<Map.Entry<String, JsonNode>>) changes::fields) {
            if (!PARTS.contains(part.getKey()) || !part.getValue().isObject()) {
                throw new IllegalArgumentException("Those are not settings.");
            }
            saved.withObject("/" + part.getKey()).setAll((ObjectNode) part.getValue());
        }
        if (saved.isEmpty()) {
            throw new IllegalArgumentException("Those are not settings.");
        }
        byte[] data = Json.MAPPER.writeValueAsBytes(saved);
        if (data.length > MAX_DATA) {
            throw new IllegalArgumentException("Your settings are too large to save.");
        }
        Files.createDirectories(dir);
        Path f = file(user);
        DeckStore.requireRoom(dir, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Files.write(tmp, data);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
