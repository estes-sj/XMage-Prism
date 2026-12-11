package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import mage.cards.decks.Deck;
import mage.cards.decks.DeckCardLists;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

/**
 * The brackets a Commander table allows, set by its creator and checked on every deck that sits down: the creator's, the
 * computers', each player who joins and a deck changed between games. Brackets are the classifier's: 2 (1-2), 3, 4 (4-5).
 * Kept by this gateway only, so a table on another server has no rule.
 */
final class TableBrackets {

    // shortcut: an entry outlives its table until the gateway restarts (a few bytes each), sweep it if tables ever number in the millions
    private static final Map<UUID, List<Integer>> RULES = new ConcurrentHashMap<>();

    private TableBrackets() {
    }

    /** The allowed brackets from a createTable payload: null when it sets none, or allows all three. */
    static List<Integer> read(JsonNode payload) {
        TreeSet<Integer> set = new TreeSet<>();
        for (JsonNode b : payload.path("brackets")) {
            int v = b.asInt();
            if (v == 2 || v == 3 || v == 4) set.add(v);
        }
        return set.isEmpty() || set.size() == 3 ? null : new ArrayList<>(set);
    }

    static void set(UUID table, List<Integer> allowed) {
        if (allowed != null) RULES.put(table, allowed);
    }

    static List<Integer> of(UUID table) {
        return table == null ? null : RULES.get(table);
    }

    static String name(int bracket) {
        return bracket <= 2 ? "1–2" : bracket == 3 ? "3" : "4–5";
    }

    static String names(List<Integer> allowed) {
        List<String> out = new ArrayList<>();
        for (int b : allowed) out.add(name(b));
        return String.join(", ", out);
    }

    /** Refuses a deck whose bracket the rule leaves out; `whose` starts the message ("Your deck"). */
    static void check(List<Integer> allowed, DeckCardLists deck, String whose) throws Exception {
        if (allowed == null) return;
        int bracket = Brackets.classify(Deck.load(deck, false, false)).bracket();
        if (!allowed.contains(bracket)) {
            throw new IllegalArgumentException(whose + " is bracket " + name(bracket) + ", and this table allows only bracket " + names(allowed) + ".");
        }
    }

    /**
     * The bracket to make a computer's deck at: "any" becomes one the rule allows, a bracket it leaves out is refused.
     * `bracket` is 0 (any) or 1 to 5, as BotDecks takes it.
     */
    static int forComputer(List<Integer> allowed, int bracket) {
        if (allowed == null) return bracket;
        if (bracket == 0) return allowed.get(ThreadLocalRandom.current().nextInt(allowed.size()));
        int shown = bracket <= 2 ? 2 : bracket == 3 ? 3 : 4;
        if (!allowed.contains(shown)) {
            throw new IllegalArgumentException("A computer is set to bracket " + name(shown) + ", and this table allows only bracket " + names(allowed) + ".");
        }
        return bracket;
    }
}
