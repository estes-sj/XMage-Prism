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

    static final int MAX_DECKS = 50;
    private static final int MAX_NAME = 60;
    private static final int MAX_TEXT = 50_000;
    static Path DIR = Paths.get("saved", "decks"); // tests point it elsewhere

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
        return Json.load(f, new TypeReference<List<Dto.SavedDeck>>() {
        }, new ArrayList<>());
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

    /** Adds the decks saved under another spelling of the name, see NameFiles; a deck name used by both gets a number. */
    static synchronized void bringHome(String user, String other) throws IOException {
        List<Dto.SavedDeck> decks = list(user);
        for (Dto.SavedDeck d : list(other)) {
            String name = d.name();
            boolean same = false;
            for (int n = 2; ; n++) {
                String wanted = name;
                Dto.SavedDeck there = decks.stream().filter(x -> x.name().equals(wanted)).findFirst().orElse(null);
                if (there == null) {
                    break;
                }
                if (there.text().equals(d.text())) {
                    same = true;
                    break;
                }
                name = d.name() + " (" + n + ")";
            }
            if (!same) {
                decks.add(new Dto.SavedDeck(name, d.text(), d.cards(), d.updated()));
            }
        }
        write(user, decks);
        // kept, but under a name nothing reads
        Files.move(file(other), DIR.resolve(NameFiles.hex(other) + ".json.moved"), StandardCopyOption.REPLACE_EXISTING);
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
