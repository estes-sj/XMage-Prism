package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A deck from a link to a deck site, as a list the importer reads ("Deck", "Sideboard" and card lines). Only the sites'
 * own APIs are asked, at addresses built here from the deck's id: the link itself is never fetched, so it cannot point the
 * server anywhere else.
 */
final class DeckLinks {

    private DeckLinks() {
    }

    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    private static final String USER_AGENT = "XMagePrism/1.0 (+https://github.com/estes-sj/xmage-prism; deck import)";
    private static final long MAX_BYTES = 4L * 1024 * 1024;

    private static final Pattern MOXFIELD = Pattern.compile("^https?://(?:www\\.)?moxfield\\.com/decks/([A-Za-z0-9_-]{1,64})(?:[/?#].*)?$");
    private static final Pattern ARCHIDEKT = Pattern.compile("^https?://(?:www\\.)?archidekt\\.com/(?:api/)?decks/(\\d{1,12})(?:[/?#].*)?$");
    /** sites that turn servers away: the player is told how to bring the list over instead */
    private static final Pattern REFUSING = Pattern.compile("^https?://(?:www\\.)?(mtggoldfish\\.com|tappedout\\.net|deckstats\\.net|mtgtop8\\.com|aetherhub\\.com|tcgplayer\\.com)/.*$", Pattern.CASE_INSENSITIVE);

    /** the deck's name and its list */
    static final class Found {
        final String name;
        final String text;

        Found(String name, String text) {
            this.name = name;
            this.text = text;
        }
    }

    static boolean isLink(String text) {
        return text.trim().matches("^https?://\\S+$");
    }

    static Found fetch(String link) throws IOException, InterruptedException {
        String url = link.trim();
        Matcher m = MOXFIELD.matcher(url);
        if (m.matches()) {
            return moxfield(get("https://api2.moxfield.com/v3/decks/all/" + m.group(1)));
        }
        m = ARCHIDEKT.matcher(url);
        if (m.matches()) {
            return archidekt(get("https://archidekt.com/api/decks/" + m.group(1) + "/"));
        }
        m = REFUSING.matcher(url);
        if (m.matches()) {
            throw new IllegalArgumentException(m.group(1).toLowerCase(Locale.ENGLISH) + " does not let other servers read its decks. On the deck's page, copy or download the list as text and paste it here.");
        }
        throw new IllegalArgumentException("Links work from Moxfield and Archidekt. From another site, copy the list as text and paste it here.");
    }

    private static JsonNode get(String url) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(12)).header("User-Agent", USER_AGENT).header("Accept", "application/json").GET().build();
        HttpResponse<InputStream> response = HTTP.send(request, HttpResponse.BodyHandlers.ofInputStream());
        try (InputStream in = response.body()) {
            if (response.statusCode() == 404 || response.statusCode() == 403) {
                throw new IllegalArgumentException("That deck was not found, or it is private.");
            }
            if (response.statusCode() != 200) {
                throw new IllegalArgumentException("The deck site did not answer (" + response.statusCode() + "), try again in a moment.");
            }
            byte[] body = in.readNBytes((int) MAX_BYTES + 1);
            if (body.length > MAX_BYTES) {
                throw new IllegalArgumentException("That deck is too big to import.");
            }
            return Json.MAPPER.readTree(new String(body, StandardCharsets.UTF_8));
        }
    }

    /** Moxfield: boards by name; the commanders, companions, signature spells and sideboard go to the sideboard */
    static Found moxfield(JsonNode deck) {
        StringBuilder main = new StringBuilder();
        StringBuilder side = new StringBuilder();
        JsonNode boards = deck.path("boards");
        for (String board : new String[]{"mainboard", "commanders", "companions", "signatureSpells", "sideboard"}) {
            StringBuilder out = board.equals("mainboard") ? main : side;
            Iterator<Map.Entry<String, JsonNode>> cards = boards.path(board).path("cards").fields();
            while (cards.hasNext()) {
                JsonNode entry = cards.next().getValue();
                JsonNode card = entry.path("card");
                line(out, entry.path("quantity").asInt(1), card.path("name").asText(""), card.path("set").asText(""), card.path("cn").asText(""));
            }
        }
        return new Found(deck.path("name").asText(""), list(main, side));
    }

    /** Archidekt: a card's first category decides, a category left out of the deck (Maybeboard) is skipped */
    static Found archidekt(JsonNode deck) {
        java.util.Set<String> excluded = new java.util.HashSet<>();
        for (JsonNode c : deck.path("categories")) {
            if (!c.path("includedInDeck").asBoolean(true)) {
                excluded.add(c.path("name").asText(""));
            }
        }
        StringBuilder main = new StringBuilder();
        StringBuilder side = new StringBuilder();
        for (JsonNode entry : deck.path("cards")) {
            String category = entry.path("categories").path(0).asText("");
            if (excluded.contains(category)) {
                continue;
            }
            boolean aside = category.equals("Commander") || category.equals("Sideboard") || entry.path("companion").asBoolean(false);
            JsonNode card = entry.path("card");
            line(aside ? side : main, entry.path("quantity").asInt(1), card.path("oracleCard").path("name").asText(""),
                    card.path("edition").path("editioncode").asText(""), card.path("collectorNumber").asText(""));
        }
        return new Found(deck.path("name").asText(""), list(main, side));
    }

    private static final Pattern SET = Pattern.compile("^[A-Za-z0-9]{2,6}$");
    private static final Pattern NUMBER = Pattern.compile("^[A-Za-z0-9★-]{1,10}$");

    /** "1 Name (set) 123", as the sites' own text exports write it, so the printing comes along; the set in lower case marks it as theirs */
    private static void line(StringBuilder out, int count, String name, String set, String number) {
        // one line each, as the importer reads it: no line breaks, brackets or parentheses from the site
        String clean = name.replaceAll("[\\r\\n\\[\\]()]", " ").trim();
        if (clean.isEmpty() || count <= 0) {
            return;
        }
        out.append(Math.min(count, 999)).append(' ').append(clean);
        if (SET.matcher(set).matches() && NUMBER.matcher(number).matches()) {
            out.append(" (").append(set.toLowerCase(Locale.ENGLISH)).append(") ").append(number);
        }
        out.append('\n');
    }

    private static String list(StringBuilder main, StringBuilder side) {
        if (main.length() == 0 && side.length() == 0) {
            throw new IllegalArgumentException("That deck has no cards.");
        }
        return "Deck\n" + main + (side.length() > 0 ? "\nSideboard\n" + side : "");
    }
}
