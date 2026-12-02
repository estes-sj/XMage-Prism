package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import org.apache.log4j.Logger;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.FileTime;
import java.time.Duration;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

/**
 * Where each card printing's picture lives, from Scryfall's Default Cards bulk file, so the picture proxy can fetch
 * {@code cards.scryfall.io} (no rate limit) instead of asking the rate limited API, which only redirects there.
 * <p>
 * The bulk file is read again once a week ({@link WebGateway} checks the age daily and calls {@link #refresh()}) and only the picture addresses
 * are kept, in {@code <imageCache>/scryfall/prints.tsv.gz}. A printing the index does not know (a set newer than the last
 * read) still goes to the API, so a stale index only costs speed. See ADR-002 in the docs.
 */
final class ScryfallPrints {

    private static final Logger logger = Logger.getLogger(ScryfallPrints.class);

    /** Returned by {@link #direct} when the API would answer 404: the printing has no English version. */
    static final String NOT_ENGLISH = "not-english";
    static final Duration MAX_AGE = Duration.ofDays(7);

    private static final String BULK = "https://api.scryfall.com/bulk-data/default-cards";
    private static final String USER_AGENT = "XMageTabletop/1.0 (+https://github.com/estes-sj/xmage-tabletop; weekly bulk data)";
    private static final Pattern CARD_PATH = Pattern.compile("/cards/([^/]+)/([^/]+)(/en)?");
    private static final Set<String> VERSIONS = Set.of("small", "normal", "large");

    /** Picture addresses as Scryfall gives them, normal size; {@code back} is null for one faced cards. */
    record Print(String front, String back, boolean english) {
    }

    private final Path dir;
    // shortcut: the whole index stays in memory (about 120,000 printings, 38 MB), move it to disk if the server runs short of memory
    private volatile Map<String, Print> prints = Map.of();

    ScryfallPrints(Path dir) {
        this.dir = dir;
    }

    static ScryfallPrints fromSettings() {
        ScryfallPrints prints = new ScryfallPrints(Paths.get(System.getProperty("xmage.web.imageCache", "imagecache"), "scryfall"));
        prints.load();
        return prints;
    }

    /** Only for tests. */
    static ScryfallPrints of(Map<String, Print> prints) {
        ScryfallPrints out = new ScryfallPrints(null);
        out.prints = prints;
        return out;
    }

    int size() {
        return prints.size();
    }

    /** How old the index on disk is, MAX_AGE or more when there is none. */
    Duration age() {
        try {
            return Duration.ofMillis(System.currentTimeMillis() - Files.getLastModifiedTime(file()).toMillis());
        } catch (IOException e) {
            return MAX_AGE;
        }
    }

    private Path file() {
        return dir.resolve("prints.tsv.gz");
    }

    private Path stamp() {
        return dir.resolve("updated_at.txt");
    }

    /** Reads the index written by the last refresh, if there is one. */
    void load() {
        if (!Files.isRegularFile(file())) {
            return;
        }
        Map<String, Print> read = new HashMap<>();
        try (BufferedReader in = new BufferedReader(new InputStreamReader(new GZIPInputStream(Files.newInputStream(file())), StandardCharsets.UTF_8))) {
            String line;
            while ((line = in.readLine()) != null) {
                String[] f = line.split("\t", -1);
                if (f.length == 4) {
                    read.put(f[0], new Print(f[1], f[2].isEmpty() ? null : f[2], f[3].equals("1")));
                }
            }
            prints = read;
            logger.info("Scryfall print index: " + read.size() + " printings, " + age().toDays() + " days old");
        } catch (IOException e) {
            logger.warn("could not read the Scryfall print index " + file() + ", pictures go through the API", e);
        }
    }

    /** Reads the bulk file again when Scryfall has a newer one than the index. */
    void refresh() throws IOException, InterruptedException {
        long started = System.currentTimeMillis();
        HttpClient http = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(10)).build();
        HttpResponse<String> meta = ImageProxy.apiSend(http, HttpRequest.newBuilder(URI.create(BULK)).header("User-Agent", USER_AGENT)
                .header("Accept", "application/json").timeout(Duration.ofSeconds(20)).build(), HttpResponse.BodyHandlers.ofString());
        if (meta.statusCode() != 200) {
            throw new IOException("Scryfall bulk data answered " + meta.statusCode());
        }
        JsonNode bulk = Json.MAPPER.readTree(meta.body());
        String updatedAt = bulk.path("updated_at").asText("");
        Files.createDirectories(dir);
        if (!prints.isEmpty() && Files.isRegularFile(stamp()) && Files.readString(stamp()).equals(updatedAt)) {
            Files.setLastModifiedTime(file(), FileTime.fromMillis(System.currentTimeMillis()));
            logger.info("Scryfall print index is current (" + updatedAt + ")");
            return;
        }
        HttpResponse<InputStream> response = http.send(HttpRequest.newBuilder(URI.create(bulk.path("jsonl_download_uri").asText()))
                .header("User-Agent", USER_AGENT).timeout(Duration.ofMinutes(10)).build(), HttpResponse.BodyHandlers.ofInputStream());
        if (response.statusCode() != 200) {
            response.body().close();
            throw new IOException("Scryfall bulk file answered " + response.statusCode());
        }
        Map<String, Print> read = new HashMap<>();
        Path partial = Files.createTempFile(dir, "part-", ".tmp");
        try {
            try (BufferedReader in = new BufferedReader(new InputStreamReader(new GZIPInputStream(response.body()), StandardCharsets.UTF_8));
                 BufferedWriter out = new BufferedWriter(new OutputStreamWriter(new GZIPOutputStream(Files.newOutputStream(partial)), StandardCharsets.UTF_8))) {
                String line;
                while ((line = in.readLine()) != null) {
                    if (line.isBlank()) {
                        continue;
                    }
                    JsonNode card = Json.MAPPER.readTree(line);
                    Print print = print(card);
                    if (print == null) {
                        continue;
                    }
                    String key = key(card.path("set").asText(), card.path("collector_number").asText());
                    read.put(key, print);
                    out.write(key + "\t" + print.front() + "\t" + (print.back() == null ? "" : print.back()) + "\t" + (print.english() ? "1" : "0") + "\n");
                }
            }
            Files.move(partial, file(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(partial);
        }
        Files.writeString(stamp(), updatedAt);
        prints = read;
        logger.info("Scryfall print index: read " + read.size() + " printings (" + updatedAt + ") in " + (System.currentTimeMillis() - started) + " ms");
    }

    /** The picture addresses of one bulk record, null when Scryfall has no real scan of it. */
    static Print print(JsonNode card) {
        String status = card.path("image_status").asText("");
        if (status.equals("missing") || status.equals("placeholder")) {
            return null;
        }
        JsonNode faces = card.path("card_faces");
        String front = card.path("image_uris").path("normal").asText("");
        String back = null;
        if (front.isEmpty() && faces.size() > 1) {
            front = faces.get(0).path("image_uris").path("normal").asText("");
            back = faces.get(1).path("image_uris").path("normal").asText(null);
        }
        return front.isEmpty() ? null : new Print(front, back, card.path("lang").asText("en").equals("en"));
    }

    private static String key(String set, String number) {
        return set.toUpperCase(Locale.ROOT) + "/" + number;
    }

    /**
     * The address to fetch instead of an API picture address the client asked for, {@link #NOT_ENGLISH} when the API
     * would answer 404, or null to ask the API as before.
     */
    String direct(URI address) {
        if (!"api.scryfall.com".equalsIgnoreCase(address.getHost()) || address.getPath() == null) {
            return null;
        }
        Matcher m = CARD_PATH.matcher(address.getPath());
        if (!m.matches()) {
            return null;
        }
        Map<String, String> query = query(address.getRawQuery());
        String version = query.getOrDefault("version", "normal");
        if (!"image".equals(query.get("format")) || !VERSIONS.contains(version)) {
            return null;
        }
        Print print = prints.get(key(m.group(1), m.group(2)));
        if (print == null) {
            return null;
        }
        if (m.group(3) != null && !print.english()) {
            return NOT_ENGLISH;
        }
        String link = "back".equals(query.get("face")) ? print.back() : print.front();
        if (link == null || !link.contains("/normal/")) {
            return null;
        }
        return link.replace("/normal/", "/" + version + "/");
    }

    private static Map<String, String> query(String raw) {
        Map<String, String> out = new HashMap<>();
        if (raw != null) {
            for (String pair : raw.split("&")) {
                int eq = pair.indexOf('=');
                if (eq > 0) {
                    out.put(pair.substring(0, eq), java.net.URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8));
                }
            }
        }
        return out;
    }
}
