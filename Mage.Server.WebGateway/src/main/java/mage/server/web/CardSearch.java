package mage.server.web;

import mage.cards.decks.CardNameUtil;
import mage.cards.repository.CardCriteria;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.cards.repository.DatabaseUtils;
import mage.cards.repository.ExpansionInfo;
import mage.cards.repository.ExpansionRepository;
import mage.constants.CardType;
import mage.constants.Rarity;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.ObjectColor;
import mage.server.web.dto.Dto;
import org.apache.log4j.Logger;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * The card database as the deck editor needs it: mapping engine cards to the wire, searching, listing sets.
 */
final class CardSearch {

    private static final Logger logger = Logger.getLogger(CardSearch.class);

    /** the most rows pulled from the database before the filters the database cannot do are applied */
    private static final int FETCH_CAP = 6000;
    static final int MAX_PAGE = 200;

    private CardSearch() {
    }

    static Dto.CardResult toResult(CardInfo c) {
        List<String> types = c.getTypes().stream().map(CardType::toString).collect(Collectors.toList());
        List<String> subtypes = new ArrayList<>();
        for (SubType s : c.getSubTypes()) {
            subtypes.add(s.toString());
        }
        List<String> supertypes = c.getSupertypes().stream().map(SuperType::toString).collect(Collectors.toList());
        String cost = String.join("", c.getManaCosts(CardInfo.ManaCostSide.LEFT));
        return new Dto.CardResult(c.getName(), c.getSetCode(), c.getCardNumber(), cost, c.getManaValue(), types, subtypes, supertypes,
                colorLetters(c.getColor()), c.getRarity() == null ? "" : c.getRarity().toString(),
                c.getPower(), c.getToughness(), c.getStartingLoyalty(), c.getRules(), printCount(c.getName()));
    }

    /** printings per card name, the card database only changes with a server update */
    private static final Map<String, Integer> PRINT_COUNTS = new ConcurrentHashMap<>();

    private static int printCount(String name) {
        return PRINT_COUNTS.computeIfAbsent(name, n -> prints(n).size());
    }

    /** Every printing of a card, newest set first, as the deck editor's print picker shows them. */
    static List<CardInfo> prints(String name) {
        Map<String, CardInfo> byPrint = new LinkedHashMap<>();
        for (CardInfo c : CardRepository.instance.findCards(name)) {
            byPrint.putIfAbsent(c.getSetCode() + "|" + c.getCardNumber(), c);
        }
        Map<String, Date> released = new HashMap<>();
        List<CardInfo> out = new ArrayList<>(byPrint.values());
        out.sort(Comparator.comparing((CardInfo c) -> released.computeIfAbsent(c.getSetCode(), CardSearch::releaseOf)).reversed()
                .thenComparing(CardInfo::getCardNumber));
        return out;
    }

    static Date releaseOf(String setCode) {
        ExpansionInfo set = ExpansionRepository.instance.getSetByCode(setCode);
        return set == null || set.getReleaseDate() == null ? new Date(0) : set.getReleaseDate();
    }

    static String colorLetters(ObjectColor color) {
        StringBuilder sb = new StringBuilder();
        if (color.isWhite()) sb.append('W');
        if (color.isBlue()) sb.append('U');
        if (color.isBlack()) sb.append('B');
        if (color.isRed()) sb.append('R');
        if (color.isGreen()) sb.append('G');
        return sb.toString();
    }

    /** The card for a deck line: the exact printing when it is known, else the engine's preferred one. */
    static CardInfo lookup(String name, String setCode, String number) {
        CardInfo card = null;
        if (setCode != null && !setCode.isEmpty() && number != null && !number.isEmpty()) {
            card = CardRepository.instance.findCard(setCode, number);
        }
        return card != null && card.getName().equals(name) ? card : CardRepository.instance.findPreferredCoreExpansionCard(name);
    }

    static Dto.CardSearchResult search(Dto.CardQuery q) {
        if (q == null) {
            throw new IllegalArgumentException("A card search needs a query");
        }
        int limit = Math.max(1, Math.min(q.limit() <= 0 ? 60 : q.limit(), MAX_PAGE));
        int offset = Math.max(0, q.offset());
        // a phone's keyboard writes curly quotes, and the engine's names have neither those nor accents
        String text = q.text() == null ? "" : CardNameUtil.normalizeCardName(q.text()).trim();
        boolean anyField = !q.inNames() && !q.inTypes() && !q.inRules();
        boolean inNames = q.inNames() || anyField;
        boolean inRules = q.inRules() || anyField;
        boolean inTypes = q.inTypes() || anyField;

        if (!SEARCHES.tryAcquire()) {
            try {
                if (!SEARCHES.tryAcquire(WAIT_SECONDS, TimeUnit.SECONDS)) {
                    throw new IllegalArgumentException("The card search is busy. Try again in a few seconds.");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalArgumentException("The card search is busy. Try again in a few seconds.");
            }
        }
        try {
            List<CardInfo> filtered = text.isEmpty() && q.manaValueMin() == null && q.manaValueMax() == null && allowed(q) == null ? null : byName(q, text.toLowerCase(Locale.ENGLISH), inNames, inRules, inTypes, offset + limit);
            if (filtered == null) {
                filtered = filter(q, scan(q, text, inNames, inRules, inTypes));
            }
            filtered.sort((a, b) -> a.getName().compareToIgnoreCase(b.getName()));
            boolean more = filtered.size() > offset + limit;
            List<Dto.CardResult> page = filtered.stream().skip(offset).limit(limit).map(CardSearch::toResult).collect(Collectors.toList());
            return new Dto.CardSearchResult(page, more);
        } finally {
            SEARCHES.release();
        }
    }

    /** the database answers one question at a time and a search can hold thousands of cards: the rest wait their turn */
    private static final Semaphore SEARCHES = new Semaphore(3, true);
    private static final int WAIT_SECONDS = 10;

    /** the most cards read one by one before the whole database is searched instead */
    private static final int MAX_LOOKUPS = 1000;

    /** What a text search looks at, once for each card name and in lower case: reading it from the database takes a second. */
    record Words(String name, String lower, String rules, String types, int manaValue, String identity, boolean twoFaced) {
        boolean has(String text, boolean inNames, boolean inRules, boolean inTypes) {
            return inNames && lower.contains(text) || inRules && rules.contains(text) || inTypes && types.contains(text);
        }
    }

    private static Map<String, Words> words;

    /** Every card's words in the order of their names; empty when the database could not be read, then each search scans it. */
    private static synchronized Map<String, Words> words() {
        if (words == null) {
            Map<String, Words> all = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
            try (Connection db = DriverManager.getConnection(DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_CARDS, true));
                 Statement ask = db.createStatement();
                 ResultSet row = ask.executeQuery("select name, rules, supertypes, types, subtypes, manaValue, manaCosts, white, blue, black, red, green, doubleFacedSecondSideName from card")) {
                while (row.next()) {
                    String name = row.getString(1);
                    if (!all.containsKey(name)) {
                        all.put(name, new Words(name, name.toLowerCase(Locale.ENGLISH), row.getString(2).toLowerCase(Locale.ENGLISH),
                                (row.getString(3) + row.getString(4) + row.getString(5)).replace("@@@", " ").toLowerCase(Locale.ENGLISH),
                                row.getInt(6), identity(row), row.getString(13) != null && !row.getString(13).isEmpty()));
                    }
                }
            } catch (SQLException e) {
                logger.warn("the card names could not be read, searches will be slow", e);
                all.clear();
            }
            words = java.util.Collections.unmodifiableMap(all);
        }
        return words;
    }

    /** The colors of a card and of every symbol in its cost and text; reminder text does not count, but it is all a basic land has. */
    private static String identity(ResultSet row) throws SQLException {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < 5; i++) {
            if (row.getBoolean(8 + i)) out.append("WUBRG".charAt(i));
        }
        String rules = row.getString(4).contains("LAND") ? row.getString(2) : row.getString(2).replaceAll("<i>\\(.*?\\)</i>", "");
        return out + symbols(row.getString(7) + rules);
    }

    private static final java.util.regex.Pattern SYMBOL = java.util.regex.Pattern.compile("\\{([^}]+)}");

    static String symbols(String text) {
        return SYMBOL.matcher(text).results().map(m -> m.group(1).replaceAll("[^WUBRG]", "")).collect(Collectors.joining());
    }

    /** Whether the card's mana value and colors are among those asked for; a name the index does not know passes. */
    private static boolean suits(Dto.CardQuery q, Words w, String allowed) {
        return w == null || (q.manaValueMin() == null || w.manaValue >= q.manaValueMin()) && (q.manaValueMax() == null || w.manaValue <= q.manaValueMax())
                && (allowed == null || within(w.identity, allowed) && (!w.twoFaced || within(backs(w.name), allowed)));
    }

    private static boolean within(String identity, String allowed) {
        return identity.chars().allMatch(c -> allowed.indexOf(c) >= 0);
    }

    private static final Map<String, String> BACKS = new ConcurrentHashMap<>();

    /** The identity of a card with a back. The database does not hold backs, so the card itself is asked, once. */
    private static String backs(String name) {
        return BACKS.computeIfAbsent(name, n -> {
            CardInfo info = CardRepository.instance.findCard(n);
            mage.cards.Card card = info == null ? null : info.createCard();
            return card == null ? "" : symbols(card.getColorIdentity().toString());
        });
    }

    /** the colors of the commanders the cards must fit, null when none are given */
    private static String allowed(Dto.CardQuery q) {
        if (q.fits() == null || q.fits().isEmpty()) return null;
        return q.fits().stream().limit(4).map(n -> words().get(n)).filter(java.util.Objects::nonNull).map(w -> w.identity + (w.twoFaced ? backs(w.name) : "")).collect(Collectors.joining());
    }

    static void warm() {
        words();
    }

    /** The first `wanted` cards with the text and one more, in the order of their names; null when too many would have to be read. */
    private static List<CardInfo> byName(Dto.CardQuery q, String text, boolean inNames, boolean inRules, boolean inTypes, int wanted) {
        Map<String, Words> all = words();
        String allowed = allowed(q);
        if (all.isEmpty() || q.prismOnly()) {
            return null;
        }
        List<CardInfo> out = new ArrayList<>();
        int lookups = 0;
        for (Words w : all.values()) {
            if (!w.has(text, inNames, inRules, inTypes) || !suits(q, w, allowed)) {
                continue;
            }
            if (++lookups > MAX_LOOKUPS) {
                return null;
            }
            out.addAll(filter(q, fetch(base(q).name(w.name()), 0)));
            if (out.size() > wanted) {
                break;
            }
        }
        return out;
    }

    private static List<CardInfo> scan(Dto.CardQuery q, String text, boolean inNames, boolean inRules, boolean inTypes) {
        if (text.isEmpty()) {
            return searchRows(q, base(q));
        }
        // the database can only AND its clauses, so each field is its own query and the rows are merged
        Map<String, CardInfo> merged = new LinkedHashMap<>();
        if (inNames) {
            CardCriteria byName = base(q).nameContains(text);
            searchRows(q, byName).forEach(c -> merged.putIfAbsent(c.getSetCode() + "|" + c.getCardNumber(), c));
        }
        if (inRules) {
            CardCriteria byRules = base(q).rules(text);
            searchRows(q, byRules).forEach(c -> merged.putIfAbsent(c.getSetCode() + "|" + c.getCardNumber(), c));
        }
        if (inTypes) {
            String lower = text.toLowerCase(Locale.ENGLISH);
            searchRows(q, base(q)).stream()
                    .filter(c -> typeLine(c).contains(lower))
                    .forEach(c -> merged.putIfAbsent(c.getSetCode() + "|" + c.getCardNumber(), c));
        }
        return new ArrayList<>(merged.values());
    }

    private static List<CardInfo> filter(Dto.CardQuery q, List<CardInfo> rows) {
        List<CardInfo> filtered = new ArrayList<>();
        Map<String, Boolean> seen = new LinkedHashMap<>();
        String colors = q.colors() == null ? "" : q.colors().toUpperCase(Locale.ENGLISH);
        String allowed = allowed(q);
        for (CardInfo c : rows) {
            if (!suits(q, words().get(c.getName()), allowed)) {
                continue;
            }
            if (!colors.isEmpty() && !matchesColors(c, colors)) {
                continue;
            }
            if (q.unique() && seen.putIfAbsent(c.getName(), true) != null) {
                continue;
            }
            filtered.add(c);
        }
        return filtered;
    }

    private static List<CardInfo> searchRows(Dto.CardQuery q, CardCriteria criteria) {
        if (!q.prismOnly()) return fetch(criteria, 0);
        // Restrict before the database row cap, even for a blank search.
        List<CardInfo> rows = new ArrayList<>();
        for (String name : Dto.PRISM) {
            rows.addAll(fetch(criteria.name(name), 0));
        }
        return rows;
    }

    private static CardCriteria base(Dto.CardQuery q) {
        CardCriteria criteria = new CardCriteria();
        if (q.sets() != null && !q.sets().isEmpty()) {
            criteria.setCodes(q.sets());
        }
        if (q.rarities() != null && !q.rarities().isEmpty()) {
            List<Rarity> rarities = new ArrayList<>();
            for (String name : q.rarities()) {
                try {
                    rarities.add(Rarity.valueOf(name.toUpperCase(Locale.ENGLISH)));
                } catch (IllegalArgumentException ignored) {
                    // an unknown rarity name filters nothing
                }
            }
            criteria.rarities(rarities.toArray(new Rarity[0]));
        }
        if (q.types() != null && !q.types().isEmpty()) {
            List<CardType> types = new ArrayList<>();
            for (String name : q.types()) {
                try {
                    types.add(CardType.valueOf(name.toUpperCase(Locale.ENGLISH)));
                } catch (IllegalArgumentException ignored) {
                    // an unknown type filters nothing
                }
            }
            criteria.types(types.toArray(new CardType[0]));
        }
        if (q.manaValueMin() != null && q.manaValueMax() != null && q.manaValueMin().equals(q.manaValueMax())) {
            criteria.manaValue(q.manaValueMin());
        }
        return criteria;
    }

    private static List<CardInfo> fetch(CardCriteria criteria, long start) {
        criteria.start(start);
        criteria.count((long) FETCH_CAP);
        return CardRepository.instance.findCards(criteria);
    }

    private static boolean matchesColors(CardInfo c, String wanted) {
        String have = colorLetters(c.getColor());
        if (have.isEmpty()) {
            return wanted.indexOf('C') >= 0;
        }
        for (char w : wanted.toCharArray()) {
            if (have.indexOf(w) >= 0) {
                return true;
            }
        }
        return false;
    }

    private static String typeLine(CardInfo c) {
        StringBuilder sb = new StringBuilder();
        c.getSupertypes().forEach(s -> sb.append(s.toString()).append(' '));
        c.getTypes().forEach(t -> sb.append(t.toString()).append(' '));
        c.getSubTypes().forEach(s -> sb.append(s.toString()).append(' '));
        return sb.toString().toLowerCase(Locale.ENGLISH);
    }

    static List<Dto.SetInfo> sets() {
        SimpleDateFormat day = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        List<Dto.SetInfo> out = new ArrayList<>();
        for (ExpansionInfo e : ExpansionRepository.instance.getAll()) {
            out.add(new Dto.SetInfo(e.getCode(), e.getName(), e.getType() == null ? "" : e.getType().toString(),
                    e.getBlockName() == null ? "" : e.getBlockName(), e.getReleaseDate() == null ? "" : day.format(e.getReleaseDate())));
        }
        out.sort((a, b) -> b.released().compareTo(a.released()));
        return out;
    }
}
