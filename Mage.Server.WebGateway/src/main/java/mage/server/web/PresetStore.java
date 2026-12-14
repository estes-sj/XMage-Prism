package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

/**
 * The game setups against the computer a registered player keeps on the server, one JSON file per name under
 * saved/presets. The setup itself is the page's own JSON, kept as text: the server only stores it.
 */
final class PresetStore {

    static final int MAX_PRESETS = 20;
    private static final int MAX_NAME = 40;
    private static final int MAX_DATA = 200_000;
    private static final Path DIR = Paths.get("saved", "presets");

    private PresetStore() {
    }

    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return DIR.resolve(hex + ".json");
    }

    static synchronized List<Dto.Preset> list(String user) throws IOException {
        Path f = file(user);
        if (!Files.exists(f)) {
            return new ArrayList<>();
        }
        return Json.MAPPER.readValue(f.toFile(), new TypeReference<List<Dto.Preset>>() {
        });
    }

    /** Saves under the name, replacing a preset of that name. */
    static synchronized List<Dto.Preset> put(String user, String name, String data) throws IOException {
        String n = name == null ? "" : name.trim();
        if (n.isEmpty() || n.length() > MAX_NAME) {
            throw new IllegalArgumentException("A preset name is 1 to " + MAX_NAME + " characters.");
        }
        if (data == null || data.isEmpty() || data.length() > MAX_DATA) {
            throw new IllegalArgumentException("The preset is empty or too large to save.");
        }
        List<Dto.Preset> presets = list(user);
        presets.removeIf(p -> p.name().equals(n));
        if (presets.size() >= MAX_PRESETS) {
            throw new IllegalArgumentException("You have " + MAX_PRESETS + " saved presets. Delete one first.");
        }
        presets.add(new Dto.Preset(n, data, System.currentTimeMillis()));
        write(user, presets);
        return presets;
    }

    static synchronized List<Dto.Preset> delete(String user, String name) throws IOException {
        List<Dto.Preset> presets = list(user);
        if (presets.removeIf(p -> p.name().equals(name))) {
            write(user, presets);
        }
        return presets;
    }

    private static void write(String user, List<Dto.Preset> presets) throws IOException {
        Files.createDirectories(DIR);
        Path f = file(user);
        DeckStore.requireRoom(DIR, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), presets);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
