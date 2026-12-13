package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The finished matches, kept in saved/finished.json so the Replays page still lists them after a restart. The room
 * only knows its last 25 since the start; the engine keeps their replay files for a week (Main.deleteSavedGames).
 */
final class FinishedStore {

    private static final org.apache.log4j.Logger LOGGER = org.apache.log4j.Logger.getLogger(FinishedStore.class);
    static final int MAX = 100;
    private static final long WEEK = 7L * 24 * 60 * 60 * 1000;
    static Path dir = Paths.get("saved"); // tests point it elsewhere
    static List<Dto.FinishedMatch> cache; // null reads the file again, as after a restart

    private FinishedStore() {
    }

    /** Adds the room's matches to the kept ones and answers all of them, newest first. */
    static synchronized List<Dto.FinishedMatch> merge(List<Dto.FinishedMatch> live) {
        List<Dto.FinishedMatch> before = load();
        Map<String, Dto.FinishedMatch> byId = new LinkedHashMap<>();
        long weekAgo = System.currentTimeMillis() - WEEK;
        for (Dto.FinishedMatch m : before) {
            if (m.ended() > weekAgo) {
                byId.put(m.id(), m);
            }
        }
        for (Dto.FinishedMatch m : live) {
            byId.put(m.id(), m); // the room's view is newer (a replay becomes available as the game is saved)
        }
        List<Dto.FinishedMatch> all = new ArrayList<>(byId.values());
        all.sort(Comparator.comparingLong(Dto.FinishedMatch::ended).reversed());
        if (all.size() > MAX) {
            all = new ArrayList<>(all.subList(0, MAX));
        }
        if (!all.equals(before)) {
            cache = all;
            try {
                Files.createDirectories(dir);
                Path part = dir.resolve("finished.json.part");
                Json.MAPPER.writeValue(part.toFile(), all);
                Files.move(part, dir.resolve("finished.json"), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            } catch (IOException e) {
                LOGGER.warn("could not keep the finished matches", e);
            }
        }
        List<Dto.FinishedMatch> shown = new ArrayList<>();
        for (Dto.FinishedMatch m : all) {
            shown.add(m.replayAvailable() && !hasReplay(m) ? withoutReplay(m) : m);
        }
        return shown;
    }

    private static List<Dto.FinishedMatch> load() {
        if (cache == null) {
            cache = new ArrayList<>();
            Path file = dir.resolve("finished.json");
            if (Files.exists(file)) {
                try {
                    cache = Json.MAPPER.readValue(file.toFile(), new TypeReference<List<Dto.FinishedMatch>>() {
                    });
                } catch (IOException e) {
                    LOGGER.warn("could not read the finished matches, starting a new list", e);
                }
            }
        }
        return cache;
    }

    /** the engine prunes replay files on its own, so a kept match may have lost its file */
    private static boolean hasReplay(Dto.FinishedMatch m) {
        for (String g : m.games()) {
            if (Files.isRegularFile(dir.resolve(g + ".game"))) {
                return true;
            }
        }
        return false;
    }

    private static Dto.FinishedMatch withoutReplay(Dto.FinishedMatch m) {
        return new Dto.FinishedMatch(m.id(), m.tableId(), m.name(), m.gameType(), m.deckType(), m.players(), m.result(),
                m.started(), m.ended(), m.games(), false, m.tournament(), m.rated());
    }
}
