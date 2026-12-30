package mage.server.web;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Guesses per name and address, so a password or a recovery code cannot be tried again and again. One address gets
 * MAX_WRONG guesses at a name, all addresses together MAX_PER_NAME, so a stranger alone cannot lock the owner out.
 * Kept in memory, a restart forgives them.
 */
final class Attempts {

    static final Attempts PASSWORDS = new Attempts("Too many wrong passwords for this name. Try again in a few minutes.");
    static final Attempts CODES = new Attempts("Too many wrong codes. Try again in a few minutes.");
    /** every registration counts, keyed by address alone: a person check is valid for hours, so it does not limit names */
    static final Attempts REGISTRATIONS = new Attempts("Too many new names from your address. Try again later.");
    /** card-database queries (search, printings, random decks) per address: a deck's new printings ask about 100 at once */
    static final Attempts CARD_QUERIES = new Attempts("Too many card searches. Wait a minute and try again.", 300, 0, 60_000L);
    /** chat lines and whispers per player, in every chat together */
    static final Attempts CHAT = new Attempts("You are writing too fast. Wait a few seconds.", 8, 0, 10_000L);
    /** songs skipped, per player: enough for anybody looking for one, too few to spoil the count */
    static final Attempts SKIPS = new Attempts("Too many skips.", 60, 0, 60 * 60_000L);
    /** answers to the page's own questions, per player: each is asked once */
    static final Attempts PROMPTS = new Attempts("Too many answers.", 20, 0, 60 * 60_000L);
    static final int MAX_WRONG = 5;
    static final int MAX_PER_NAME = 50;
    static final long WINDOW_MS = 15 * 60_000L;
    private static final int SWEEP_AT = 10_000;
    /** past this many names the oldest is forgotten, so a flood of names costs at most a few megabytes */
    static final int MAX_NAMES = 100_000;
    private static final long SWEEP_EVERY_MS = 60_000L;

    private final String message;
    private final int maxWrong;
    /** 0: no limit for all addresses together */
    private final int maxPerName;
    private final long windowMs;
    // insertion order, so the eldest entry is the name that started guessing longest ago
    private final Map<String, ArrayDeque<Long>> misses = new LinkedHashMap<String, ArrayDeque<Long>>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, ArrayDeque<Long>> eldest) {
            return size() > MAX_NAMES;
        }
    };
    private long lastSweep;

    private Attempts(String message) {
        this(message, MAX_WRONG, MAX_PER_NAME, WINDOW_MS);
    }

    Attempts(String message, int maxWrong, int maxPerName, long windowMs) {
        this.message = message;
        this.maxWrong = maxWrong;
        this.maxPerName = maxPerName;
        this.windowMs = windowMs;
    }

    /**
     * Counts a guess before it is checked, so parallel guesses cannot all pass, and throws when the name has had too many
     * in the last 15 minutes from this address or from all of them. A right guess is taken back with {@link #success}.
     */
    synchronized void attempt(String name, String ip) {
        String fromHere = name + "\n" + ip;
        if (recent(fromHere) >= maxWrong || maxPerName > 0 && recent(name) >= maxPerName) {
            throw new IllegalArgumentException(message);
        }
        miss(fromHere);
        if (maxPerName > 0) miss(name);
    }

    /** The guess was right (or the owner proved the name another way): the name starts over. */
    synchronized void success(String name, String ip) {
        misses.remove(name + "\n" + ip);
        misses.remove(name);
    }

    private void miss(String name) {
        // a flood of different names would keep every one of them, so names whose guesses are all old are dropped,
        // at most once a minute because the sweep reads every name
        long now = System.currentTimeMillis();
        if (misses.size() >= SWEEP_AT && now - lastSweep > SWEEP_EVERY_MS) {
            lastSweep = now;
            new ArrayList<>(misses.keySet()).forEach(this::recent);
        }
        misses.computeIfAbsent(name, k -> new ArrayDeque<>()).addLast(System.currentTimeMillis());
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
        while (!queue.isEmpty() && now - queue.peekFirst() > windowMs) {
            queue.pollFirst();
        }
        if (queue.isEmpty()) {
            misses.remove(name);
        }
        return queue.size();
    }
}
