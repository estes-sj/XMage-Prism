package mage.server.web;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Computer players that run outside the server (such as Oxide) and sign in over the gateway with a bot key. The engine
 * sees them as people; this keeps which sessions are bots, which are free for a new table, and the seats held for them.
 * Generic over the session type so the rules can be tested without a server.
 */
final class BotRegistry<S> {

    /** a bot's name ends with this, and a person's name may not */
    static final String SUFFIX = "_bot";
    /** the engine allows 14 characters */
    private static final int MAX_NAME = 14;

    static final BotRegistry<WebSession> BOTS = new BotRegistry<>();

    /** idle (true) or playing (false), in sign-in order */
    private final Map<S, Boolean> bots = new LinkedHashMap<>();
    /** the name each signed in with, without number and ending: seats of one program share it */
    private final Map<S, String> kinds = new HashMap<>();
    /** the names given out, from before the sign-in is done: two seats of one program arrive together */
    private final Map<S, String> names = new HashMap<>();
    private final Map<UUID, Seat<S>> seats = new ConcurrentHashMap<>();

    record Seat<S>(S bot, S owner, boolean autoStart) {
    }

    /** Whether the key is one of BOT_KEYS (comma separated); no keys configured means no bots. Constant time per key. */
    static boolean keyValid(String key, String configured) {
        if (key == null || key.isEmpty() || configured == null || configured.isBlank()) return false;
        byte[] given = key.getBytes(StandardCharsets.UTF_8);
        boolean ok = false;
        for (String k : configured.split(",")) {
            String t = k.trim();
            if (!t.isEmpty() && MessageDigest.isEqual(given, t.getBytes(StandardCharsets.UTF_8))) ok = true;
        }
        return ok;
    }

    static boolean isBotName(String name) {
        return name != null && name.toLowerCase(java.util.Locale.ROOT).endsWith(SUFFIX);
    }

    /** The base of a bot's name: letters and digits, short enough for a number and the ending. */
    static String kindOf(String base) {
        String clean = base == null ? "" : base.replaceAll("[^A-Za-z0-9]", "");
        if (clean.isEmpty()) return "Bot";
        return clean.substring(0, Math.min(clean.length(), MAX_NAME - SUFFIX.length() - 1));
    }

    /** "Oxide" becomes Oxide_bot, or Oxide2_bot when that is taken. Only letters and digits of the base are kept. */
    static String botName(String base, Set<String> taken) {
        String clean = kindOf(base);
        String lower = clean.toLowerCase(java.util.Locale.ROOT);
        boolean[] used = new boolean[10];
        for (String t : taken) {
            String l = t.toLowerCase(java.util.Locale.ROOT);
            if (l.equals(lower + SUFFIX)) used[1] = true;
            for (int i = 2; i < 10; i++) if (l.equals(lower + i + SUFFIX)) used[i] = true;
        }
        if (!used[1]) return clean + SUFFIX;
        for (int i = 2; i < 10; i++) if (!used[i]) return clean + i + SUFFIX;
        throw new IllegalArgumentException("Too many bots with that name are signed in.");
    }

    /** A name for this session that no other bot has, kept for it until it leaves. */
    synchronized String name(S bot, String base) {
        names.remove(bot);
        String name = botName(base, Set.copyOf(names.values()));
        names.put(bot, name);
        return name;
    }

    synchronized void add(S bot, String kind) {
        bots.put(bot, true);
        kinds.put(bot, kind);
    }

    synchronized void remove(S bot) {
        bots.remove(bot);
        kinds.remove(bot);
        names.remove(bot);
        seats.values().removeIf(s -> s.bot().equals(bot));
    }

    /** The program behind a signed-in bot's name, or null when it is none. */
    synchronized String kindNamed(String wanted, java.util.function.Function<S, String> name) {
        return bots.keySet().stream().filter(b -> wanted.equals(name.apply(b))).map(kinds::get).findFirst().orElse(null);
    }

    synchronized int online() {
        return bots.size();
    }

    /** The kinds that have a bot free for a new table. */
    synchronized List<String> idle() {
        return bots.entrySet().stream().filter(Map.Entry::getValue).map(e -> kinds.get(e.getKey())).distinct().sorted().toList();
    }

    /** The first idle bot of this kind ("" for any), now marked busy, or null. */
    synchronized S claim(String kind) {
        for (Map.Entry<S, Boolean> e : bots.entrySet()) {
            if (e.getValue() && (kind.isEmpty() || kind.equals(kinds.get(e.getKey())))) {
                e.setValue(false);
                return e.getKey();
            }
        }
        return null;
    }

    /** The bot says it is free for a new table. */
    synchronized void release(S bot) {
        if (bots.containsKey(bot)) bots.put(bot, true);
    }

    void hold(UUID table, S bot, S owner, boolean autoStart) {
        seats.put(table, new Seat<>(bot, owner, autoStart));
    }

    Seat<S> held(UUID table) {
        return seats.get(table);
    }

    /** Ends the hold, returning it, or null if there was none (already joined or expired). */
    Seat<S> drop(UUID table) {
        return seats.remove(table);
    }

    /** Whether this session may join the table: always, unless a seat there is held for another bot. */
    boolean mayJoin(UUID table, S session) {
        Seat<S> s = seats.get(table);
        return s == null || s.bot().equals(session);
    }
}
