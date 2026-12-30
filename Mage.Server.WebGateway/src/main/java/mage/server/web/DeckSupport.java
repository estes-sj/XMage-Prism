package mage.server.web;

import mage.cards.decks.Deck;
import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
import mage.cards.decks.DeckValidator;
import mage.cards.decks.DeckValidatorError;
import mage.cards.decks.DeckValidatorFactory;
import mage.cards.decks.importer.DeckImporter;
import mage.cards.repository.CardRepository;
import mage.cards.repository.TokenInfo;
import mage.cards.repository.TokenRepository;
import mage.cards.repository.TokenType;
import mage.game.permanent.token.TokenImpl;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Turns pasted decklist text into the engine's deck structures, using the importers the Swing client uses.
 */
final class DeckSupport {

    private DeckSupport() {
    }

    /** the importers the web client may use, each is also the extension the engine picks its importer by */
    static final List<String> IMPORT_FORMATS = List.of("dck", "dec", "txt", "mtga", "cod", "o8d", "mwdeck", "dek", "json");
    private static final int MAX_TEXT = 200_000;
    /** the card-line patterns backtrack on long lines and runs of spaces, no card line comes near this */
    static final int MAX_LINE = 300;
    /** the card database answers one question at a time, so a list is bounded and long ones take turns; a deck has about 100 lines */
    static final int MAX_LINES = 1000;
    private static final int LONG_LIST = 250;
    private static final java.util.concurrent.Semaphore LONG_LISTS = new java.util.concurrent.Semaphore(2);

    /**
     * Parses a decklist in any format the engine imports. `format` is one of IMPORT_FORMATS, or empty to recognise it from
     * the text. The importer is chosen by file extension, so the temp file's extension comes from the allowlist and never
     * from anything the browser sent.
     */
    static DeckCardLists parse(String text, String format, List<String> errors) throws IOException {
        long lines = text.lines().filter(l -> !l.isBlank()).count();
        // a file of another program (JSON, XML) has several lines for each card
        String start = text.stripLeading();
        if (lines > (start.startsWith("{") || start.startsWith("<") ? 10 * MAX_LINES : MAX_LINES)) {
            throw new IllegalArgumentException("The decklist is too long (over " + MAX_LINES + " lines)");
        }
        if (lines <= LONG_LIST) {
            return parseNow(text, format, errors);
        }
        if (!LONG_LISTS.tryAcquire()) {
            throw new IllegalArgumentException("The server is reading other long decklists. Try again in a few seconds.");
        }
        try {
            return parseNow(text, format, errors);
        } finally {
            LONG_LISTS.release();
        }
    }

    private static DeckCardLists parseNow(String text, String format, List<String> errors) throws IOException {
        if (text.length() > MAX_TEXT) {
            throw new IllegalArgumentException("The decklist is too long (over " + MAX_TEXT / 1000 + " KB)");
        }
        text = withoutLayouts(SPACE_RUN.matcher(text).replaceAll(" "));
        int longLine = longLine(text);
        // a JSON or XML file may be one long line: it is imported as it is, the card-line rewrites never apply to it
        boolean structured = text.stripLeading().startsWith("{") || text.stripLeading().startsWith("<");
        if (longLine > 0 && !structured) {
            throw new IllegalArgumentException("Line " + longLine + " is too long (over " + MAX_LINE + " characters)");
        }
        // token choices are not cards; a comment keeps the line numbers and is no blank line (a plain list's sideboard break)
        text = TOKEN_LINE.matcher(text).replaceAll("// token");
        text = MAYBE_LINE.matcher(text).replaceAll("// maybe");
        text = withoutInfo(text);
        if (!structured) {
            text = splitHundreds(text);
        }
        if (longLine == 0) {
            text = frontFaces(text);
        }
        if (text.toLowerCase(Locale.ENGLISH).contains("<!doctype")) {
            throw new IllegalArgumentException("Deck files with a DOCTYPE are not accepted");
        }
        String extension = longLine > 0 ? sniff(text)
                : format != null && IMPORT_FORMATS.contains(format.toLowerCase(Locale.ENGLISH)) ? format.toLowerCase(Locale.ENGLISH) : sniff(trimAll(text));
        if ((extension.equals("txt") || extension.equals("mtga")) && looksLikeSite(text)) {
            text = siteToDck(text);
            extension = "dck";
        }
        // the engine's JSON importer logs a FATAL with a stack trace for anything it cannot parse
        if (extension.equals("json")) {
            boolean object;
            try {
                object = Json.MAPPER.readTree(text).isObject();
            } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
                object = false;
            }
            if (!object) {
                throw new IllegalArgumentException("This deck file is not valid JSON");
            }
        }
        Path file = Files.createTempFile("web-deck-", "." + extension);
        try {
            String body = extension.equals("txt") ? applySections(text)
                    : extension.equals("mtga") ? arenaPrintings(trimAll(text))
                    : extension.equals("dck") ? mixedToDck(text) : text;
            Files.write(file, body.getBytes(StandardCharsets.UTF_8));
            StringBuilder messages = new StringBuilder();
            DeckCardLists lists = DeckImporter.importDeckFromFile(file.toString(), messages, false);
            for (String line : messages.toString().split("\n")) {
                // a name we already know is unknown: only the "can't find card" line that follows matters
                if (!line.trim().isEmpty() && !line.contains("[UNKNOWN:0]")) {
                    errors.add(explain(line.trim()));
                }
            }
            splitCommander(lists);
            return lists;
        } finally {
            Files.deleteIfExists(file);
        }
    }

    /** the Swing client's .dck files list its piles on one LAYOUT line of 1000 characters and more, the web never uses them */
    private static final Pattern LAYOUT_LINE = Pattern.compile("(?m)^LAYOUT [^\\n]*");

    static String withoutLayouts(String text) {
        return LAYOUT_LINE.matcher(text).replaceAll("// layout");
    }

    private static final Pattern SPACE_RUN = Pattern.compile("[ \\t\\x0B\\f\\r]{2,}");

    /** the number of the first line longer than MAX_LINE, 0 when there is none */
    static int longLine(String text) {
        int number = 1;
        int start = 0;
        for (int i = 0; i <= text.length(); i++) {
            if (i == text.length() || text.charAt(i) == '\n') {
                if (i - start > MAX_LINE) {
                    return number;
                }
                number++;
                start = i + 1;
            }
        }
        return 0;
    }

    /** a card line naming both faces: count (and printing), the front, the back, then set, number or marks */
    private static final Pattern TWO_FACES = Pattern.compile("^(\\s*+(?:SB:\\s*+)?\\d++x?\\s++(?:\\[[^\\]]*+\\]\\s*+)?)(.+?)\\s++//\\s++(.+?)(\\s+[(\\[*^].*)?$");

    /**
     * XMage names an adventure, omen or double-faced card by its front face, other sites write both ("Witch Enchanter //
     * Witch-Blessed Meadow"), which every importer reported missing. A line keeps both names when XMage has the card
     * under them (split cards such as "Fire // Ice").
     */
    static String frontFaces(String text) {
        if (!text.contains(" // ")) {
            return text;
        }
        String[] lines = text.split("\\r?\\n", -1);
        CardRepository cards = CardRepository.instance;
        for (int i = 0; i < lines.length; i++) {
            java.util.regex.Matcher m = TWO_FACES.matcher(lines[i]);
            if (!m.matches()) {
                continue;
            }
            String front = m.group(2).trim();
            String both = front + " // " + m.group(3).trim();
            // the repository answers a two-name lookup with the front face's card when no card has both names
            List<mage.cards.repository.CardInfo> found = cards.findCards(both, 1);
            if (!found.isEmpty() && !found.get(0).getName().equals(both)) {
                lines[i] = m.group(1) + front + (m.group(4) == null ? "" : m.group(4));
            }
        }
        return String.join("\n", lines);
    }

    /** a part's name on a line of its own; the card types are MTGGoldfish's headings ("Creatures (16)"), all in the deck */
    private static final Pattern SECTION = Pattern.compile("(?i)^(deck|main|mainboard|main deck|sideboard|side|commanders?|companions?|maybeboard|maybe|considering|tokens?"
            + "|creatures?|planeswalkers?|artifacts?|enchantments?|instants?|sorcery|sorceries|lands?|spells?|battles?|other)\\s*(\\(\\d+\\))?\\s*:?$");
    private static final Pattern NOT_FOUND = Pattern.compile("^Could not find card: '(.*)' at line (\\d+)$");
    /** the same from the .dck reader */
    private static final Pattern DCK_NOT_FOUND = Pattern.compile("^Line (\\d+): ERROR, can't find card \\[(.*)\\]$");

    /**
     * Lists from other sites name their parts on a line of their own ("Deck", "Sideboard", "Commander"), which the text
     * importer reads as cards. Each card line is rewritten under its part: plain for the deck, "SB:" for the sideboard
     * and commander, and dropped for the maybeboard and tokens. Other lines become comments so line numbers stay true.
     */
    static String applySections(String text) {
        String[] lines = text.split("\r?\n", -1);
        for (int i = 0; i < lines.length; i++) {
            lines[i] = trimSiteMarks(lines[i]);
        }
        boolean any = false;
        for (String line : lines) {
            any |= SECTION.matcher(line.trim()).matches();
        }
        if (!any) {
            return String.join("\n", lines);
        }
        StringBuilder out = new StringBuilder();
        String part = "main";
        for (String line : lines) {
            String t = line.trim();
            java.util.regex.Matcher m = SECTION.matcher(t);
            if (m.matches()) {
                String name = m.group(1).toLowerCase(Locale.ENGLISH);
                part = name.startsWith("side") || name.startsWith("command") || name.startsWith("companion") ? "side"
                        : name.startsWith("maybe") || name.equals("considering") || name.startsWith("token") ? "skip" : "main";
                out.append("//").append(t).append('\n');
            } else if (t.isEmpty() || t.startsWith("//")) {
                out.append("//\n");
            } else {
                out.append(part.equals("main") ? t : part.equals("side") ? (t.startsWith("SB:") ? t : "SB: " + t) : "// " + t).append('\n');
            }
        }
        return out.toString();
    }

    /** The Arena importer reads its own section headings, only the marks other sites add are removed. */
    private static String trimAll(String text) {
        String[] lines = text.split("\r?\n", -1);
        for (int i = 0; i < lines.length; i++) {
            lines[i] = trimSiteMarks(lines[i]);
        }
        return String.join("\n", lines);
    }

    private static final Pattern QUANTITY_X = Pattern.compile("^(\\d+)x\\s+");
    private static final Pattern TRAILING_MARKS = Pattern.compile("(\\s+(\\*[A-Za-z]+\\*|\\[[^\\]]*\\]|\\^[^^]*\\^))+\\s*$");

    /** Archidekt writes "1x Name", Moxfield and Archidekt add "*F*" for foils, "[Category]" and "^Tag^" after the card. */
    static String trimSiteMarks(String line) {
        String t = line.trim();
        if (t.startsWith("//") || t.startsWith("#")) {
            return line;
        }
        return TRAILING_MARKS.matcher(QUANTITY_X.matcher(t).replaceFirst("$1 ")).replaceFirst("");
    }

    /** The importer's wording is for the Swing client's log, say what is wrong and what to do about it. */
    private static String explain(String message) {
        java.util.regex.Matcher m = NOT_FOUND.matcher(message);
        java.util.regex.Matcher dck = DCK_NOT_FOUND.matcher(message);
        if (!m.matches() && !dck.matches()) {
            return message;
        }
        if (!m.matches()) {
            m = NOT_FOUND.matcher("Could not find card: '" + dck.group(2) + "' at line " + dck.group(1));
            m.matches();
        }
        String name = m.group(1);
        boolean token = mage.cards.repository.TokenRepository.instance.getAll().stream()
                .anyMatch(t -> t.getName().equalsIgnoreCase(name) || t.getName().equalsIgnoreCase(name + " Token"));
        if (token) {
            return "Line " + m.group(2) + ": '" + name + "' is a token, not a card. It is left out; the game makes tokens itself.";
        }
        return "Line " + m.group(2) + ": '" + name + "' is not in this XMage version. It is either misspelled or too new to have been added yet, so it is left out.";
    }

    static DeckCardLists parse(String text, List<String> errors) throws IOException {
        return parse(text, null, errors);
    }

    /** "4 Lightning Bolt (M11) 149", what the Arena export writes, with or without the Deck header */
    private static final Pattern ARENA_LINE = Pattern.compile("(?m)^\\d+\\s+.+\\s\\([A-Za-z0-9]{2,6}\\)\\s+\\S+\\s*$");

    private static final Pattern DCK_LINE = Pattern.compile("(?m)^(SB:)?\\s*\\d+\\s*\\[[^\\]:]+:[^\\]:]+\\]");

    private static final Pattern PLAIN_LINE = Pattern.compile("^(SB:\\s*)?(\\d+)x?\\s+([^\\[].*)$");

    /**
     * A pasted list where some lines name a printing ("4 [M10:146] Lightning Bolt") and some do not ("13 Forest") is read
     * by the dck importer, which skips plain lines. Plain lines get the engine's preferred printing, and as in a plain
     * list without headings, card lines after the first blank line are the sideboard. Pure dck text is returned as is.
     */
    static String mixedToDck(String text) {
        String[] lines = applySections(text).split("\r?\n", -1);
        boolean mixed = false;
        boolean headings = false;
        for (String line : text.split("\r?\n")) {
            mixed |= PLAIN_LINE.matcher(trimSiteMarks(line)).matches();
            headings |= SECTION.matcher(line.trim()).matches();
        }
        if (!mixed) {
            return text;
        }
        StringBuilder out = new StringBuilder();
        boolean sawCard = false;
        boolean side = false;
        for (String line : lines) {
            String t = line.trim();
            java.util.regex.Matcher plain = PLAIN_LINE.matcher(t);
            if (t.isEmpty()) {
                side |= sawCard && !headings;
            } else if (plain.matches()) {
                mage.cards.repository.CardInfo card = mage.cards.repository.CardRepository.instance.findPreferredCoreExpansionCard(plain.group(3).trim());
                // an unknown set makes the importer report the name as not found instead of skipping the line
                String print = card == null ? "[UNKNOWN:0] " + plain.group(3).trim() : "[" + card.getSetCode() + ":" + card.getCardNumber() + "] " + card.getName();
                t = (side || plain.group(1) != null ? "SB: " : "") + plain.group(2) + " " + print;
                sawCard = true;
            } else if (DCK_LINE.matcher(t).find()) {
                t = side && !t.startsWith("SB:") ? "SB: " + t : t;
                sawCard = true;
            }
            out.append(t).append('\n');
        }
        return out.toString();
    }

    /**
     * "TOKEN: [M21:2] Goblin": the token art chosen in the deck editor, the second Goblin token of Core Set 2021.
     * "TOKEN: [MH3:9] Elephant 3/3": the same, only for the Elephants that are 3/3.
     */
    private static final Pattern TOKEN_LINE = Pattern.compile("(?m)^TOKEN:(?=.{0," + MAX_LINE + "}$)[ \\t]*+\\[([^\\]:\\n]+):(\\d+)\\][ \\t]*+(\\S(?:.*?\\S)?)(?:[ \\t]++([0-9X*+-]+/[0-9X*+-]+))?[ \\t]*+$");

    static List<Dto.TokenPrint> tokens(String text) {
        List<Dto.TokenPrint> out = new ArrayList<>();
        java.util.regex.Matcher m = TOKEN_LINE.matcher(text);
        while (m.find()) {
            out.add(new Dto.TokenPrint(m.group(3), m.group(1), Integer.parseInt(m.group(2)), m.group(4)));
        }
        return out;
    }

    private static final Pattern HUNDREDS = Pattern.compile("(?m)^((?:SB:)?[ \\t]*+)(\\d{3,9})(x?(?:[ \\t]++|(?=\\[))[^\\r\\n]++)$");
    static final int MAX_SAME = 250;

    /** The engine's readers take at most 99 of a card on a line, and the one for named printings drops a longer line without a word. */
    static String splitHundreds(String text) {
        return HUNDREDS.matcher(text).replaceAll(m -> {
            int left = Integer.parseInt(m.group(2));
            if (left > MAX_SAME && !m.group(3).contains("[")) {
                return java.util.regex.Matcher.quoteReplacement(m.group()); // a title such as "2026 Championship", or an amount the reader reports itself
            }
            if (left > MAX_SAME) {
                throw new IllegalArgumentException("A decklist takes at most " + MAX_SAME + " of one card on a line, this one asks for " + left + ".");
            }
            StringBuilder out = new StringBuilder();
            for (; left > 0; left -= 99) {
                out.append(out.length() == 0 ? "" : "\n").append(m.group(1)).append(Math.min(99, left)).append(m.group(3));
            }
            return java.util.regex.Matcher.quoteReplacement(out.toString());
        });
    }

    private static final Pattern INFO_LINE = Pattern.compile("(?m)^((?:SB:)?[ \\t]*+\\d++[ \\t]*+\\[[^\\]\\r\\n]*+\\][^;\\r\\n]*+);;[^\\r\\n]*+");

    /** The export "XMage with card info" writes "4 [M10:146] Lightning Bolt ;; red ;; [Instant] ;; 1": only the card counts here. */
    static String withoutInfo(String text) {
        return INFO_LINE.matcher(text).replaceAll("$1");
    }

    /** "MAYBE: 1 [M21:159] Shock": a card kept beside the deck in the deck editor, never part of a game. */
    private static final Pattern MAYBE_LINE = Pattern.compile("(?m)^MAYBE:[ \\t]*+([^\\r\\n]*+)");

    /** The cards on the MAYBE: lines, as a decklist of their own. */
    static String maybe(String text) {
        StringBuilder out = new StringBuilder();
        java.util.regex.Matcher m = MAYBE_LINE.matcher(text);
        while (m.find()) {
            out.append(m.group(1)).append('\n');
        }
        return out.toString();
    }

    static final int MAX_TOKEN_PRINTS = 50;

    /** The engine uses these token printings for what this player's cards make, until they join with another deck. */
    /** customArt false drops the deck's uploaded art (set CUSTOM): only names in TOKEN_ART_NAMES use it. */
    static void useTokenPrints(String player, String text, boolean customArt) {
        Map<String, TokenInfo> chosen = new LinkedHashMap<>();
        for (Dto.TokenPrint t : tokens(text)) {
            // kept per player name until the server restarts, so a deck's choices are bounded (no deck makes 50 kinds of token)
            if (chosen.size() >= MAX_TOKEN_PRINTS) {
                break;
            }
            if (!customArt && TokenArtStore.SET.equals(t.setCode())) {
                continue;
            }
            // the engine looks for "Name P/T" first, then "Name" (patched TokenImpl.chosenPrint)
            chosen.put(t.pt() == null ? t.name() : t.name() + " " + t.pt(), new TokenInfo(TokenType.TOKEN, t.name(), t.setCode(), t.imageNumber()));
        }
        if (chosen.isEmpty()) {
            TokenImpl.CHOSEN_PRINTS.remove(player);
        } else {
            TokenImpl.CHOSEN_PRINTS.put(player, chosen);
        }
    }

    private static final Map<String, String> TOKEN_PT = new java.util.concurrent.ConcurrentHashMap<>();

    /** The power and toughness a token class makes, "" for a noncreature or a class that cannot be made bare. */
    static String tokenPt(String className) {
        String pt = TOKEN_PT.computeIfAbsent(className, name -> {
            try {
                Object made = Class.forName(name).getConstructor().newInstance();
                if (made instanceof TokenImpl && ((TokenImpl) made).isCreature()) {
                    TokenImpl token = (TokenImpl) made;
                    int power = token.getPower().getValue();
                    int toughness = token.getToughness().getValue();
                    // a token made with its numbers (Inscription of Insight's X/X Illusion) is 0/0 when made bare; a
                    // printed 0/0 (Germ, Construct) has no such constructor
                    if (power == 0 && toughness == 0 && hasIntConstructor(made.getClass())) {
                        return "X/X";
                    }
                    return power + "/" + toughness;
                }
            } catch (ReflectiveOperationException | RuntimeException | LinkageError e) {
                // no bare constructor (a token made with its numbers, like an X/X Ooze): no P/T to show
            }
            return "";
        });
        return pt.isEmpty() ? null : pt;
    }

    private static boolean hasIntConstructor(Class<?> type) {
        for (java.lang.reflect.Constructor<?> constructor : type.getConstructors()) {
            if (constructor.getParameterCount() == 1 && constructor.getParameterTypes()[0] == int.class) {
                return true;
            }
        }
        return false;
    }

    /** Every printing of a token name XMage has art for, newest set first. */
    static List<Dto.TokenPrint> tokenPrints(String name) {
        Map<String, Dto.TokenPrint> byPrint = new LinkedHashMap<>();
        for (TokenInfo t : TokenRepository.instance.getByType(TokenType.TOKEN)) {
            if (t.getName().equals(name)) {
                byPrint.putIfAbsent(t.getSetCode() + "|" + t.getImageNumber(), new Dto.TokenPrint(t.getName(), t.getSetCode(), t.getImageNumber(), tokenPt(t.getFullClassFileName())));
            }
        }
        List<Dto.TokenPrint> out = new ArrayList<>(byPrint.values());
        out.sort(java.util.Comparator.comparing((Dto.TokenPrint t) -> CardSearch.releaseOf(t.setCode())).reversed()
                .thenComparing(Dto.TokenPrint::imageNumber));
        return out;
    }

    /**
     * A line of Archidekt's or Moxfield's text export, every part after the name optional:
     * "1x Name (set) 123 *F* [Category{noDeck}] ^Tag,#color^"
     */
    private static final Pattern SITE_LINE = Pattern.compile(
            "^(SB:\\s*)?(\\d+)x?\\s+(.+?)(?:\\s+\\(([A-Za-z0-9]{2,6})\\)(?:\\s+([^\\s\\[*^]+))?)?(?:\\s+\\*[A-Za-z]+\\*)?(?:\\s+\\[([^\\]]*)\\])?(?:\\s+\\^[^^]*\\^)?\\s*$");
    /** what Arena never writes: a lower case set code, a set code with no number, or a category, foil or tag after the card */
    private static final Pattern SITE_MARK = Pattern.compile(
            "(?m)^(SB:\\s*)?\\d+x?\\s+[^\\[].*?(\\s\\([a-z0-9]{2,6}\\)|\\s\\([A-Za-z0-9]{2,6}\\)\\s*$|\\s\\[[^\\]:\\n]*\\]\\s*(\\^[^^\\n]*\\^)?\\s*$|\\s\\*[A-Za-z]+\\*|\\s\\^[^^\\n]*\\^\\s*$)");

    static boolean looksLikeSite(String text) {
        return SITE_MARK.matcher(text).find();
    }

    /**
     * Archidekt or Moxfield text as .dck lines, one line for one, so line numbers stay true. The printing named by set and
     * number is used when XMage has it, else the card from that set, else the preferred printing; a name XMage lacks
     * stays a plain line (reported missing). A Commander category goes to the sideboard (the commander) as does
     * Sideboard; cards outside the deck ({noDeck}, Maybeboard, Considering) are left out. Headings are then read as in a
     * plain list.
     */
    static String siteToDck(String text) {
        String[] lines = text.split("\\r?\\n", -1);
        for (int i = 0; i < lines.length; i++) {
            java.util.regex.Matcher m = SITE_LINE.matcher(lines[i].trim());
            if (!m.matches()) {
                continue;
            }
            String category = m.group(6) == null ? "" : m.group(6).toLowerCase(Locale.ENGLISH);
            if (category.contains("{nodeck}") || category.startsWith("maybe") || category.startsWith("considering")) {
                lines[i] = "// " + lines[i].trim();
                continue;
            }
            boolean side = m.group(1) != null || category.startsWith("commander") || category.startsWith("sideboard");
            String name = m.group(3).trim();
            mage.cards.repository.CardInfo card = sitePrinting(name, m.group(4), m.group(5));
            lines[i] = (side ? "SB: " : "") + m.group(2) + " "
                    + (card == null ? name : "[" + card.getSetCode() + ":" + card.getCardNumber() + "] " + card.getName());
        }
        return applySections(String.join("\n", lines));
    }

    private static final Pattern ARENA_ROW = Pattern.compile("^(\\d+)\\s+(.+?)\\s+\\(([A-Za-z0-9]{2,6})\\)\\s+(\\S+)\\s*$");

    /**
     * Arena lines whose set and number XMage does not have (a promo or showcase printing) name another printing of the
     * card, as {@link #siteToDck} does, since the Arena importer reports them missing. Blank lines and headings stay,
     * the Arena importer reads its sideboard from them.
     */
    static String arenaPrintings(String text) {
        String[] lines = text.split("\\r?\\n", -1);
        for (int i = 0; i < lines.length; i++) {
            java.util.regex.Matcher m = ARENA_ROW.matcher(lines[i].trim());
            if (!m.matches()) {
                continue;
            }
            String name = m.group(2).trim();
            mage.cards.repository.CardInfo card = sitePrinting(name, m.group(3), m.group(4));
            if (card != null) {
                lines[i] = m.group(1) + " " + card.getName() + " (" + card.getSetCode() + ") " + card.getCardNumber();
            }
        }
        return String.join("\n", lines);
    }

    private static mage.cards.repository.CardInfo sitePrinting(String name, String set, String number) {
        CardRepository cards = CardRepository.instance;
        // XMage names an adventure, omen or double-faced card by its front face
        String front = name.contains(" // ") && cards.findCards(name, 1).isEmpty() ? name.split(" // ")[0].trim() : name;
        String code = set == null ? null : set.toUpperCase(Locale.ENGLISH);
        if (code != null && number != null) {
            mage.cards.repository.CardInfo exact = cards.findCard(code, number);
            if (exact != null && (exact.getName().equals(front) || exact.getName().equals(name))) {
                return exact;
            }
        }
        if (code != null) {
            for (mage.cards.repository.CardInfo c : cards.findCards(front)) {
                if (c.getSetCode().equals(code)) {
                    return c;
                }
            }
        }
        return cards.findPreferredCoreExpansionCard(front);
    }

    /** Which importer a pasted text is for. Anything that does not look like a special format is plain text. */
    static String sniff(String text) {
        String head = text.stripLeading();
        String lower = head.toLowerCase(Locale.ENGLISH);
        if (head.startsWith("{")) {
            return "json";
        }
        if (head.startsWith("<")) {
            if (lower.contains("<cockatrice_deck")) return "cod";
            if (lower.contains("<deck") && lower.contains("<section")) return "o8d";
            return "dek";
        }
        if (looksLikeMtga(text) || ARENA_LINE.matcher(text).find()) {
            return "mtga";
        }
        if (DCK_LINE.matcher(text).find()) {
            return "dck";
        }
        return "txt";
    }

    static Dto.DeckPreview preview(String text, String deckType, String format) throws IOException {
        List<String> errors = new ArrayList<>();
        DeckCardLists lists = parse(text, format, errors);
        List<String> validation = new ArrayList<>();
        boolean valid = false;
        if (deckType != null && !deckType.isEmpty()) {
            valid = validate(lists, deckType, validation);
        }
        List<Dto.Missing> missing = new ArrayList<>(missing(text, errors));
        List<Dto.DeckEntry> maybe = new ArrayList<>();
        String maybeText = maybe(text);
        if (!maybeText.isBlank()) {
            List<String> maybeErrors = new ArrayList<>();
            DeckCardLists considered = parse(maybeText, "dck", maybeErrors);
            maybe.addAll(entries(considered.getCards()));
            // a list of 100 gets its commander split off, which means nothing here
            maybe.addAll(entries(considered.getSideboard()));
            missing.addAll(missing(maybeText, maybeErrors));
        }
        return new Dto.DeckPreview(entries(lists.getCards()), entries(lists.getSideboard()), errors, validation, valid, missing, tokens(text), maybe);
    }

    private static final Pattern MISSING = Pattern.compile("^Line (\\d+): '(.*)' is not in this XMage version\\.");
    private static final Pattern LINE_COUNT = Pattern.compile("^(?:SB:\\s*)?(\\d{1,4})");

    /** the Arena importer quotes the whole line, "1 Name (SET) 123", and gives no line number */
    private static final Pattern MISSING_MTGA = Pattern.compile("^Could not find card for '(\\d{1,4})\\s+(.+?)(?:\\s+\\([A-Za-z0-9]{2,6}\\)(?:\\s+\\S+)?)?'$");
    private static final Pattern MISSING_DCK = Pattern.compile("^Line (\\d+): ERROR, can't find card \\[(.*)\\]$");

    /** The cards the importers could not find (tokens left out), with the number written on their line (1 when it has none). */
    static List<Dto.Missing> missing(String text, List<String> errors) {
        String[] lines = text.split("\r?\n", -1);
        List<Dto.Missing> out = new ArrayList<>();
        for (String error : errors) {
            java.util.regex.Matcher arena = MISSING_MTGA.matcher(error);
            if (arena.matches()) {
                out.add(new Dto.Missing(arena.group(2), 0, Math.max(1, Math.min(99, Integer.parseInt(arena.group(1))))));
                continue;
            }
            java.util.regex.Matcher m = MISSING.matcher(error);
            if (!m.find()) {
                m = MISSING_DCK.matcher(error);
                if (!m.matches()) {
                    continue;
                }
            }
            int line = Integer.parseInt(m.group(1));
            int count = 1;
            if (line >= 1 && line <= lines.length) {
                java.util.regex.Matcher c = LINE_COUNT.matcher(lines[line - 1].trim());
                if (c.find()) {
                    count = Math.max(1, Math.min(99, Integer.parseInt(c.group(1))));
                }
            }
            out.add(new Dto.Missing(m.group(2), line, count));
        }
        return out;
    }

    /**
     * Lists from other sites hold the commander among the 100 cards, the engine keeps it in the sideboard. When nothing is
     * in the sideboard, a 100 card list moves its last legendary creature there. Done where the text is parsed, so the
     * deck check, joining a table and creating one all see the same deck.
     * shortcut: a guess, a deck with several legendary creatures may lose the wrong one, it can be moved back in the editor.
     */
    private static void splitCommander(DeckCardLists lists) {
        List<DeckCardInfo> main = lists.getCards();
        if (!lists.getSideboard().isEmpty() || main.stream().mapToInt(c -> Math.max(1, c.getAmount())).sum() != 100) {
            return;
        }
        for (int i = main.size() - 1; i >= 0; i--) {
            DeckCardInfo c = main.get(i);
            mage.cards.repository.CardInfo info = CardSearch.lookup(c.getCardName(), c.getSetCode(), c.getCardNumber());
            if (info != null && c.getAmount() <= 1 && info.getSupertypes().contains(mage.constants.SuperType.LEGENDARY)
                    && info.getTypes().contains(mage.constants.CardType.CREATURE)) {
                lists.getSideboard().add(main.remove(i));
                return;
            }
        }
    }

    static Dto.DeckPreview preview(String text, String deckType) throws IOException {
        return preview(text, deckType, null);
    }

    /** Whether the deck passes each of the server's deck types, the way the Swing editor's legality panel shows it. */
    static List<Dto.Legality> legality(DeckCardLists lists) {
        // loading the cards is most of the time, so load once and let each deck type check its own copy. Real cards, not the
        // mock ones the deck editor lists: a validator reads abilities (partner, companion) that mock cards do not have
        Map<String, Deck> copies = new java.util.TreeMap<>();
        try {
            Deck loaded = Deck.load(lists, false, false);
            for (String type : DeckValidatorFactory.instance.getDeckTypes()) {
                DeckCardLists own = forType(lists, type);
                copies.put(type, own == lists ? loaded.copy() : Deck.load(own, false, false));
            }
        } catch (Exception e) {
            String message = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
            return new java.util.TreeSet<>(DeckValidatorFactory.instance.getDeckTypes()).stream()
                    .map(type -> new Dto.Legality(type, false, List.of(message))).collect(java.util.stream.Collectors.toList());
        }
        // each type has its own validator and its own copy of the deck. Two of them (Historical and Super Type 2) try the deck
        // against every old standard and take seconds, so the types run side by side and the answer takes as long as the slowest
        return copies.entrySet().stream().parallel().map(entry -> {
            List<String> errors = new ArrayList<>();
            boolean ok = validate(entry.getValue(), entry.getKey(), errors);
            return new Dto.Legality(entry.getKey(), ok, errors);
        }).collect(java.util.stream.Collectors.toList());
    }

    /** The deck written in one of the formats the Swing client exports, as text for the browser to copy or save. */
    static String export(DeckCardLists lists, String format) {
        mage.cards.decks.DeckFormats chosen;
        switch (format == null ? "" : format) {
            case "xmage-info":
                chosen = mage.cards.decks.DeckFormats.XMAGE_INFO;
                break;
            case "mtgo":
                chosen = mage.cards.decks.DeckFormats.MTG_ONLINE;
                break;
            case "arena":
                chosen = mage.cards.decks.DeckFormats.MTG_ARENA;
                break;
            default:
                chosen = mage.cards.decks.DeckFormats.XMAGE;
                break;
        }
        java.io.StringWriter out = new java.io.StringWriter();
        try (java.io.PrintWriter writer = new java.io.PrintWriter(out)) {
            chosen.getExporter().writeDeck(writer, lists);
        }
        return out.toString();
    }

    record DeckLists(String name, List<Dto.DeckEntry> main, List<Dto.DeckEntry> sideboard) {
    }

    /** The deck the engine sends between games: its cards are only set codes and numbers, the names come from the card database. */
    static DeckLists fromView(mage.view.DeckView view) {
        return new DeckLists(view.getName(), entries(cardInfos(view.getCards().values())), entries(cardInfos(view.getSideboard().values())));
    }

    private static List<DeckCardInfo> cardInfos(java.util.Collection<mage.view.SimpleCardView> cards) {
        List<DeckCardInfo> out = new ArrayList<>();
        for (mage.view.SimpleCardView c : cards) {
            mage.cards.repository.CardInfo info = mage.cards.repository.CardRepository.instance.findCard(c.getExpansionSetCode(), c.getCardNumber());
            if (info != null) {
                out.add(new DeckCardInfo(info.getName(), info.getCardNumber(), info.getSetCode(), 1));
            }
        }
        return out;
    }

    static DeckCardLists fromEntries(List<Dto.DeckEntry> main, List<Dto.DeckEntry> sideboard) {
        DeckCardLists lists = new DeckCardLists();
        lists.setCards(infos(main));
        lists.setSideboard(infos(sideboard));
        return lists;
    }

    private static List<DeckCardInfo> infos(List<Dto.DeckEntry> entries) {
        List<DeckCardInfo> out = new ArrayList<>();
        if (entries != null) {
            for (Dto.DeckEntry e : entries) {
                out.add(new DeckCardInfo(e.name(), e.number() == null ? "" : e.number(), e.setCode() == null ? "" : e.setCode(), Math.max(1, e.count())));
            }
        }
        return out;
    }

    /**
     * The deck as the engine wants it for this deck type. The page keeps a leader first in the sideboard, as it does a
     * commander; Tiny Leaders reads it from the deck's name instead, the field of the original client's deck editor.
     * The Highlander formats of 100 cards have no commander and no sideboard: the card splitCommander took goes back.
     */
    static DeckCardLists forType(DeckCardLists lists, String deckType) {
        if (deckType != null && deckType.contains("Highlander") && !deckType.contains("Australian") && lists.getSideboard().size() == 1
                && lists.getCards().stream().mapToInt(c -> Math.max(1, c.getAmount())).sum() == 99) {
            DeckCardLists whole = new DeckCardLists();
            whole.setAuthor(lists.getAuthor());
            whole.setName(lists.getName());
            whole.setCards(new ArrayList<>(lists.getCards()));
            whole.getCards().addAll(lists.getSideboard());
            return whole;
        }
        if (deckType == null || !deckType.contains("Tiny Leaders") || lists.getSideboard().isEmpty()
                || lists.getName() != null && !lists.getName().isEmpty()) {
            return lists;
        }
        DeckCardLists out = new DeckCardLists();
        out.setAuthor(lists.getAuthor());
        out.setName(lists.getSideboard().get(0).getCardName());
        out.setCards(new ArrayList<>(lists.getCards()));
        out.setSideboard(new ArrayList<>(lists.getSideboard().subList(1, lists.getSideboard().size())));
        return out;
    }

    static boolean validate(DeckCardLists lists, String deckType, List<String> out) {
        try {
            return validate(Deck.load(forType(lists, deckType), false, false), deckType, out);
        } catch (Exception e) {
            out.add(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
            return false;
        }
    }

    private static final Map<String, String> TYPE_BY_NAME = new java.util.concurrent.ConcurrentHashMap<>();

    /** A table lists its validator's own name ("Commander"); the factory knows it by its deck type ("Variant Magic - Commander"). */
    static String deckTypeKey(String deckType) {
        if (DeckValidatorFactory.instance.getDeckTypes().contains(deckType)) {
            return deckType;
        }
        return TYPE_BY_NAME.computeIfAbsent(deckType, name -> new java.util.TreeSet<>(DeckValidatorFactory.instance.getDeckTypes()).stream()
                .filter(type -> {
                    DeckValidator v = DeckValidatorFactory.instance.createDeckValidator(type);
                    return v != null && name.equals(v.getName());
                }).findFirst().orElse(name));
    }

    /** The sets a deck type allows, empty when it takes all of them (or nobody knows it). */
    static List<String> legalSets(String deckType) {
        // these two take a deck from any one standard of the past: the last of them
        if (deckType.contains("Type 2")) return List.of("10E", "LRW", "MOR", "SHM", "EVE", "ALA", "CON", "ARB");
        String key = deckTypeKey(deckType);
        return DeckValidatorFactory.instance.getDeckTypes().contains(key)
                && DeckValidatorFactory.instance.createDeckValidator(key) instanceof mage.cards.decks.Constructed c ? c.getSetCodes() : List.of();
    }

    private static boolean validate(Deck deck, String deckType, List<String> out) {
        String key = deckTypeKey(deckType);
        // the factory logs a FATAL with a stack trace for a name it does not know, and a client can send any name
        DeckValidator validator = DeckValidatorFactory.instance.getDeckTypes().contains(key) ? DeckValidatorFactory.instance.createDeckValidator(key) : null;
        if (validator == null) {
            out.add("Unknown deck type: " + deckType);
            return false;
        }
        try {
            boolean ok = validator.validate(deck);
            for (DeckValidatorError error : validator.getErrorsList()) {
                String card = error.getCardName() == null ? "" : error.getCardName() + ": ";
                out.add(card + friendly(error.getMessage()));
            }
            return ok;
        } catch (Exception e) {
            out.add(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
            return false;
        }
    }

    private static final Pattern TOO_MANY = Pattern.compile("^Too many: (\\d+)$");
    private static final Pattern TOO_FEW = Pattern.compile("^Must contain (at least )?(\\d+) cards\\s*: has (only )?(\\d+) cards$");

    private static String friendly(String message) {
        if (message.contains("DECK NAME")) {
            return "put the leader first in the sideboard, a legendary creature or planeswalker of mana value 3 or less";
        }
        java.util.regex.Matcher many = TOO_MANY.matcher(message);
        if (many.matches()) {
            return many.group(1) + " copies, more than this format allows";
        }
        java.util.regex.Matcher size = TOO_FEW.matcher(message);
        if (size.matches()) {
            return "needs " + (size.group(1) == null ? "" : "at least ") + size.group(2) + " cards, has " + size.group(4);
        }
        return message;
    }

    private static boolean looksLikeMtga(String text) {
        for (String line : text.split("\n")) {
            String lower = line.trim().toLowerCase(Locale.ENGLISH);
            if (lower.isEmpty()) {
                continue;
            }
            // only the Arena export's own header; Deck / Commander / Sideboard lines are read by applySections
            return lower.startsWith("about");
        }
        return false;
    }

    private static List<Dto.DeckEntry> entries(List<DeckCardInfo> cards) {
        Map<String, Dto.DeckEntry> merged = new LinkedHashMap<>();
        for (DeckCardInfo c : cards) {
            String key = c.getCardName() + "|" + c.getSetCode() + "|" + c.getCardNumber();
            Dto.DeckEntry old = merged.get(key);
            int count = (old == null ? 0 : old.count()) + Math.max(1, c.getAmount());
            Dto.CardResult card = old != null ? old.card() : null;
            if (card == null) {
                mage.cards.repository.CardInfo info = CardSearch.lookup(c.getCardName(), c.getSetCode(), c.getCardNumber());
                card = info == null ? null : CardSearch.toResult(info);
            }
            merged.put(key, new Dto.DeckEntry(c.getCardName(), c.getSetCode(), c.getCardNumber(), count, card));
        }
        return new ArrayList<>(merged.values());
    }
}
