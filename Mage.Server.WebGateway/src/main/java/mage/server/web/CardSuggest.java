package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.server.web.dto.Dto;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;

/**
 * Stand-ins for a deck card XMage does not have yet. Scryfall says what the card is; a misspelt name is answered with the
 * right one for free; otherwise a small OpenAI model names a few cards that do the same job, and only the ones XMage has
 * are kept. Answers are cached on disk next to the image cache, so each card costs tokens once for every player.
 * The key comes from OPENAI_API_KEY (set in .env, never in the repository); without it only the Scryfall part works.
 */
final class CardSuggest {

    private static final Logger logger = Logger.getLogger(CardSuggest.class);
    private static final String USER_AGENT = "XMageTabletop/1.0 (+https://github.com/estes-sj/xmage-tabletop; deck editor)";
    private static final HttpClient HTTP = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(8)).build();
    static final int MAX_SUGGESTIONS = 3;
    private static final int PER_PLAYER_DAILY = 60;
    private static final String NOT_FOUND = "-";

    private static LocalDate day = LocalDate.now();
    private static int usedToday;
    private static final Map<String, Integer> PLAYER_USE = new ConcurrentHashMap<>();

    private CardSuggest() {
    }

    private static Path dir() {
        Path dir = Paths.get(System.getProperty("xmage.web.imageCache", "imagecache"), "suggest");
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            logger.warn("suggestion cache " + dir + " is not writable", e);
        }
        return dir;
    }

    private static String env(String name, String fallback) {
        String value = System.getenv(name);
        return value == null || value.trim().isEmpty() ? fallback : value.trim();
    }

    /** `colors` are the deck's colour letters (WUBRG), empty for any. `player` is who asks, for the daily share. */
    static Dto.CardSuggestion suggest(String name, String colors, String deckType, String player) throws IOException, InterruptedException {
        String wanted = name == null ? "" : name.trim();
        if (wanted.isEmpty() || wanted.length() > 150) {
            throw new IllegalArgumentException("Give the name of one card");
        }
        String letters = colors == null ? "" : colors.toUpperCase(Locale.ENGLISH).replaceAll("[^WUBRG]", "");
        Dto.ScryfallCard card = scryfall(wanted);
        if (card == null) {
            return new Dto.CardSuggestion(null, List.of(), false, "Scryfall does not know this card either. Check the spelling.");
        }
        // a misspelt name, or the full name of a two faced card, that XMage has under Scryfall's spelling
        CardInfo same = CardRepository.instance.findCard(card.name());
        if (same == null && card.name().contains(" // ")) {
            same = CardRepository.instance.findCard(card.name().substring(0, card.name().indexOf(" // ")));
        }
        if (same != null) {
            return new Dto.CardSuggestion(card, List.of(CardSearch.toResult(same)), true, "");
        }
        if (letters.isEmpty()) {
            // a deck without colours yet: keep to the card's own
            letters = card.manaCost().replaceAll("[^WUBRG]", "").chars().distinct()
                    .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString();
        }
        Path cached = dir().resolve("a-" + sha(card.name() + "|" + letters + "|" + (deckType == null ? "" : deckType)) + ".json");
        List<String> names;
        if (Files.isRegularFile(cached)) {
            names = new ArrayList<>();
            Json.MAPPER.readTree(cached.toFile()).forEach(n -> names.add(n.asText()));
        } else {
            String key = env("OPENAI_API_KEY", "");
            if (key.isEmpty()) {
                return new Dto.CardSuggestion(card, List.of(), false, "Suggestions are not set up on this server.");
            }
            String refusal = take(player);
            if (refusal != null) {
                return new Dto.CardSuggestion(card, List.of(), false, refusal);
            }
            try {
                names = ask(key, card, letters, deckType);
            } catch (IOException e) {
                logger.warn("card suggestion for " + card.name() + " failed: " + e.getMessage());
                return new Dto.CardSuggestion(card, List.of(), false, "Suggestions are not available right now, try again later.");
            }
            write(cached, Json.MAPPER.writeValueAsString(names));
        }
        List<Dto.CardResult> found = pick(names, card.name(), letters, n -> {
            CardInfo info = CardRepository.instance.findCard(n);
            return info == null ? null : CardSearch.toResult(info);
        });
        return new Dto.CardSuggestion(card, found, false, found.isEmpty() ? "No card XMage has came close. Try the deck editor's search." : "");
    }

    /** Counts one paid request against today's server limit and the player's share; the reason it is refused, or null. */
    private static synchronized String take(String player) {
        if (!LocalDate.now().equals(day)) {
            day = LocalDate.now();
            usedToday = 0;
            PLAYER_USE.clear();
        }
        int limit = Integer.parseInt(env("SUGGEST_DAILY_LIMIT", "300"));
        String who = player == null ? "" : player;
        if (usedToday >= limit || PLAYER_USE.getOrDefault(who, 0) >= PER_PLAYER_DAILY) {
            return "Today's suggestions are used up, try again tomorrow.";
        }
        usedToday++;
        PLAYER_USE.merge(who, 1, Integer::sum);
        return null;
    }

    /**
     * The names XMage has, in the model's order, without the card itself and without cards outside the deck's colours.
     * shortcut: colours come from the card's colour and mana cost, not its full colour identity (hybrid or rules text
     * symbols can slip through); the deck check flags those.
     */
    static List<Dto.CardResult> pick(List<String> names, String original, String colors, Function<String, Dto.CardResult> lookup) {
        List<Dto.CardResult> out = new ArrayList<>();
        Set<String> kept = new HashSet<>();
        for (String n : names) {
            if (out.size() >= MAX_SUGGESTIONS) {
                break;
            }
            if (n == null || n.isBlank() || n.trim().equalsIgnoreCase(original)) {
                continue;
            }
            Dto.CardResult c = lookup.apply(n.trim());
            if (c == null || !kept.add(c.name().toLowerCase(Locale.ENGLISH))) {
                continue;
            }
            if (!colors.isEmpty() && !fits(c, colors)) {
                continue;
            }
            out.add(c);
        }
        return out;
    }

    private static boolean fits(Dto.CardResult c, String colors) {
        String own = (c.colors() == null ? "" : c.colors()) + (c.manaCost() == null ? "" : c.manaCost().replaceAll("[^WUBRG]", ""));
        for (char ch : own.toCharArray()) {
            if (colors.indexOf(ch) < 0) {
                return false;
            }
        }
        return true;
    }

    /** The question for the model: kept short, the reply is a few names. */
    static String prompt(Dto.ScryfallCard card, String colors, String deckType) {
        StringBuilder q = new StringBuilder("Card: ").append(card.name());
        if (!card.manaCost().isEmpty()) {
            q.append(' ').append(card.manaCost());
        }
        q.append('\n').append(card.typeLine()).append('\n').append(card.oracleText());
        if (deckType != null && !deckType.isEmpty()) {
            q.append("\nFormat: ").append(deckType);
        }
        if (!colors.isEmpty()) {
            q.append("\nDeck colors: ").append(colors);
        }
        return q.toString();
    }

    private static final String SYSTEM = "You pick Magic: The Gathering cards. Name 8 real cards that fill the same role in a deck as the given card: "
            + "a similar effect, card type and mana value, only in the deck's colors and legal in its format, closest first. Prefer cards printed before 2024. "
            + "Reply only with JSON: {\"cards\":[\"exact English name\", ...]}";

    private static List<String> ask(String key, Dto.ScryfallCard card, String colors, String deckType) throws IOException, InterruptedException {
        ObjectNode body = Json.MAPPER.createObjectNode();
        body.put("model", env("OPENAI_MODEL", "gpt-4.1-mini"));
        body.put("max_tokens", 150);
        body.put("temperature", 0.2);
        body.putObject("response_format").put("type", "json_object");
        ArrayNode messages = body.putArray("messages");
        messages.addObject().put("role", "system").put("content", SYSTEM);
        messages.addObject().put("role", "user").put("content", prompt(card, colors, deckType));
        HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/chat/completions"))
                .header("Authorization", "Bearer " + key)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(15))
                .POST(HttpRequest.BodyPublishers.ofString(Json.MAPPER.writeValueAsString(body)))
                .build();
        HttpResponse<String> response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            String text = response.body() == null ? "" : response.body();
            throw new IOException("OpenAI answered " + response.statusCode() + ": " + text.substring(0, Math.min(200, text.length())));
        }
        JsonNode reply = Json.MAPPER.readTree(response.body());
        logger.info("card suggestion for " + card.name() + " used " + reply.path("usage").path("total_tokens").asInt() + " tokens");
        return names(reply.path("choices").path(0).path("message").path("content").asText(""));
    }

    /** The card names in the model's JSON answer, nothing when it is not the JSON asked for. */
    static List<String> names(String content) {
        List<String> out = new ArrayList<>();
        try {
            JsonNode cards = Json.MAPPER.readTree(content).path("cards");
            cards.forEach(n -> {
                if (n.isTextual() && out.size() < 10) {
                    out.add(n.asText().trim());
                }
            });
        } catch (IOException e) {
            logger.warn("card suggestion reply was not JSON: " + content);
        }
        return out;
    }

    /** Scryfall's fuzzy name search, cached on disk; null when it does not know the name. */
    static Dto.ScryfallCard scryfall(String name) throws IOException, InterruptedException {
        Path cached = dir().resolve("s2-" + sha(name.toLowerCase(Locale.ENGLISH)) + ".json");
        if (Files.isRegularFile(cached)) {
            String text = Files.readString(cached);
            return text.equals(NOT_FOUND) ? null : Json.MAPPER.readValue(text, Dto.ScryfallCard.class);
        }
        HttpResponse<String> response = scryfallGet("https://api.scryfall.com/cards/named?fuzzy=" + URLEncoder.encode(name, StandardCharsets.UTF_8));
        // a 404, or a 400 or 403 for a name it will not read (markup, quotes, SQL-looking text): no such card for this
        // player. Only the answers about the name are kept, a 403 can also be Scryfall turning the server away for a
        // while. 429 is a rate limit, not an answer
        int status = response.statusCode();
        if (status == 404 || status == 400 || status == 422) {
            return null;
        }
        if (status >= 400 && status < 500 && status != 429) {
            return null;
        }
        if (response.statusCode() != 200) {
            throw new IOException("Scryfall answered " + response.statusCode());
        }
        Dto.ScryfallCard card = toCard(Json.MAPPER.readTree(response.body()));
        // only a card's own name is kept: misspellings and unknown names are endless, real names are not
        if (card.name().equalsIgnoreCase(name)) {
            write(cached, Json.MAPPER.writeValueAsString(card));
        }
        return card;
    }

    /** In turn with the picture proxy's requests, see ImageProxy.apiSend. */
    private static HttpResponse<String> scryfallGet(String address) throws IOException, InterruptedException {
        return ImageProxy.apiSend(HTTP, HttpRequest.newBuilder(URI.create(address)).header("User-Agent", USER_AGENT).header("Accept", "application/json")
                .timeout(Duration.ofSeconds(10)).build(), HttpResponse.BodyHandlers.ofString());
    }

    /** Two faced cards keep cost, rules and picture on each face. */
    static Dto.ScryfallCard toCard(JsonNode c) {
        JsonNode faces = c.path("card_faces");
        JsonNode front = faces.isArray() && faces.size() > 0 ? faces.get(0) : c;
        String oracle = c.path("oracle_text").asText("");
        if (oracle.isEmpty() && faces.isArray()) {
            List<String> parts = new ArrayList<>();
            faces.forEach(f -> parts.add(f.path("oracle_text").asText("")));
            oracle = String.join("\n//\n", parts);
        }
        String image = c.path("image_uris").path("normal").asText(front.path("image_uris").path("normal").asText(""));
        return new Dto.ScryfallCard(c.path("name").asText(""), c.path("mana_cost").asText(front.path("mana_cost").asText("")),
                c.path("type_line").asText(""), oracle, image, c.path("scryfall_uri").asText(""),
                c.path("oracle_id").asText(""), c.path("set").asText("") + "/" + c.path("collector_number").asText(""));
    }

    private static void write(Path file, String text) throws IOException {
        Path partial = Files.createTempFile(file.getParent(), "part-", ".tmp");
        try {
            Files.writeString(partial, text);
            Files.move(partial, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(partial);
        }
    }

    private static String sha(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
