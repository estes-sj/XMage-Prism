package mage.server.web;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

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
    /** the seat held for each bot that is invited and has not sat down yet */
    private final Map<S, Seat<S>> seats = new HashMap<>();

    record Seat<S>(UUID table, S owner, boolean autoStart) {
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
        // its held seat stays until the invite runs out: then the table, which cannot fill anymore, is removed
    }

    /** The program behind a signed-in bot's name, or null when it is none. */
    synchronized String kindNamed(String wanted, java.util.function.Function<S, String> name) {
        return bots.keySet().stream().filter(b -> wanted.equals(name.apply(b))).map(kinds::get).findFirst().orElse(null);
    }

    synchronized int online() {
        return bots.size();
    }

    /** The bots that play or are invited. */
    synchronized int busy() {
        return (int) bots.values().stream().filter(idle -> !idle).count();
    }

    /** The kind of each bot free for a new table, so a kind stands there as often as it has seats free. */
    synchronized List<String> idle() {
        return bots.entrySet().stream().filter(Map.Entry::getValue).map(e -> kinds.get(e.getKey())).sorted().toList();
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

    /** One idle bot for each of these kinds, all marked busy, or an empty list and none taken when there are too few. */
    synchronized List<S> claimAll(List<String> wanted) {
        List<S> got = new ArrayList<>();
        for (String kind : wanted) {
            S bot = claim(kind);
            if (bot == null) {
                got.forEach(this::release);
                return List.of();
            }
            got.add(bot);
        }
        return got;
    }

    /** Whether claimAll would find them now. */
    synchronized boolean free(List<String> wanted) {
        List<S> got = claimAll(wanted);
        got.forEach(this::release);
        return got.size() == wanted.size();
    }

    /** The bot says it is free for a new table. */
    synchronized void release(S bot) {
        if (bots.containsKey(bot)) bots.put(bot, true);
    }

    synchronized void hold(UUID table, S bot, S owner, boolean autoStart) {
        seats.put(bot, new Seat<>(table, owner, autoStart));
    }

    /** The bot sat down: its hold ends. Returns who starts the table now, or null while it waits for more bots or for people. */
    synchronized S joined(UUID table, S bot) {
        Seat<S> s = seats.get(bot);
        if (s == null || !s.table().equals(table)) return null;
        seats.remove(bot);
        return s.autoStart() && !held(table) ? s.owner() : null;
    }

    private boolean held(UUID table) {
        return seats.values().stream().anyMatch(s -> s.table().equals(table));
    }

    /** Ends the table's holds. Returns the bots that never sat down. */
    synchronized List<S> drop(UUID table) {
        List<S> late = seats.entrySet().stream().filter(e -> e.getValue().table().equals(table)).map(Map.Entry::getKey).toList();
        late.forEach(seats::remove);
        return late;
    }

    /** Whether this session may join the table: always, unless seats there are held for other bots. */
    synchronized boolean mayJoin(UUID table, S session) {
        Seat<S> own = seats.get(session);
        return own != null && own.table().equals(table) || !held(table);
    }
}
