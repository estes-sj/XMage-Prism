package mage.server.web;

import io.javalin.http.Context;
import org.apache.log4j.Logger;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Fetches card images and mana symbols from Scryfall for the browser, once, and keeps them on disk.
 * <p>
 * The browser asks for {@code /img?u=<scryfall address>}. Scryfall's API allows about ten requests a second, a board with
 * sixty cards would exceed that on its first view, so the gateway spaces its requests, identifies itself as Scryfall asks,
 * honours Retry-After, and never fetches the same image twice. Only Scryfall's own hosts are accepted, so this cannot be
 * used to reach anything else.
 * <p>
 * When {@link ScryfallPrints} knows the printing, the picture is fetched from {@code cards.scryfall.io} directly, which has
 * no rate limit, a few at a time. Only printings it does not know go through the API. Either way the image is kept under
 * the address the browser asked for.
 */
final class ImageProxy {

    private static final Logger logger = Logger.getLogger(ImageProxy.class);

    private static final Set<String> HOSTS = Set.of("api.scryfall.com", "cards.scryfall.io", "svgs.scryfall.io", "c1.scryfall.com", "img.scryfall.com", "backs.scryfall.io");
    private static final long MIN_GAP_MS = 120;
    private static final int DIRECT_AT_ONCE = 6;
    private static final long NOT_FOUND_MEMORY_MS = 10 * 60 * 1000;
    private static final long MAX_BYTES = 8L * 1024 * 1024;
    private static final String USER_AGENT = "XMageTabletop/1.0 (+https://github.com/estes-sj/xmage-tabletop; image cache)";

    // every request to Scryfall's API from this server, pictures and card names, takes turns here
    private static final ReentrantLock API = new ReentrantLock(true);
    private static long lastApiRequest;

    private final Path dir;
    private final ScryfallPrints prints;
    private final HttpClient http = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(8)).build();
    private final Semaphore direct = new Semaphore(DIRECT_AT_ONCE, true);
    private final ConcurrentHashMap<Path, Object> fetching = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> notFound = new ConcurrentHashMap<>();

    ImageProxy(Path dir, ScryfallPrints prints) {
        this.dir = dir;
        this.prints = prints;
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            logger.warn("image cache directory " + dir + " is not writable, images will be fetched every time", e);
        }
    }

    static ImageProxy fromSettings(ScryfallPrints prints) {
        return new ImageProxy(Paths.get(System.getProperty("xmage.web.imageCache", "imagecache")), prints);
    }

    /** Only https addresses on Scryfall's hosts. */
    static boolean allowed(String address) {
        try {
            URI uri = URI.create(address);
            return "https".equals(uri.getScheme()) && uri.getHost() != null && HOSTS.contains(uri.getHost().toLowerCase(Locale.ROOT)) && uri.getUserInfo() == null
                    && (uri.getPort() == -1 || uri.getPort() == 443);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    void handle(Context ctx) {
        String address = ctx.queryParam("u");
        if (address == null || !allowed(address)) {
            ctx.status(400).result("not an image address we serve");
            return;
        }
        Long missing = notFound.get(address);
        if (missing != null && System.currentTimeMillis() - missing < NOT_FOUND_MEMORY_MS) {
            ctx.status(404);
            return;
        }
        try {
            Path file = dir.resolve(key(address));
            Path type = dir.resolve(key(address) + ".type");
            if (!Files.isRegularFile(file) || !Files.isRegularFile(type)) {
                String upstream = prints.direct(URI.create(address));
                if (ScryfallPrints.NOT_ENGLISH.equals(upstream) || !fetchOrRetry(upstream == null ? address : upstream, file, type)) {
                    notFound.put(address, System.currentTimeMillis());
                    ctx.status(404);
                    return;
                }
            }
            ctx.header("Cache-Control", "public, max-age=31536000, immutable");
            // mana symbols are SVG: opened directly, they must not run script on this origin
            ctx.header("X-Content-Type-Options", "nosniff");
            ctx.header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
            ctx.contentType(new String(Files.readAllBytes(type), StandardCharsets.UTF_8));
            ctx.result(Files.newInputStream(file));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            ctx.status(503);
        } catch (Exception e) {
            logger.warn("image " + address + " failed: " + e);
            ctx.status(502);
        }
    }

    /** A connection Scryfall drops in the middle ("EOF reached while reading") is tried once more before the page is told. */
    private boolean fetchOrRetry(String address, Path file, Path type) throws IOException, InterruptedException {
        try {
            return fetch(address, file, type);
        } catch (IOException e) {
            Thread.sleep(300);
            return fetch(address, file, type);
        }
    }

    /** Downloads one image and writes it atomically. Returns false for "not there". */
    private boolean fetch(String address, Path file, Path type) throws IOException, InterruptedException {
        boolean api = URI.create(address).getHost().equalsIgnoreCase("api.scryfall.com");
        Object turn = fetching.computeIfAbsent(file, k -> new Object());
        try {
            synchronized (turn) {
                // another request for the same image may have finished while this one waited
                if (Files.isRegularFile(file) && Files.isRegularFile(type)) {
                    return true;
                }
                if (api) {
                    API.lockInterruptibly();
                } else {
                    direct.acquire();
                }
                try {
                    return download(address, api, file, type);
                } finally {
                    if (api) {
                        API.unlock();
                    } else {
                        direct.release();
                    }
                }
            }
        } finally {
            fetching.remove(file, turn);
        }
    }

    private boolean download(String address, boolean api, Path file, Path type) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(URI.create(address))
                .header("User-Agent", USER_AGENT)
                .header("Accept", "image/*,*/*;q=0.8")
                .timeout(Duration.ofSeconds(20))
                .build();
        HttpResponse<InputStream> response = api ? apiSend(http, request, HttpResponse.BodyHandlers.ofInputStream())
                : http.send(request, HttpResponse.BodyHandlers.ofInputStream());
        int status = response.statusCode();
        if (status == 404 || status == 400) {
            response.body().close();
            return false;
        }
        if (status != 200) {
            response.body().close();
            throw new IOException("Scryfall answered " + status);
        }
        String contentType = response.headers().firstValue("Content-Type").orElse("image/jpeg");
        if (!contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            response.body().close();
            return false;
        }
        Path partial = Files.createTempFile(dir, "part-", ".tmp");
        try (InputStream in = response.body()) {
            long copied = copyLimited(in, partial);
            if (copied == 0) {
                throw new IOException("empty image");
            }
            Files.write(type, contentType.getBytes(StandardCharsets.UTF_8));
            Files.move(partial, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(partial);
        }
        return true;
    }

    /**
     * One request to Scryfall's API, in turn with every other one from this server and spaced as Scryfall asks. On 429 it
     * waits as long as Scryfall says (bounded) and tries again. The response is never a 429.
     */
    static <T> HttpResponse<T> apiSend(HttpClient http, HttpRequest request, HttpResponse.BodyHandler<T> body) throws IOException, InterruptedException {
        API.lockInterruptibly();
        try {
            for (int attempt = 0; attempt < 3; attempt++) {
                long wait = lastApiRequest + MIN_GAP_MS - System.currentTimeMillis();
                if (wait > 0) {
                    Thread.sleep(wait);
                }
                lastApiRequest = System.currentTimeMillis();
                HttpResponse<T> response = http.send(request, body);
                if (response.statusCode() != 429) {
                    return response;
                }
                if (response.body() instanceof AutoCloseable closeable) {
                    try {
                        closeable.close();
                    } catch (Exception ignored) {
                        // the answer is thrown away anyway
                    }
                }
                long seconds = response.headers().firstValue("Retry-After").map(ImageProxy::parseSeconds).orElse(2L);
                logger.warn("Scryfall asked to slow down, waiting " + seconds + "s");
                Thread.sleep(Math.min(seconds, 15) * 1000);
            }
            throw new IOException("Scryfall kept asking to slow down");
        } finally {
            API.unlock();
        }
    }

    private static long copyLimited(InputStream in, Path to) throws IOException {
        long total = 0;
        byte[] buffer = new byte[16 * 1024];
        try (var out = Files.newOutputStream(to)) {
            int n;
            while ((n = in.read(buffer)) > 0) {
                total += n;
                if (total > MAX_BYTES) {
                    throw new IOException("image is larger than " + MAX_BYTES + " bytes");
                }
                out.write(buffer, 0, n);
            }
        }
        return total;
    }

    private static long parseSeconds(String value) {
        try {
            return Long.parseLong(value.trim());
        } catch (NumberFormatException e) {
            return 2;
        }
    }

    private static String key(String address) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(address.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
