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

/**
 * Turns pasted decklist text into the engine's deck structures, using the importers the Swing client uses.
 */
final class DeckSupport {

    private DeckSupport() {
    }

    /**
     * Parses MTGO/plain text ("4 Lightning Bolt", blank line, then sideboard or commander) or MTGA text
     * (with Deck / Commander / Sideboard headers).
     */
    static DeckCardLists parse(String text, List<String> errors) throws IOException {
        String extension = looksLikeMtga(text) ? ".mtga" : ".txt";
        Path file = Files.createTempFile("web-deck-", extension);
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

    static Dto.DeckPreview preview(String text, String deckType) throws IOException {
        List<String> errors = new ArrayList<>();
        DeckCardLists lists = parse(text, errors);
        List<String> validation = new ArrayList<>();
        boolean valid = false;
        if (deckType != null && !deckType.isEmpty()) {
            valid = validate(lists, deckType, validation);
        }
        return new Dto.DeckPreview(entries(lists.getCards()), entries(lists.getSideboard()), errors, validation, valid);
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
            merged.put(key, new Dto.DeckEntry(c.getCardName(), c.getSetCode(), c.getCardNumber(), count));
        }
        return new ArrayList<>(merged.values());
    }
}
