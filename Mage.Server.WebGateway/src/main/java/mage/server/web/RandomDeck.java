package mage.server.web;

import mage.cards.repository.CardCriteria;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.cards.repository.ExpansionInfo;
import mage.cards.repository.ExpansionRepository;
import mage.constants.CardType;
import mage.constants.Rarity;
import mage.constants.SuperType;
import mage.server.web.dto.Dto;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.GregorianCalendar;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * The Swing client's random deck generator, made to run without a dialog and without shared state. It makes the same
 * choices: colours (X is random), a format or set to draw from, 40/60/100 cards, singleton, artifacts, non-basic lands,
 * colourless cards, a commander, the creature / non-creature / land split and a mana curve. Unlike the original it adds
 * a card in a random run of one to four copies, so a deck looks like a deck instead of forty different one-ofs.
 */
final class RandomDeck {

    private static final String COLORS = "WUBRG";
    private static final String BASICS_BY_COLOR_W = "Plains", BASICS_BY_COLOR_U = "Island", BASICS_BY_COLOR_B = "Swamp", BASICS_BY_COLOR_R = "Mountain", BASICS_BY_COLOR_G = "Forest";
    private static final Pattern COST_SYMBOL = Pattern.compile("\\{([^}]+)}");

    /** mana value ranges and the share of the spells in each, like the original's tables */
    private record Band(int min, int max, double share) {
    }

    private static final Map<String, Map<Integer, List<Band>>> CURVES = new HashMap<>();

    static {
        CURVES.put("low", Map.of(
                100, List.of(new Band(0, 2, .55), new Band(3, 4, .30), new Band(5, 6, .15)),
                60, List.of(new Band(0, 2, .60), new Band(3, 4, .30), new Band(5, 6, .10)),
                40, List.of(new Band(0, 2, .65), new Band(3, 4, .30), new Band(5, 5, .05))));
        CURVES.put("default", Map.of(
                100, List.of(new Band(0, 2, .15), new Band(3, 5, .50), new Band(6, 7, .30), new Band(8, 100, .05)),
                60, List.of(new Band(0, 2, .20), new Band(3, 5, .50), new Band(6, 7, .25), new Band(8, 100, .05)),
                40, List.of(new Band(0, 2, .30), new Band(3, 4, .45), new Band(5, 6, .20), new Band(7, 100, .05))));
        CURVES.put("high", Map.of(
                100, List.of(new Band(0, 2, .05), new Band(3, 5, .40), new Band(6, 7, .40), new Band(8, 100, .15)),
                60, List.of(new Band(0, 2, .05), new Band(3, 5, .35), new Band(6, 7, .40), new Band(8, 100, .15)),
                40, List.of(new Band(0, 2, .10), new Band(3, 4, .30), new Band(5, 6, .45), new Band(7, 100, .15))));
    }

    private final Dto.GenOptions o;
    private final List<String> notes = new ArrayList<>();
    private final ThreadLocalRandom rnd = ThreadLocalRandom.current();
    private final Map<String, Integer> copies = new HashMap<>();
    private final List<CardInfo> picked = new ArrayList<>();
    private String allowed;
    private int copyLimit;
    /** names left out: refused by the format's rules in an earlier try */
    private final java.util.Set<String> without;
    private final boolean pauper, tiny;
    private final Map<String, Integer> penny;

    private RandomDeck(Dto.GenOptions options, java.util.Set<String> without) {
        this.o = options;
        this.without = without;
        String type = options.format() != null && options.format().startsWith("type:") ? options.format() : "";
        pauper = type.contains("Pauper");
        tiny = type.contains("Tiny Leaders");
        penny = type.contains("Penny Dreadful") ? mage.cards.decks.PennyDreadfulLegalityUtil.getLegalCardList() : null;
    }

    static Dto.GeneratedDeck generate(Dto.GenOptions options) {
        return generate(options, java.util.Set.of());
    }

    static Dto.GeneratedDeck generate(Dto.GenOptions options, java.util.Set<String> without) {
        return new RandomDeck(options, without).build();
    }

    private Dto.GeneratedDeck build() {
        int size = o.size() < 20 || o.size() > 250 ? 60 : o.size();
        allowed = chooseColors();
        copyLimit = o.singleton() || o.commander() ? 1 : 4;
        List<String> sets = setCodes();

        int creatures, nonCreatures, lands;
        if (o.customDistribution()) {
            int[] percents = {o.creaturePercent(), o.nonCreaturePercent(), o.landPercent()};
            if (java.util.Arrays.stream(percents).anyMatch(p -> p < 0 || p > 100) || java.util.Arrays.stream(percents).sum() > 100) {
                throw new IllegalArgumentException("Each share must be 0 to 100 percent, and together at most 100.");
            }
            creatures = (int) Math.ceil(size / 100.0 * o.creaturePercent());
            nonCreatures = (int) Math.ceil(size / 100.0 * o.nonCreaturePercent());
            lands = (int) Math.ceil(size / 100.0 * o.landPercent());
        } else {
            creatures = (int) Math.ceil(size / 100.0 * 38);
            nonCreatures = (int) Math.ceil(size / 100.0 * 21);
            lands = (int) Math.ceil(size / 100.0 * 41);
        }
        int commanders = o.commander() ? 1 : 0;
        int spells = Math.max(0, size - lands - commanders);

        List<Band> bands = CURVES.getOrDefault(o.curve() == null ? "default" : o.curve(), CURVES.get("default"))
                .getOrDefault(size >= 80 ? 100 : size >= 50 ? 60 : 40, null);

        CardInfo commander = null;
        List<CardInfo> creaturePool = pool(sets, true);
        if (commanders > 0) {
            List<CardInfo> candidates = creaturePool.stream()
                    .filter(c -> c.getSupertypes().contains(SuperType.LEGENDARY) && sameColors(c))
                    .collect(Collectors.toList());
            if (candidates.isEmpty()) {
                throw new IllegalStateException("No legendary creature in " + allowed + " in the chosen sets, pick other colors or sets");
            }
            commander = candidates.get(rnd.nextInt(candidates.size()));
            creaturePool.remove(commander);
        }
        // when the split asks for more cards than there are spell slots, the creature and non-creature shares scale down
        double scale = creatures + nonCreatures == 0 ? 0 : Math.min(1.0, spells / (double) (creatures + nonCreatures));
        int wantCreatures = (int) Math.round(creatures * scale);
        int wantOther = spells - wantCreatures;
        fill(creaturePool, wantCreatures, bands);
        fill(pool(sets, false), wantOther, bands);

        addLands(sets, size - commanders - picked.size());
        return result(commander);
    }

    private String chooseColors() {
        String requested = o.colors() == null ? "" : o.colors().toUpperCase(Locale.ENGLISH);
        StringBuilder chosen = new StringBuilder();
        int random = 0;
        for (char c : requested.toCharArray()) {
            if (c == 'X') random++;
            else if (COLORS.indexOf(c) >= 0 && chosen.indexOf(String.valueOf(c)) < 0) chosen.append(c);
        }
        if (chosen.length() == 0 && random == 0) {
            random = 2;
        }
        List<Character> free = new ArrayList<>();
        for (char c : COLORS.toCharArray()) {
            if (chosen.indexOf(String.valueOf(c)) < 0) free.add(c);
        }
        for (int i = 0; i < random && !free.isEmpty(); i++) {
            chosen.append(free.remove(rnd.nextInt(free.size())));
        }
        return chosen.toString();
    }

    private List<String> setCodes() {
        String format = o.format() == null ? "all" : o.format();
        if (format.startsWith("set:")) {
            return List.of(format.substring(4));
        }
        // the sets a deck type allows; none for a type that takes them all
        List<String> legal = format.startsWith("type:") ? DeckSupport.legalSets(format.substring(5)) : List.of();
        Date from = null;
        switch (format) {
            case "modern":
                from = new GregorianCalendar(2003, java.util.Calendar.JULY, 28).getTime();
                break;
            case "pioneer":
                from = new GregorianCalendar(2012, java.util.Calendar.OCTOBER, 5).getTime();
                break;
            case "historic":
                from = new GregorianCalendar(2017, java.util.Calendar.SEPTEMBER, 29).getTime();
                break;
            default:
                break;
        }
        List<String> codes = new ArrayList<>();
        for (ExpansionInfo e : ExpansionRepository.instance.getAll()) {
            // the commander formats only take the sets the validator calls eternal legal, other cards are refused
            if (!legal.isEmpty()) {
                if (legal.contains(e.getCode()) && e.hasBoosters()) codes.add(e.getCode());
                continue;
            }
            if (o.commander() && !(e.getType() != null && e.getType().isEternalLegal())) {
                continue;
            }
            if (e.hasBoosters() && (from == null || (e.getReleaseDate() != null && !e.getReleaseDate().before(from)))) {
                codes.add(e.getCode());
            }
        }
        if (codes.isEmpty()) {
            throw new IllegalStateException("The card database has no sets for " + format);
        }
        return codes;
    }

    private List<CardInfo> pool(List<String> sets, boolean creatures) {
        CardCriteria criteria = new CardCriteria().setCodes(sets).notTypes(CardType.LAND);
        if (creatures) criteria.types(CardType.CREATURE);
        else criteria.notTypes(CardType.CREATURE);
        if (!o.artifacts()) criteria.notTypes(CardType.ARTIFACT);
        criteria.count(60000L);
        List<CardInfo> out = new ArrayList<>();
        for (CardInfo c : CardRepository.instance.findCards(criteria)) {
            if (fits(c)) out.add(c);
        }
        return out;
    }

    /** all of the card's colours are chosen ones, and a colourless card needs the colourless option */
    private boolean fits(CardInfo c) {
        if (without.contains(c.getName()) || pauper && c.getRarity() != Rarity.COMMON || tiny && c.getManaValue() > 3
                || penny != null && !penny.containsKey(c.getName())) return false;
        String colors = o.commander() ? identity(c) : CardSearch.colorLetters(c.getColor());
        if (colors.isEmpty()) return o.colorless();
        for (char ch : colors.toCharArray()) {
            if (allowed.indexOf(ch) < 0) return false;
        }
        return true;
    }

    /** a commander deck follows the colour identity: the card's colours and every colour symbol in its cost and text */
    static String identity(CardInfo c) {
        StringBuilder out = new StringBuilder(CardSearch.colorLetters(c.getColor()));
        List<String> texts = new ArrayList<>(c.getRules());
        texts.addAll(c.getManaCosts(CardInfo.ManaCostSide.ALL));
        var m = COST_SYMBOL.matcher(String.join(" ", texts));
        while (m.find()) {
            for (char col : COLORS.toCharArray()) {
                if (m.group(1).indexOf(col) >= 0 && out.indexOf(String.valueOf(col)) < 0) out.append(col);
            }
        }
        return out.toString();
    }

    private boolean sameColors(CardInfo c) {
        String colors = identity(c);
        return colors.length() == allowed.length() && fits(c);
    }

    private void fill(List<CardInfo> cards, int need, List<Band> bands) {
        if (need <= 0) return;
        if (cards.isEmpty()) {
            notes.add("No cards match the colors and sets for this part of the deck.");
            return;
        }
        int[] left = new int[bands.size()];
        for (int i = 0; i < left.length; i++) left[i] = (int) Math.ceil(bands.get(i).share() * need);
        List<CardInfo> reserve = new ArrayList<>();
        List<CardInfo> shuffled = new ArrayList<>(cards);
        Collections.shuffle(shuffled, rnd);
        int added = 0;
        for (CardInfo c : shuffled) {
            if (added >= need) break;
            int room = copyLimit - copies.getOrDefault(c.getName(), 0);
            if (room <= 0) continue;
            int band = -1;
            for (int i = 0; i < bands.size(); i++) {
                if (c.getManaValue() >= bands.get(i).min() && c.getManaValue() <= bands.get(i).max()) band = i;
            }
            if (band < 0 || left[band] <= 0) {
                if (c.getManaValue() < 7 && reserve.size() < need) reserve.add(c);
                continue;
            }
            int n = Math.min(Math.min(room, left[band]), Math.min(need - added, 1 + rnd.nextInt(copyLimit)));
            for (int i = 0; i < n; i++) take(c);
            left[band] -= n;
            added += n;
        }
        // a short deck is topped up from cards outside the curve, an over-full one cannot happen
        for (CardInfo c : reserve) {
            if (added >= need) break;
            int n = Math.min(copyLimit - copies.getOrDefault(c.getName(), 0), need - added);
            for (int i = 0; i < n; i++) take(c);
            added += Math.max(n, 0);
        }
        if (added < need) {
            notes.add("Only " + added + " of " + need + " cards fit the chosen colors and sets, try more sets or fewer restrictions.");
        }
    }

    private void take(CardInfo c) {
        picked.add(c);
        copies.merge(c.getName(), 1, Integer::sum);
    }

    private void addLands(List<String> sets, int landsNeeded) {
        if (landsNeeded <= 0) return;
        int added = 0;
        Map<Character, Integer> produced = new HashMap<>();
        if (allowed.length() > 1 && o.nonBasicLands()) {
            CardCriteria criteria = new CardCriteria().setCodes(sets).types(CardType.LAND).notSupertypes(SuperType.BASIC);
            criteria.count(60000L);
            List<CardInfo> lands = new ArrayList<>();
            for (CardInfo c : CardRepository.instance.findCards(criteria)) {
                if (producedColors(c).size() >= 2 && fits(c)) lands.add(c);
            }
            Collections.shuffle(lands, rnd);
            int wanted = landsNeeded / 2;
            for (CardInfo c : lands) {
                if (added >= wanted) break;
                int n = Math.min(copyLimit, wanted - added);
                n = Math.min(n, 1 + rnd.nextInt(copyLimit));
                for (int i = 0; i < n; i++) {
                    take(c);
                    for (char col : producedColors(c)) produced.merge(col, 1, Integer::sum);
                }
                added += n;
            }
        }
        // basics in proportion to the coloured symbols in the costs, topping up whichever colour is furthest behind
        Map<Character, Double> need = symbolShares();
        int totalProduced = produced.values().stream().mapToInt(Integer::intValue).sum();
        for (int left = landsNeeded - added; left > 0; left--) {
            char best = allowed.charAt(0);
            double bestGap = -1e9;
            for (char col : allowed.toCharArray()) {
                double want = need.getOrDefault(col, 0.0);
                if (want <= 0 && allowed.length() > 1) continue;
                double have = totalProduced == 0 ? 0 : produced.getOrDefault(col, 0) * 100.0 / totalProduced;
                if (want - have > bestGap) {
                    bestGap = want - have;
                    best = col;
                }
            }
            picked.add(basic(best, sets));
            produced.merge(best, 1, Integer::sum);
            totalProduced++;
        }
    }

    private static List<Character> producedColors(CardInfo land) {
        List<Character> out = new ArrayList<>();
        String rules = String.join(" ", land.getRules());
        for (char col : COLORS.toCharArray()) {
            if (rules.contains("Add {" + col + "}") || rules.contains("{" + col + "} or {")) out.add(col);
        }
        return out;
    }

    private Map<Character, Double> symbolShares() {
        Map<Character, Integer> counts = new HashMap<>();
        int total = 0;
        for (CardInfo c : picked) {
            for (String cost : c.getManaCosts(CardInfo.ManaCostSide.LEFT)) {
                var m = COST_SYMBOL.matcher(cost);
                while (m.find()) {
                    for (char col : allowed.toCharArray()) {
                        if (m.group(1).indexOf(col) >= 0) {
                            counts.merge(col, 1, Integer::sum);
                            total++;
                        }
                    }
                }
            }
        }
        Map<Character, Double> out = new HashMap<>();
        for (char col : allowed.toCharArray()) {
            out.put(col, total == 0 ? 100.0 / allowed.length() : counts.getOrDefault(col, 0) * 100.0 / total);
        }
        return out;
    }

    private CardInfo basic(char color, List<String> sets) {
        String name;
        switch (color) {
            case 'W':
                name = BASICS_BY_COLOR_W;
                break;
            case 'U':
                name = BASICS_BY_COLOR_U;
                break;
            case 'B':
                name = BASICS_BY_COLOR_B;
                break;
            case 'R':
                name = BASICS_BY_COLOR_R;
                break;
            default:
                name = BASICS_BY_COLOR_G;
                break;
        }
        List<CardInfo> options = CardRepository.instance.findCards(new CardCriteria().setCodes(sets).name(name).rarities(Rarity.LAND).ignoreSetsWithSnowLands());
        if (options.isEmpty()) {
            options = CardRepository.instance.findCards(new CardCriteria().name(name).rarities(Rarity.LAND).ignoreSetsWithSnowLands());
        }
        if (options.isEmpty()) {
            throw new IllegalStateException("No basic " + name + " in the card database");
        }
        return options.get(rnd.nextInt(options.size()));
    }

    private Dto.GeneratedDeck result(CardInfo commander) {
        Map<String, Dto.DeckEntry> merged = new LinkedHashMap<>();
        for (CardInfo c : picked) {
            merged.merge(c.getName() + "|" + c.getSetCode() + "|" + c.getCardNumber(),
                    new Dto.DeckEntry(c.getName(), c.getSetCode(), c.getCardNumber(), 1, CardSearch.toResult(c)),
                    (a, b) -> new Dto.DeckEntry(a.name(), a.setCode(), a.number(), a.count() + 1, a.card()));
        }
        List<Dto.DeckEntry> side = new ArrayList<>();
        if (commander != null) {
            side.add(new Dto.DeckEntry(commander.getName(), commander.getSetCode(), commander.getCardNumber(), 1, CardSearch.toResult(commander)));
        }
        return new Dto.GeneratedDeck(new ArrayList<>(merged.values()), side, notes);
    }
}
