package mage.server.web;

import com.fasterxml.jackson.databind.node.ObjectNode;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * How the last tables were made and who sat there, so the same people can play again: the first to ask makes the table
 * anew, the others join it. In memory: after a restart there is nothing to play again.
 */
final class Rematches {

    static final int MAX = 300;

    static final class Made {
        /** what its maker sent to createTable, without their deck */
        final ObjectNode options;
        final Set<String> people = ConcurrentHashMap.newKeySet();
        /** the table made for the rematch, once someone asked */
        volatile UUID next;
        /** the commander its maker plays, for the table's picture */
        volatile String commander;

        Made(ObjectNode options) {
            this.options = options;
        }
    }

    private static final Map<UUID, Made> TABLES = new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<UUID, Made> eldest) {
            return size() > MAX;
        }
    };

    private Rematches() {
    }

    static synchronized void made(UUID table, ObjectNode options, String by) {
        options.remove("deckText");
        Made made = new Made(options);
        made.people.add(by);
        TABLES.put(table, made);
    }

    static synchronized void renamed(UUID table, String name) {
        Made made = TABLES.get(table);
        if (made != null) {
            made.options.put("name", name);
        }
    }

    static synchronized void playing(UUID table, String commander) {
        Made made = TABLES.get(table);
        if (made != null) {
            made.commander = commander;
        }
    }

    static synchronized String commander(UUID table) {
        Made made = TABLES.get(table);
        return made == null ? null : made.commander;
    }

    static synchronized void joined(UUID table, String name) {
        Made made = TABLES.get(table);
        if (made != null) {
            made.people.add(name);
        }
    }

    /** Left before the game: they did not play, so a rematch (and the password it carries) is not theirs. */
    static synchronized void left(UUID table, String name) {
        Made made = TABLES.get(table);
        if (made != null) {
            made.people.remove(name);
        }
    }

    /** The table this player sat at, or a refusal. */
    static synchronized Made of(UUID table, String name) {
        Made made = TABLES.get(table);
        if (made == null || !made.people.contains(name)) {
            throw new IllegalArgumentException("That table cannot be made again. Set up a new one on Play.");
        }
        return made;
    }
}
