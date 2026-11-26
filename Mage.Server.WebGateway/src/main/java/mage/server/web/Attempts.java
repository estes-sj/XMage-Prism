package mage.server.web;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/** Wrong guesses per name, so a password or a recovery code cannot be tried again and again. Kept in memory, a restart forgives them. */
final class Attempts {

    static final Attempts PASSWORDS = new Attempts("Too many wrong passwords for this name. Try again in a few minutes.");
    static final Attempts CODES = new Attempts("Too many wrong codes. Try again in a few minutes.");
    static final int MAX_WRONG = 5;
    static final long WINDOW_MS = 15 * 60_000L;
    private static final int SWEEP_AT = 10_000;
    /** past this many names the oldest is forgotten, so a flood of names costs at most a few megabytes */
    static final int MAX_NAMES = 100_000;
    private static final long SWEEP_EVERY_MS = 60_000L;

    private final String message;
    // insertion order, so the eldest entry is the name that started guessing longest ago
    private final Map<String, ArrayDeque<Long>> misses = new LinkedHashMap<String, ArrayDeque<Long>>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, ArrayDeque<Long>> eldest) {
            return size() > MAX_NAMES;
        }
    };
    private long lastSweep;

    private Attempts(String message) {
        this.message = message;
    }

    /** Throws when the name has had too many wrong guesses in the last 15 minutes, whatever it tries next. */
    synchronized void guard(String name) {
        if (recent(name) >= MAX_WRONG) {
            throw new IllegalArgumentException(message);
        }
    }

    synchronized void miss(String name) {
        // a flood of different names would keep every one of them, so names whose guesses are all old are dropped,
        // at most once a minute because the sweep reads every name
        long now = System.currentTimeMillis();
        if (misses.size() >= SWEEP_AT && now - lastSweep > SWEEP_EVERY_MS) {
            lastSweep = now;
            new ArrayList<>(misses.keySet()).forEach(this::recent);
        }
        misses.computeIfAbsent(name, k -> new ArrayDeque<>()).addLast(System.currentTimeMillis());
    }

    synchronized void clear(String name) {
        misses.remove(name);
    }

    /** names that are kept at the moment, for the tests */
    synchronized int size() {
        return misses.size();
    }

    /** The guesses in the window. Reading never adds a name, and a name with none left is dropped. */
    private int recent(String name) {
        ArrayDeque<Long> queue = misses.get(name);
        if (queue == null) {
            return 0;
        }
        long now = System.currentTimeMillis();
        while (!queue.isEmpty() && now - queue.peekFirst() > WINDOW_MS) {
            queue.pollFirst();
        }
        if (queue.isEmpty()) {
            misses.remove(name);
        }
        return queue.size();
    }
}
