package mage.server.web;

import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;

/** Wrong guesses per name, so a password or a recovery code cannot be tried again and again. Kept in memory, a restart forgives them. */
final class Attempts {

    static final Attempts PASSWORDS = new Attempts("Too many wrong passwords for this name. Try again in a few minutes.");
    static final Attempts CODES = new Attempts("Too many wrong codes. Try again in a few minutes.");
    static final int MAX_WRONG = 5;
    static final long WINDOW_MS = 15 * 60_000L;

    private final String message;
    private final Map<String, ArrayDeque<Long>> misses = new HashMap<>();

    private Attempts(String message) {
        this.message = message;
    }

    /** Throws when the name has had too many wrong guesses in the last 15 minutes, whatever it tries next. */
    synchronized void guard(String name) {
        if (recent(name).size() >= MAX_WRONG) {
            throw new IllegalArgumentException(message);
        }
    }

    synchronized void miss(String name) {
        recent(name).addLast(System.currentTimeMillis());
    }

    synchronized void clear(String name) {
        misses.remove(name);
    }

    private ArrayDeque<Long> recent(String name) {
        ArrayDeque<Long> queue = misses.computeIfAbsent(name, k -> new ArrayDeque<>());
        long now = System.currentTimeMillis();
        while (!queue.isEmpty() && now - queue.peekFirst() > WINDOW_MS) {
            queue.pollFirst();
        }
        return queue;
    }
}
