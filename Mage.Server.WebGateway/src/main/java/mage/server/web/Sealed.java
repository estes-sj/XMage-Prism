package mage.server.web;

import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.cards.Card;
import mage.cards.ExpansionSet;
import mage.cards.RateCard;
import mage.cards.Sets;
import mage.cards.decks.Deck;
import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.constants.CardType;
import mage.constants.ColoredManaSymbol;
import mage.server.web.dto.Dto;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Sealed against computers: six boosters of one set, and a forty card deck made from them. The computers open their own
 * six and get theirs the same way as the page's "Build it for me".
 */
final class Sealed {

    static final int PACKS = 6;
    static final int SPELLS = 23;
    static final int LANDS = 17;
    private static final Map<ColoredManaSymbol, String> BASICS = Map.of(ColoredManaSymbol.W, "Plains", ColoredManaSymbol.U, "Island",
            ColoredManaSymbol.B, "Swamp", ColoredManaSymbol.R, "Mountain", ColoredManaSymbol.G, "Forest");

    private Sealed() {
    }

    private static ExpansionSet set(String code) {
        ExpansionSet set = Sets.findSet(code);
        if (set == null || !set.hasBoosters()) {
            throw new IllegalArgumentException("That set has no boosters.");
        }
        return set;
    }

    /** the sets whose boosters can be opened, newest first */
    static List<Dto.SetInfo> sets() {
        return CardSearch.sets().stream().filter(s -> {
            ExpansionSet set = Sets.findSet(s.code());
            return set != null && set.hasBoosters();
        }).toList();
    }

    /** the cards of six boosters; basic lands are free for everyone, so those in the packs are left out */
    static List<Card> open(String code) {
        List<Card> pool = new ArrayList<>();
        for (int i = 0; i < PACKS; i++) pool.addAll(booster(code));
        return pool;
    }

    static List<Card> booster(String code) {
        return set(code).createBooster().stream().filter(c -> !RateCard.isBasicLand(c.getName())).toList();
    }

    /** a pool as the page shows it, and the deck the server would build from it */
    static void pool(ObjectNode p, List<Card> pool) {
        try {
            p.set("pool", Json.MAPPER.valueToTree(DeckSupport.preview(DeckSupport.export(lists(pool), "dck"), "").main()));
            p.set("suggested", Json.MAPPER.valueToTree(DeckSupport.preview(DeckSupport.export(build(pool), "dck"), "").main()));
        } catch (java.io.IOException e) {
            throw new java.io.UncheckedIOException(e);
        }
    }

    /** The best forty cards of a pool in its two best colours: a spread of costs, about sixteen creatures, seventeen lands. */
    static DeckCardLists build(List<Card> pool) {
        List<ColoredManaSymbol> colors = RateCard.chooseDeckColors(pool);
        List<Card> spells = new ArrayList<>(pool.stream()
                .filter(c -> !c.getCardType().contains(CardType.LAND) && !RateCard.isOffColorCard(c, colors))
                .sorted(Comparator.comparingInt((Card c) -> -RateCard.rateCard(c, colors))).toList());
        List<Card> deck = new ArrayList<>();
        // first pass: no more than five that cost six or more and nine that are not creatures; second pass: whatever is left
        for (boolean strict : new boolean[]{true, false}) {
            for (Card c : List.copyOf(spells)) {
                if (deck.size() >= SPELLS) break;
                boolean creature = c.getCardType().contains(CardType.CREATURE);
                if (strict && (c.getManaValue() >= 6 && deck.stream().filter(d -> d.getManaValue() >= 6).count() >= 5
                        || !creature && deck.stream().filter(d -> !d.getCardType().contains(CardType.CREATURE)).count() >= 9)) continue;
                deck.add(c);
                spells.remove(c);
            }
        }
        DeckCardLists lists = new DeckCardLists();
        List<DeckCardInfo> cards = new ArrayList<>();
        deck.forEach(c -> cards.add(new DeckCardInfo(c.getName(), c.getCardNumber(), c.getExpansionSetCode(), 1)));
        cards.addAll(lands(deck, colors));
        lists.setCards(cards);
        return lists;
    }

    /** basic lands up to forty cards, split by the coloured symbols in the costs */
    private static List<DeckCardInfo> lands(List<Card> deck, List<ColoredManaSymbol> colors) {
        List<ColoredManaSymbol> used = colors.isEmpty() ? List.of(ColoredManaSymbol.G) : colors;
        Map<ColoredManaSymbol, Integer> symbols = new HashMap<>();
        for (ColoredManaSymbol s : used) {
            int n = deck.stream().mapToInt(c -> String.join("", c.getManaCostSymbols()).split(s.toString(), -1).length - 1).sum();
            symbols.put(s, Math.max(1, n));
        }
        int total = symbols.values().stream().mapToInt(i -> i).sum();
        int left = SPELLS + LANDS - deck.size();
        int each = left;
        List<DeckCardInfo> out = new ArrayList<>();
        for (int i = 0; i < used.size() && left > 0; i++) {
            int n = i == used.size() - 1 ? left : Math.min(left, Math.max(1, Math.round((float) each * symbols.get(used.get(i)) / total)));
            CardInfo land = CardRepository.instance.findPreferredCoreExpansionCard(BASICS.get(used.get(i)));
            if (n > 0) out.add(new DeckCardInfo(land.getName(), land.getCardNumber(), land.getSetCode(), n));
            left -= n;
        }
        return out;
    }

    static DeckCardLists lists(List<Card> cards) {
        DeckCardLists lists = new DeckCardLists();
        List<DeckCardInfo> out = new ArrayList<>();
        cards.forEach(c -> out.add(new DeckCardInfo(c.getName(), c.getCardNumber(), c.getExpansionSetCode(), 1)));
        lists.setCards(out);
        return lists;
    }

    static List<Card> cards(DeckCardLists lists) throws Exception {
        return new ArrayList<>(Deck.load(lists, false, false).getCards());
    }
}
