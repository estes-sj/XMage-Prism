package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The place a table is played in, chosen by its creator and the same for everyone there: "random" (each page picks the
 * same one from the game's id) or the page's name for a room. During a game a player may ask for another one: it changes
 * for everyone, once all the others agree. Kept by this gateway only.
 */
final class TableArenas {

    static final String RANDOM = "random";

    /** The rooms in the order of ROOMS in the page's looks.ts, and the flat backgrounds; tableArena.test.ts compares them. */
    private static final String[] ROOMS = ("manor foundry grove icehall lavahall skytemple library sunken graveyard desert "
            + "blackspire winterhold hoard tavern sanctum galleon shrine colosseum stardeck skyline").split(" ");
    private static final String[] FLATS = "felt duel coffee carbon abstract nebula galaxy island pixel".split(" ");

    // shortcut: an entry outlives its table until the gateway restarts (a few bytes each), sweep it if tables ever number in the millions
    private static final Map<UUID, String> CHOSEN = new ConcurrentHashMap<>();

    private TableArenas() {
    }

    /** The choice in a createTable payload. The pages know the rooms: here it only has to look like a name of one. */
    static String read(JsonNode payload) {
        String arena = payload.path("arena").asText(RANDOM);
        // "own", a room for each player, is no longer offered
        return arena.matches("[a-z]{2,20}") && !"own".equals(arena) ? arena : RANDOM;
    }

    static void set(UUID table, String arena) {
        if (!RANDOM.equals(arena)) CHOSEN.put(table, arena);
    }

    static String of(UUID table) {
        return table == null ? RANDOM : CHOSEN.getOrDefault(table, RANDOM);
    }

    /** What a page shows behind the table, for the counts: a room by its name, "flat - nebula" for a flat background, null for a word not known. */
    static String shown(String arena) {
        return List.of(ROOMS).contains(arena) ? arena : List.of(FLATS).contains(arena) ? "flat - " + arena : null;
    }

    /** The room a game starts in, for the counts: the chosen one, or "random - tavern" with the one the pages pick (tableRoom in tableArena.ts). */
    static String startsIn(UUID table, UUID game) {
        String arena = of(table);
        return RANDOM.equals(arena) ? RANDOM + " - " + ROOMS[Integer.remainderUnsigned(game.toString().hashCode(), ROOMS.length)] : arena;
    }

    /** One player's wish for another room, and who has said yes to it. */
    static final class Ask {
        final String arena;
        final String from;
        private final Set<String> yes = new HashSet<>();

        private Ask(String arena, String from) {
            this.arena = arena;
            this.from = from;
        }
    }

    /** how long who was refused waits before asking the same table again */
    static final long AGAIN_MS = 60_000;
    private static final Map<UUID, Ask> ASKS = new HashMap<>();
    private static final Map<UUID, Map<String, Long>> REFUSED = new HashMap<>();

    /** Asks the others of a game for a room; a newer wish takes the place of an open one. */
    static synchronized Ask ask(UUID game, String from, String arena, long now) {
        if (RANDOM.equals(arena)) throw new IllegalArgumentException("Pick a room.");
        Long refused = REFUSED.getOrDefault(game, Map.of()).get(from);
        if (refused != null && now - refused < AGAIN_MS) throw new IllegalArgumentException("Somebody wanted to stay in this room. Ask again in a minute.");
        Ask ask = new Ask(arena, from);
        ASKS.put(game, ask);
        return ask;
    }

    /** One answer: the wish once it is settled, else null. `others`: who has to agree, all players but the one who asked. */
    static synchronized Ask answer(UUID game, String name, String arena, boolean yes, Set<String> others, long now) {
        Ask ask = ASKS.get(game);
        // a late answer to an older wish says nothing about this one
        if (ask == null || ask.from.equals(name) || !ask.arena.equals(arena)) return null;
        if (!yes) {
            REFUSED.computeIfAbsent(game, k -> new HashMap<>()).put(ask.from, now);
        } else {
            ask.yes.add(name);
            if (!ask.yes.containsAll(others)) return null;
        }
        return ASKS.remove(game);
    }

    /** Who wants another room in this game, else null. */
    static synchronized String asker(UUID game) {
        Ask ask = ASKS.get(game);
        return ask == null ? null : ask.from;
    }

    /** Nobody is in this game any more, or it moved. */
    static synchronized void over(UUID game) {
        ASKS.remove(game);
        REFUSED.remove(game);
    }
}
