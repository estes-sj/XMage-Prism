package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/**
 * Replays players starred. The engine deletes its own files after a week (Main.deleteSavedGames, at startup), so a
 * starred game's file is copied to saved/kept and put back when someone opens it.
 */
final class KeptReplays {

    static final int MAX_PER_PLAYER = 10;
    /** a long game's file is about 10 MB */
    static final int MAX_ALL = 100;
    private static Map<String, Set<String>> cache;
    private static Path cachedFor;

    private KeptReplays() {
    }

    private static Path dir() {
        return FinishedStore.dir.resolve("kept");
    }

    /** match id to the names that keep it */
    private static Map<String, Set<String>> load() throws IOException {
        if (cache == null || !dir().equals(cachedFor)) {
            Path f = dir().resolve("kept.json");
            cache = Files.exists(f) ? Json.MAPPER.readValue(f.toFile(), new TypeReference<LinkedHashMap<String, Set<String>>>() {
            }) : new LinkedHashMap<>();
            cachedFor = dir();
        }
        return cache;
    }

    static synchronized boolean has(String matchId) {
        try {
            return load().containsKey(matchId);
        } catch (IOException e) {
            return false;
        }
    }

    static synchronized List<String> of(String user) throws IOException {
        List<String> out = new ArrayList<>();
        load().forEach((id, names) -> {
            if (names.contains(user)) {
                out.add(id);
            }
        });
        return out;
    }

    static synchronized void keep(String user, String matchId, List<String> games, boolean on) throws IOException {
        Map<String, Set<String>> kept = load();
        Set<String> names = kept.getOrDefault(matchId, new TreeSet<>());
        if (on) {
            if (of(user).size() >= MAX_PER_PLAYER) {
                throw new IllegalArgumentException("You keep " + MAX_PER_PLAYER + " replays already. Take a star off one first.");
            }
            if (names.isEmpty() && kept.size() >= MAX_ALL) {
                throw new IllegalArgumentException("The server has no room for more kept replays right now.");
            }
            Files.createDirectories(dir());
            for (String g : games) {
                Path from = FinishedStore.dir.resolve(g + ".game");
                if (Files.isRegularFile(from)) {
                    Files.copy(from, dir().resolve(g + ".game"), StandardCopyOption.REPLACE_EXISTING);
                }
            }
            names.add(user);
            kept.put(matchId, names);
        } else if (names.remove(user) && names.isEmpty()) {
            kept.remove(matchId);
            for (String g : games) {
                Files.deleteIfExists(dir().resolve(g + ".game"));
            }
        }
        Path tmp = dir().resolve("kept.json.tmp");
        Files.createDirectories(dir());
        Json.MAPPER.writeValue(tmp.toFile(), kept);
        Files.move(tmp, dir().resolve("kept.json"), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    /** Whether this game's file is there to play, putting a kept one back where the engine reads it. */
    static synchronized boolean ready(String gameId) throws IOException {
        Path live = FinishedStore.dir.resolve(gameId + ".game");
        Path copy = dir().resolve(gameId + ".game");
        if (!Files.isRegularFile(live) && Files.isRegularFile(copy)) {
            Files.copy(copy, live);
        }
        return Files.isRegularFile(live);
    }

    static boolean hasFile(String gameId) {
        return Files.isRegularFile(dir().resolve(gameId + ".game"));
    }
}
