package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The place a table is played in, chosen by its creator and the same for everyone there: "random" (each page picks the
 * same one from the game's id), "own" (what each player chose), or the page's name for a room. Kept by this gateway only.
 */
final class TableArenas {

    static final String RANDOM = "random";

    // shortcut: an entry outlives its table until the gateway restarts (a few bytes each), sweep it if tables ever number in the millions
    private static final Map<UUID, String> CHOSEN = new ConcurrentHashMap<>();

    private TableArenas() {
    }

    /** The choice in a createTable payload. The pages know the rooms: here it only has to look like a name of one. */
    static String read(JsonNode payload) {
        String arena = payload.path("arena").asText(RANDOM);
        return arena.matches("[a-z]{2,20}") ? arena : RANDOM;
    }

    static void set(UUID table, String arena) {
        if (!RANDOM.equals(arena)) CHOSEN.put(table, arena);
    }

    static String of(UUID table) {
        return table == null ? RANDOM : CHOSEN.getOrDefault(table, RANDOM);
    }
}
