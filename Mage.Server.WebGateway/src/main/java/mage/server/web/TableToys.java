package mage.server.web;

import mage.server.web.dto.Dto;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Dice, counters and notes on the 3D table, shared by everyone in a game. They live in memory per game id, so they are
 * gone after a server restart, and the next game of a match (a new game id) starts with none. The gateway rolls the
 * dice, so a roll cannot be faked by a client.
 */
final class TableToys {

    static final int MAX_TOYS = 60;
    static final int MAX_NOTE = 200;
    static final int MAX_LABEL = 24;
    static final int MAX_VALUE = 999;
    static final double MAX_XZ = 50;
    static final Set<Integer> SIDES = Set.of(2, 4, 6, 8, 10, 12, 20);
    static final Set<String> KINDS = Set.of("die", "counter", "note");

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Map<UUID, Map<String, Dto.Toy>> GAMES = new ConcurrentHashMap<>();

    private TableToys() {
    }

    static synchronized Dto.Toys of(UUID gameId) {
        Map<String, Dto.Toy> toys = GAMES.get(gameId);
        return new Dto.Toys(gameId.toString(), toys == null ? List.of() : new ArrayList<>(toys.values()));
    }

    /** Adds a toy and returns it. A die is rolled as it lands. */
    static synchronized Dto.Toy add(UUID gameId, String owner, String kind, String on, double x, double z, int sides, int value, String text) {
        if (!KINDS.contains(kind)) {
            throw new IllegalArgumentException("Unknown toy: " + kind);
        }
        Map<String, Dto.Toy> toys = GAMES.computeIfAbsent(gameId, k -> new LinkedHashMap<>());
        if (toys.size() >= MAX_TOYS) {
            throw new IllegalArgumentException("This table already has " + MAX_TOYS + " toys. Remove some first.");
        }
        if ("die".equals(kind) && !SIDES.contains(sides)) {
            throw new IllegalArgumentException("A die has 2, 4, 6, 8, 10, 12 or 20 sides");
        }
        int start = "die".equals(kind) ? roll(sides) : "counter".equals(kind) ? value(value) : 0;
        Dto.Toy toy = new Dto.Toy(UUID.randomUUID().toString(), kind, anchor(on), xz(x), xz(z), "die".equals(kind) ? sides : 0, start, text(kind, text), owner, 0);
        toys.put(toy.id(), toy);
        return toy;
    }

    static synchronized Dto.Toy move(UUID gameId, String id, String on, double x, double z) {
        Dto.Toy t = find(gameId, id);
        return put(gameId, new Dto.Toy(t.id(), t.kind(), anchor(on), xz(x), xz(z), t.sides(), t.value(), t.text(), t.owner(), t.rolls()));
    }

    /** Changes a counter's number or label, or a note's text. A die only changes by rolling. */
    static synchronized Dto.Toy update(UUID gameId, String id, Integer value, String text) {
        Dto.Toy t = find(gameId, id);
        if ("die".equals(t.kind())) {
            throw new IllegalArgumentException("Roll a die to change it");
        }
        int v = value == null || !"counter".equals(t.kind()) ? t.value() : value(value);
        String s = text == null ? t.text() : text(t.kind(), text);
        return put(gameId, new Dto.Toy(t.id(), t.kind(), t.on(), t.x(), t.z(), t.sides(), v, s, t.owner(), t.rolls()));
    }

    static synchronized Dto.Toy roll(UUID gameId, String id) {
        Dto.Toy t = find(gameId, id);
        if (!"die".equals(t.kind())) {
            throw new IllegalArgumentException("Only a die can be rolled");
        }
        return put(gameId, new Dto.Toy(t.id(), t.kind(), t.on(), t.x(), t.z(), t.sides(), roll(t.sides()), t.text(), t.owner(), t.rolls() + 1));
    }

    static synchronized void remove(UUID gameId, String id) {
        find(gameId, id);
        GAMES.get(gameId).remove(id);
    }

    /** Forgets a game's toys once nobody is in it any more. */
    static synchronized void forgetUnless(UUID gameId, boolean anyoneLeft) {
        if (!anyoneLeft) {
            GAMES.remove(gameId);
        }
    }

    /** What a roll says in the game chat, so the log and the Swing client see it too. */
    static String rollMessage(Dto.Toy die) {
        return die.sides() == 2 ? "flipped a coin: " + (die.value() == 1 ? "heads" : "tails") : "rolled a d" + die.sides() + ": " + die.value();
    }

    static int roll(int sides) {
        return 1 + RANDOM.nextInt(sides);
    }

    private static Dto.Toy find(UUID gameId, String id) {
        Map<String, Dto.Toy> toys = GAMES.get(gameId);
        Dto.Toy t = toys == null || id == null ? null : toys.get(id);
        if (t == null) {
            throw new IllegalArgumentException("That toy is not on the table any more");
        }
        return t;
    }

    private static Dto.Toy put(UUID gameId, Dto.Toy t) {
        GAMES.get(gameId).put(t.id(), t);
        return t;
    }

    /** A card or player id, the only things a toy sits on. */
    private static String anchor(String on) {
        try {
            return UUID.fromString(on == null ? "" : on).toString();
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("A toy sits on a card or a player");
        }
    }

    private static double xz(double v) {
        if (!Double.isFinite(v)) {
            throw new IllegalArgumentException("Bad position");
        }
        return Math.max(-MAX_XZ, Math.min(MAX_XZ, v));
    }

    private static int value(int v) {
        return Math.max(-MAX_VALUE, Math.min(MAX_VALUE, v));
    }

    private static String text(String kind, String text) {
        String t = text == null ? "" : text.strip();
        int max = "note".equals(kind) ? MAX_NOTE : MAX_LABEL;
        if (t.length() > max) {
            throw new IllegalArgumentException("Keep it under " + max + " characters");
        }
        return t;
    }
}
