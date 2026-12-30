package mage.server.web;

import mage.cards.decks.Deck;
import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.server.web.dto.Dto;
import org.apache.log4j.Logger;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Commander decks for the computer players at a chosen bracket: one of the upstream client's Commander precons when one
 * fits the bracket and colours, otherwise a precon or a random deck tuned to it. Tuning takes out what the bracket does
 * not allow (Game Changers over its count, mass land denial, extra turns, and for bracket 1 tutors and fast mana) and for
 * brackets 3 to 5 swaps in Game Changers, and for 5 tutors and fast mana as well, from the deck's colour identity.
 */
final class BotDecks {

    private static final Logger logger = Logger.getLogger(BotDecks.class);
    private static final Path DIR = Path.of(System.getenv().getOrDefault("PRECON_DIR", "/opt/xmage/precons"));

    private static final Path STARTERS = Path.of(System.getenv().getOrDefault("STARTER_DIR", "/opt/xmage/starters"));

    /** strong tutors a bracket 5 deck may add, by name */
    private static final List<String> TUTORS = List.of("Demonic Tutor", "Vampiric Tutor", "Imperial Seal", "Grim Tutor", "Diabolic Intent",
            "Enlightened Tutor", "Idyllic Tutor", "Mystical Tutor", "Personal Tutor", "Merchant Scroll", "Gamble", "Worldly Tutor",
            "Sylvan Tutor", "Green Sun's Zenith", "Finale of Devastation", "Eladamri's Call", "Wishclaw Talisman", "Beseech the Mirror");

    /** fast mana a bracket 5 deck may add, colourless so it fits every deck */
    private static final List<String> FAST_MANA = List.of("Sol Ring", "Mana Vault", "Grim Monolith", "Chrome Mox", "Mox Diamond",
            "Ancient Tomb", "Lotus Petal", "Mox Amber");

    record Precon(String name, String commander, String identity, Brackets.Result result, DeckCardLists lists) {
    }

    /** A bot's deck and what it is, for the lobby's "look at the deck first". */
    record Made(DeckCardLists lists, String name, Brackets.Result result) {
    }

    private static volatile List<Precon> precons;

    private static volatile List<Starter> starters;

    private static final Map<String, List<Starter>> READY = new ConcurrentHashMap<>();

    /** A 60 card deck for new players: `face` is the card that stands for it. */
    record Starter(String name, String face, String colors, DeckCardLists lists) {
    }

    private BotDecks() {
    }

    static List<Precon> precons() {
        List<Precon> loaded = precons;
        if (loaded != null) return loaded;
        synchronized (BotDecks.class) {
            if (precons == null) precons = load();
            return precons;
        }
    }

    /** the upstream client's Duel Decks and Planeswalker decks, for the players' shelf only: the computers' precons are Commander decks */
    static List<Starter> starters() {
        List<Starter> loaded = starters;
        if (loaded != null) return loaded;
        synchronized (BotDecks.class) {
            if (starters == null) starters = loadStarters(STARTERS);
            return starters;
        }
    }

    static List<Starter> loadStarters(Path dir) {
        List<Starter> out = new ArrayList<>();
        int skipped = 0;
        if (!Files.isDirectory(dir)) return out;
        try (Stream<Path> files = Files.walk(dir)) {
            for (Path file : files.filter(f -> f.toString().endsWith(".dck")).sorted().collect(Collectors.toList())) {
                try {
                    DeckCardLists lists = DeckSupport.parse(Files.readString(file), "dck", new ArrayList<>());
                    List<CardInfo> cards = infos(lists.getCards());
                    // a few lists upstream are a card short, and no constructed table takes those
                    if (Deck.load(lists, false, false).getMaindeckCards().size() < 60) {
                        skipped++;
                        continue;
                    }
                    String name = file.getFileName().toString().replaceAll("\\.dck$", "");
                    String pair = file.getParent().getFileName().toString();
                    CardInfo face = cards.stream().max(java.util.Comparator.comparing((CardInfo c) -> c.getTypes().contains(mage.constants.CardType.PLANESWALKER))
                            .thenComparing(c -> c.getRarity().ordinal())).orElseThrow();
                    out.add(new Starter(pair.contains(" vs. ") ? pair + ": " + name : name, face.getName(), identity(cards), lists));
                } catch (Exception e) {
                    skipped++;
                }
            }
        } catch (Exception e) {
            logger.warn("reading the 60 card decks failed", e);
        }
        logger.info("60 card decks: " + out.size() + " loaded, " + skipped + " skipped");
        return Collections.unmodifiableList(out);
    }

    /** The lists of ready-decks.txt as they are written, by format and name; nothing checked yet. */
    static Map<String, Map<String, String>> readyLists() {
        Map<String, Map<String, String>> out = new LinkedHashMap<>();
        try (java.io.InputStream in = BotDecks.class.getResourceAsStream("/ready-decks.txt")) {
            for (String block : ("\n" + new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8)).split("\n== ")) {
                String[] parts = block.split("\n", 2);
                String[] head = parts[0].split(" \\| ");
                if (head.length == 2) out.computeIfAbsent(head[0], f -> new LinkedHashMap<>()).put(head[1], parts[1].strip().replaceAll("\\s*[;\n]\\s*", "\n"));
            }
        } catch (java.io.IOException e) {
            logger.warn("reading the ready-made decks failed", e);
        }
        return out;
    }

    /** The ready-made decks a format's rules take: its own ones, for Freeform the simple duel decks, else any that is legal. */
    static List<Starter> ready(String deckType) {
        return READY.computeIfAbsent(deckType, type -> {
            if (type.contains("Freeform") && !starters().isEmpty()) return starters();
            Map<String, Map<String, String>> all = readyLists();
            // the Legacy decks are the strong ones among all that Vintage takes
            Map<String, String> own = all.get(type.substring(type.indexOf(" - ") + 3).replace("Vintage", "Legacy"));
            List<Starter> out = new ArrayList<>();
            for (Map<String, String> decks : own != null ? List.of(own) : all.values()) {
                decks.forEach((name, text) -> {
                    try {
                        DeckCardLists lists = DeckSupport.parse(text, "", new ArrayList<>());
                        List<String> problems = new ArrayList<>();
                        if (DeckSupport.validate(lists, type, problems)) out.add(new Starter(name, "", identity(infos(lists.getCards())), lists));
                        else if (own != null) logger.warn("ready-made deck " + name + " is not legal for " + type + ": " + problems);
                    } catch (Exception e) {
                        logger.warn("ready-made deck " + name + " did not load", e);
                    }
                });
            }
            return Collections.unmodifiableList(out);
        });
    }

    private static List<Precon> load() {
        List<Precon> out = new ArrayList<>();
        int skipped = 0;
        if (!Files.isDirectory(DIR)) {
            logger.warn("no Commander precons at " + DIR + ", computer decks are random");
            return out;
        }
        try (Stream<Path> files = Files.walk(DIR)) {
            for (Path file : files.filter(f -> f.toString().endsWith(".dck")).sorted().collect(Collectors.toList())) {
                try {
                    DeckCardLists lists = DeckSupport.parse(Files.readString(file), "dck", new ArrayList<>());
                    List<CardInfo> commanders = infos(lists.getSideboard());
                    if (commanders.isEmpty() || commanders.size() > 2 || lists.getCards().isEmpty()) {
                        skipped++;
                        continue;
                    }
                    // a card banned since, or a slip in the upstream list: no Commander table takes it
                    if (!DeckSupport.validate(lists, "Variant Magic - Commander", new ArrayList<>())) {
                        skipped++;
                        continue;
                    }
                    Brackets.Result result = Brackets.classify(Deck.load(lists, false, false));
                    String name = file.getFileName().toString().replaceAll("\\.dck$", "");
                    out.add(new Precon(name, commanders.stream().map(CardInfo::getName).collect(Collectors.joining(" & ")), identity(commanders), result, lists));
                } catch (Exception e) {
                    skipped++;
                }
            }
        } catch (Exception e) {
            logger.warn("reading the Commander precons failed", e);
        }
        logger.info("Commander precons: " + out.size() + " loaded, " + skipped + " skipped; brackets " + out.stream()
                .collect(Collectors.groupingBy(p -> p.result().bracket(), Collectors.counting())));
        return Collections.unmodifiableList(out);
    }

    /** the bracket the classifier reports for a wanted one: it cannot tell 1 from 2 or 4 from 5 */
    private static int shown(int bracket) {
        return bracket <= 2 ? 2 : bracket == 3 ? 3 : 4;
    }

    private static boolean fits(Precon p, int bracket, String colors) {
        if (!colors.isEmpty() && !sameColors(p.identity(), colors)) return false;
        if (bracket == 0) return true;
        if (bracket == 1) return p.result().bracket() == 2 && p.result().tutors().isEmpty() && p.result().fastMana().isEmpty();
        return bracket != 5 && p.result().bracket() == shown(bracket);
    }

    /**
     * A Commander deck for a computer: `source` is "precon" or "random", `bracket` 0 (any) or 1 to 5, `colors` the colour
     * identity wanted (letters from WUBRG) or empty for any. Tries a few times and fails when no deck passes the rules.
     */
    static Made make(String deckType, String source, int bracket, String colors) {
        String wanted = colors == null ? "" : colors.toUpperCase(Locale.ENGLISH).chars().filter(c -> "WUBRG".indexOf(c) >= 0).distinct()
                .mapToObj(Character::toString).collect(Collectors.joining());
        // the ready-made decks and the brackets are for 100 cards from all of Magic
        if (!deckType.contains("Commander") || deckType.contains("Penny Dreadful")) {
            try {
                List<Starter> pool = !"precon".equals(source) || deckType.contains("Momir") ? List.of()
                        : ready(deckType).stream().filter(s -> wanted.isEmpty() || sameColors(s.colors(), wanted)).collect(Collectors.toList());
                if (!pool.isEmpty()) {
                    Starter s = pool.get(ThreadLocalRandom.current().nextInt(pool.size()));
                    ImageProxy.warm(s.lists());
                    return new Made(s.lists(), s.name(), Brackets.classify(Deck.load(s.lists(), false, false)));
                }
                DeckCardLists lists = WebSession.randomDeck(deckType, wanted);
                return new Made(lists, deckType.contains("Momir") ? "Basic lands" : "Random deck", Brackets.classify(Deck.load(lists, false, false)));
            } catch (mage.game.GameException | java.io.IOException e) {
                throw new IllegalStateException("The random deck did not load.", e);
            }
        }
        ThreadLocalRandom rnd = ThreadLocalRandom.current();
        List<String> problems = new ArrayList<>();
        for (int attempt = 0; attempt < 6; attempt++) {
            String name;
            DeckCardLists base;
            List<Precon> pool = precons();
            List<Precon> exact = pool.stream().filter(p -> fits(p, bracket, wanted)).collect(Collectors.toList());
            List<Precon> colored = pool.stream().filter(p -> wanted.isEmpty() || sameColors(p.identity(), wanted)).collect(Collectors.toList());
            // a precon the rules refuse, say for its commander, gives way to a random deck after three tries
            boolean precon = "precon".equals(source) && attempt < 3;
            if (precon && !exact.isEmpty()) {
                Precon p = exact.get(rnd.nextInt(exact.size()));
                name = p.name();
                base = p.lists();
            } else if (precon && !colored.isEmpty()) {
                Precon p = colored.get(rnd.nextInt(colored.size()));
                name = p.name() + " (tuned)";
                base = p.lists();
            } else {
                Dto.GenOptions options = new Dto.GenOptions(wanted.isEmpty() ? "XX" : wanted, "all", 100, true, false, false, false, true, false, 38, 21, 41, "default");
                Dto.GeneratedDeck made = RandomDeck.generate(options);
                name = "Random deck";
                base = DeckSupport.fromEntries(made.main(), made.sideboard());
            }
            DeckCardLists lists = bracket == 0 ? base : tune(base, bracket);
            if (lists == null) continue;
            if (precon) lists = withoutBanned(lists, deckType);
            if (lists != base && !name.contains("(tuned)") && !names(lists).equals(names(base))) name += " (tuned)";
            try {
                Brackets.Result result = Brackets.classify(Deck.load(lists, false, false));
                problems.clear();
                if ((bracket == 0 || result.bracket() == shown(bracket)) && DeckSupport.validate(lists, deckType, problems)) {
                    return new Made(lists, name, result);
                }
            } catch (Exception e) {
                logger.debug("a bot deck did not load", e);
            }
        }
        // the sender's choice cannot be met: a refusal, logged as one line
        throw new IllegalArgumentException("Could not make a bracket " + bracket + " deck" + (wanted.isEmpty() ? "" : " in " + wanted)
                + " that is legal for " + deckType + ", try another bracket or colors." + (problems.isEmpty() ? "" : " (" + problems.get(0) + ")"));
    }

    /** The deck with what the bracket does not allow taken out and, for 3 to 5, what makes it that strong put in. */
    static DeckCardLists tune(DeckCardLists base, int bracket) {
        ThreadLocalRandom rnd = ThreadLocalRandom.current();
        List<CardInfo> commanders = infos(base.getSideboard());
        if (commanders.isEmpty()) return null;
        String identity = identity(commanders);
        List<CardInfo> main = new ArrayList<>();
        for (DeckCardInfo e : base.getCards()) {
            CardInfo info = info(e);
            if (info == null) return null;
            for (int i = 0; i < e.getAmount(); i++) main.add(info);
        }

        int maxGc = bracket <= 2 ? 0 : bracket == 3 ? 3 : Integer.MAX_VALUE;
        int maxTurns = bracket <= 2 ? 0 : bracket == 3 ? 1 : Integer.MAX_VALUE;
        int gc = 0, turns = 0;
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < main.size(); i++) {
            CardInfo c = main.get(i);
            boolean drop = false;
            if (Brackets.isGameChanger(c.getName())) drop = ++gc > maxGc;
            if (Brackets.isExtraTurn(c.getRules())) drop |= ++turns > maxTurns;
            if (bracket <= 3 && Brackets.isLandDenial(c.getName(), c.getRules())) drop = true;
            if (bracket == 1 && (Brackets.isTutor(c.getRules()) || Brackets.isFastMana(c.getName()))) drop = true;
            if (drop) out.add(i);
        }
        // shortcut: a card taken out becomes a basic land of the commander's colours, upgrade to a like-for-like spell if decks feel thin
        for (int i : out) main.set(i, basic(identity, rnd));

        // a card can be on two of the lists (Demonic Tutor, Mana Vault): a set keeps it singleton
        java.util.Set<String> adds = new java.util.LinkedHashSet<>();
        if (bracket == 3 && gc == 0 && turns == 0) adds.addAll(pick(Brackets.GAME_CHANGERS, identity, main, 1 + rnd.nextInt(3)));
        if (bracket == 4) adds.addAll(pick(Brackets.GAME_CHANGERS, identity, main, Math.max(0, 4 + rnd.nextInt(4) - gc)));
        if (bracket == 5) {
            adds.addAll(pick(Brackets.GAME_CHANGERS, identity, main, 15));
            adds.addAll(pick(TUTORS, identity, main, 6));
            adds.addAll(pick(FAST_MANA, identity, main, FAST_MANA.size()));
        }
        // each card put in takes the place of a spell that is not one of these
        List<Integer> spare = new ArrayList<>();
        for (int i = 0; i < main.size(); i++) {
            CardInfo c = main.get(i);
            if (!c.getTypes().contains(mage.constants.CardType.LAND) && !Brackets.isGameChanger(c.getName()) && !Brackets.isTutor(c.getRules()) && !Brackets.isFastMana(c.getName())) spare.add(i);
        }
        Collections.shuffle(spare, rnd);
        List<String> adding = new ArrayList<>(adds);
        for (int k = 0; k < adding.size() && k < spare.size(); k++) {
            CardInfo add = CardRepository.instance.findPreferredCoreExpansionCard(adding.get(k));
            if (add != null) main.set(spare.get(k), add);
        }

        DeckCardLists lists = new DeckCardLists();
        lists.setCards(main.stream().map(c -> new DeckCardInfo(c.getName(), c.getCardNumber(), c.getSetCode(), 1)).collect(Collectors.toList()));
        lists.setSideboard(new ArrayList<>(base.getSideboard()));
        return lists;
    }

    /** up to `count` cards from the names, in the colour identity, in the card database and not in the deck yet */
    private static List<String> pick(Iterable<String> names, String identity, List<CardInfo> deck, int count) {
        Set<String> have = deck.stream().map(c -> c.getName().toLowerCase(Locale.ENGLISH)).collect(Collectors.toCollection(HashSet::new));
        List<String> fit = new ArrayList<>();
        for (String n : names) {
            if (have.contains(n.toLowerCase(Locale.ENGLISH))) continue;
            CardInfo c = CardRepository.instance.findPreferredCoreExpansionCard(n);
            if (c != null && within(RandomDeck.identity(c), identity)) fit.add(c.getName());
        }
        Collections.shuffle(fit, ThreadLocalRandom.current());
        return fit.subList(0, Math.min(count, fit.size()));
    }

    /** The deck with a basic land for every card the format bans, such as the Sol Ring of every precon in Duel Commander. */
    private static DeckCardLists withoutBanned(DeckCardLists lists, String deckType) {
        List<String> problems = new ArrayList<>();
        if (DeckSupport.validate(lists, deckType, problems)) return lists;
        String identity = identity(infos(lists.getSideboard()));
        DeckCardLists out = new DeckCardLists();
        out.setSideboard(lists.getSideboard());
        out.setCards(lists.getCards().stream().map(e -> {
            if (!problems.contains(e.getCardName() + ": Banned")) return e;
            CardInfo land = basic(identity, ThreadLocalRandom.current());
            return new DeckCardInfo(land.getName(), land.getCardNumber(), land.getSetCode(), e.getAmount());
        }).collect(Collectors.toList()));
        return out;
    }

    private static CardInfo basic(String identity, ThreadLocalRandom rnd) {
        String names = identity.isEmpty() ? "C" : identity;
        char color = names.charAt(rnd.nextInt(names.length()));
        String land = switch (color) {
            case 'W' -> "Plains";
            case 'U' -> "Island";
            case 'B' -> "Swamp";
            case 'R' -> "Mountain";
            case 'G' -> "Forest";
            default -> "Wastes";
        };
        return CardRepository.instance.findPreferredCoreExpansionCard(land);
    }

    /** the deck's card names, each copy once, sorted: to tell whether tuning changed it */
    private static List<String> names(DeckCardLists lists) {
        List<String> out = new ArrayList<>();
        for (DeckCardInfo e : lists.getCards()) for (int i = 0; i < e.getAmount(); i++) out.add(e.getCardName());
        Collections.sort(out);
        return out;
    }

    private static CardInfo info(DeckCardInfo e) {
        CardInfo c = e.getSetCode() == null ? null : CardRepository.instance.findCard(e.getSetCode(), e.getCardNumber());
        return c != null ? c : CardRepository.instance.findPreferredCoreExpansionCard(e.getCardName());
    }

    private static List<CardInfo> infos(List<DeckCardInfo> entries) {
        List<CardInfo> out = new ArrayList<>();
        for (DeckCardInfo e : entries) {
            CardInfo c = info(e);
            if (c != null) out.add(c);
        }
        return out;
    }

    private static String identity(List<CardInfo> commanders) {
        StringBuilder out = new StringBuilder();
        for (CardInfo c : commanders) {
            for (char ch : RandomDeck.identity(c).toCharArray()) {
                if (out.indexOf(String.valueOf(ch)) < 0) out.append(ch);
            }
        }
        return out.toString();
    }

    private static boolean within(String colors, String identity) {
        return colors.chars().allMatch(ch -> identity.indexOf(ch) >= 0);
    }

    private static boolean sameColors(String a, String b) {
        return a.length() == b.length() && within(a, b);
    }
}
