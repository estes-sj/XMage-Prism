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

    /** what the room's list leaves out about a running game, noted every second while it runs, see GameSnapshots.watchAll */
    record Facts(int turns, Map<String, String> commanders) {
    }

    private static final Map<String, Facts> FACTS = new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Facts> eldest) {
            return size() > 500;
        }
    };

    static synchronized void note(String gameId, Facts facts) {
        FACTS.put(gameId, facts);
    }

    private static Dto.FinishedMatch withFacts(Dto.FinishedMatch m, Dto.FinishedMatch before) {
        Facts facts = m.games().isEmpty() ? null : FACTS.get(m.games().get(m.games().size() - 1));
        int turns = facts != null ? facts.turns() : before != null ? before.turns() : 0;
        Map<String, String> commanders = facts != null ? facts.commanders() : before != null && before.commanders() != null ? before.commanders() : Map.of();
        return new Dto.FinishedMatch(m.id(), m.tableId(), m.name(), m.gameType(), m.deckType(), m.players(), m.result(),
                m.started(), m.ended(), m.games(), m.replayAvailable(), m.tournament(), m.rated(), turns, commanders);
    }

    /** Adds the room's matches to the kept ones and answers all of them, newest first. */
    static synchronized List<Dto.FinishedMatch> merge(List<Dto.FinishedMatch> live) {
        List<Dto.FinishedMatch> before = load();
        Map<String, Dto.FinishedMatch> byId = new LinkedHashMap<>();
        long weekAgo = System.currentTimeMillis() - WEEK;
        for (Dto.FinishedMatch m : before) {
            if (m.ended() > weekAgo || KeptReplays.has(m.id())) {
                byId.put(m.id(), m);
            }
        }
        for (Dto.FinishedMatch m : live) {
            byId.put(m.id(), withFacts(m, byId.get(m.id()))); // the room's view is newer (a replay becomes available as the game is saved)
        }
        List<Dto.FinishedMatch> all = new ArrayList<>(byId.values());
        all.sort(Comparator.comparingLong(Dto.FinishedMatch::ended).reversed());
        if (all.size() > MAX) {
            List<Dto.FinishedMatch> older = all.subList(MAX, all.size()).stream().filter(m -> KeptReplays.has(m.id())).toList();
            all = new ArrayList<>(all.subList(0, MAX));
            all.addAll(older);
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
            if (Files.isRegularFile(dir.resolve(g + ".game")) || KeptReplays.hasFile(g)) {
                return true;
            }
        }
        return false;
    }

    private static Dto.FinishedMatch withoutReplay(Dto.FinishedMatch m) {
        return new Dto.FinishedMatch(m.id(), m.tableId(), m.name(), m.gameType(), m.deckType(), m.players(), m.result(),
                m.started(), m.ended(), m.games(), false, m.tournament(), m.rated(), m.turns(), m.commanders());
    }
}
