package mage.server.web;

import mage.cards.decks.Deck;
import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
import mage.cards.decks.DeckValidator;
import mage.cards.decks.DeckValidatorError;
import mage.cards.decks.DeckValidatorFactory;
import mage.cards.decks.importer.DeckImporter;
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

    /**
     * Parses a decklist in any format the engine imports. `format` is one of IMPORT_FORMATS, or empty to recognise it from
     * the text. The importer is chosen by file extension, so the temp file's extension comes from the allowlist and never
     * from anything the browser sent.
     */
    static DeckCardLists parse(String text, String format, List<String> errors) throws IOException {
        if (text.length() > MAX_TEXT) {
            throw new IllegalArgumentException("The decklist is too long (over " + MAX_TEXT / 1000 + " KB)");
        }
        if (text.toLowerCase(Locale.ENGLISH).contains("<!doctype")) {
            throw new IllegalArgumentException("Deck files with a DOCTYPE are not accepted");
        }
        String extension = format != null && IMPORT_FORMATS.contains(format.toLowerCase(Locale.ENGLISH)) ? format.toLowerCase(Locale.ENGLISH) : sniff(text);
        Path file = Files.createTempFile("web-deck-", "." + extension);
        try {
            Files.write(file, text.getBytes(StandardCharsets.UTF_8));
            StringBuilder messages = new StringBuilder();
            DeckCardLists lists = DeckImporter.importDeckFromFile(file.toString(), messages, false);
            for (String line : messages.toString().split("\n")) {
                if (!line.trim().isEmpty()) {
                    errors.add(line.trim());
                }
            }
            return lists;
        } finally {
            Files.deleteIfExists(file);
        }
    }

    static DeckCardLists parse(String text, List<String> errors) throws IOException {
        return parse(text, null, errors);
    }

    /** "4 Lightning Bolt (M11) 149", what the Arena export writes, with or without the Deck header */
    private static final Pattern ARENA_LINE = Pattern.compile("(?m)^\\d+\\s+.+\\s\\([A-Za-z0-9]{2,6}\\)\\s+\\S+\\s*$");

    private static final Pattern DCK_LINE = Pattern.compile("(?m)^(SB:)?\\s*\\d+\\s*\\[[^\\]:]+:[^\\]:]+\\]");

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
        List<Dto.DeckEntry> main = entries(lists.getCards());
        List<Dto.DeckEntry> side = entries(lists.getSideboard());
        splitCommander(main, side);
        return new Dto.DeckPreview(main, side, errors, validation, valid);
    }

    /**
     * Lists from other sites hold the commander among the 100 cards, the engine keeps it in the sideboard. When nothing is
     * in the sideboard, a 100 card list moves its last legendary creature there.
     * shortcut: a guess, a deck with several legendary creatures may lose the wrong one, it can be moved back in the editor.
     */
    private static void splitCommander(List<Dto.DeckEntry> main, List<Dto.DeckEntry> side) {
        if (!side.isEmpty() || main.stream().mapToInt(Dto.DeckEntry::count).sum() != 100) {
            return;
        }
        for (int i = main.size() - 1; i >= 0; i--) {
            Dto.DeckEntry e = main.get(i);
            Dto.CardResult c = e.card();
            if (c != null && c.supertypes().contains("Legendary") && c.types().contains("Creature") && e.count() == 1) {
                side.add(main.remove(i));
                return;
            }
        }
    }

    static Dto.DeckPreview preview(String text, String deckType) throws IOException {
        return preview(text, deckType, null);
    }

    /** Whether the deck passes each of the server's deck types, the way the Swing editor's legality panel shows it. */
    static List<Dto.Legality> legality(DeckCardLists lists) {
        List<Dto.Legality> out = new ArrayList<>();
        for (String type : new java.util.TreeSet<>(DeckValidatorFactory.instance.getDeckTypes())) {
            List<String> errors = new ArrayList<>();
            boolean ok = validate(lists, type, errors);
            out.add(new Dto.Legality(type, ok, errors));
        }
        return out;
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

    static boolean validate(DeckCardLists lists, String deckType, List<String> out) {
        DeckValidator validator = DeckValidatorFactory.instance.createDeckValidator(deckType);
        if (validator == null) {
            out.add("Unknown deck type: " + deckType);
            return false;
        }
        try {
            Deck deck = Deck.load(lists, false);
            boolean ok = validator.validate(deck);
            for (DeckValidatorError error : validator.getErrorsList()) {
                String card = error.getCardName() == null ? "" : error.getCardName() + ": ";
                out.add(card + error.getMessage());
            }
            return ok;
        } catch (Exception e) {
            out.add(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
            return false;
        }
    }

    private static boolean looksLikeMtga(String text) {
        for (String line : text.split("\n")) {
            String lower = line.trim().toLowerCase(Locale.ENGLISH);
            if (lower.isEmpty()) {
                continue;
            }
            return lower.startsWith("deck") || lower.startsWith("commander") || lower.startsWith("about")
                    || lower.startsWith("companion") || lower.startsWith("mainboard");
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
