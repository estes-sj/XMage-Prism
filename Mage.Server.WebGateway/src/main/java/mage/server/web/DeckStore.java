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
 * The decks a registered player keeps on the server, one JSON file per name under saved/decks. Only registered names
 * get here, anyone may join under an unregistered name so it would not keep a deck its own.
 */
final class DeckStore {

    static final int MAX_DECKS = 10;
    private static final int MAX_NAME = 60;
    private static final int MAX_TEXT = 50_000;
    private static final Path DIR = Paths.get("saved", "decks");

    private DeckStore() {
    }

    /** the account name is case sensitive in the engine's table, and hex keeps any name a safe file name */
    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return DIR.resolve(hex + ".json");
    }

    static synchronized List<Dto.SavedDeck> list(String user) throws IOException {
        Path f = file(user);
        if (!Files.exists(f)) {
            return new ArrayList<>();
        }
        return Json.MAPPER.readValue(f.toFile(), new TypeReference<List<Dto.SavedDeck>>() {
        });
    }

    /** Saves under the name, replacing a deck of that name. With {@code oldName} set, that deck is renamed. */
    static synchronized List<Dto.SavedDeck> put(String user, String name, String oldName, String text, int cards) throws IOException {
        String n = name == null ? "" : name.trim();
        if (n.isEmpty() || n.length() > MAX_NAME) {
            throw new IllegalArgumentException("A deck name is 1 to " + MAX_NAME + " characters.");
        }
        if (text == null || text.trim().isEmpty() || text.length() > MAX_TEXT) {
            throw new IllegalArgumentException("The deck is empty or too long to save.");
        }
        List<Dto.SavedDeck> decks = list(user);
        decks.removeIf(d -> d.name().equals(n) || d.name().equals(oldName));
        if (decks.size() >= MAX_DECKS) {
            throw new IllegalArgumentException("You have " + MAX_DECKS + " saved decks. Delete one first.");
        }
        decks.add(new Dto.SavedDeck(n, text, Math.max(0, cards), System.currentTimeMillis()));
        write(user, decks);
        return decks;
    }

    static synchronized List<Dto.SavedDeck> delete(String user, String name) throws IOException {
        List<Dto.SavedDeck> decks = list(user);
        if (decks.removeIf(d -> d.name().equals(name))) {
            write(user, decks);
        }
        return decks;
    }

    /** all accounts together; a new account is refused past it, so scripted registrations cannot fill the disk */
    static final long MAX_TOTAL_BYTES = 1L << 30;

    /** Throws when `f` would be a new file in a folder already holding `max` bytes. */
    static void requireRoom(Path dir, Path f, long max) throws IOException {
        if (Files.exists(f)) {
            return;
        }
        long total = 0;
        try (java.util.stream.Stream<Path> files = Files.list(dir)) {
            for (Path p : (Iterable<Path>) files::iterator) {
                total += Files.size(p);
            }
        }
        if (total >= max) {
            throw new IllegalArgumentException("The server has no room for new saved items right now.");
        }
    }

    private static void write(String user, List<Dto.SavedDeck> decks) throws IOException {
        Files.createDirectories(DIR);
        Path f = file(user);
        requireRoom(DIR, f, MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), decks);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
