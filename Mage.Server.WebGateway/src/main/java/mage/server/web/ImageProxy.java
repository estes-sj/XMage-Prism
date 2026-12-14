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
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.net.URLEncoder;
import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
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
    /** past this many requests waiting for a turn (or this long a wait) the page is told to try later, so a flood never piles up server threads */
    private static final int MAX_WAITING = 40;
    private static final long MAX_WAIT_S = 10;
    private static final long NOT_FOUND_MEMORY_MS = 10 * 60 * 1000;
    private static final long MAX_BYTES = 8L * 1024 * 1024;
    /** every address string is its own file, so the cache is bounded by size: past this the oldest files go */
    static final long MAX_CACHE_BYTES = Long.getLong("xmage.web.imageCacheMaxBytes", 5L * 1024 * 1024 * 1024);
    private static final int MAX_NOT_FOUND = 10_000;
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
    private final java.util.concurrent.atomic.AtomicLong cached = new java.util.concurrent.atomic.AtomicLong();
    private final java.util.concurrent.atomic.AtomicBoolean trimming = new java.util.concurrent.atomic.AtomicBoolean();

    ImageProxy(Path dir, ScryfallPrints prints) {
        this.dir = dir;
        this.prints = prints;
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            logger.warn("image cache directory " + dir + " is not writable, images will be fetched every time", e);
        }
        WARM.submit(() -> trim(MAX_CACHE_BYTES));
    }

    static ImageProxy fromSettings(ScryfallPrints prints) {
        ImageProxy proxy = new ImageProxy(Paths.get(System.getProperty("xmage.web.imageCache", "imagecache")), prints);
        instance = proxy;
        return proxy;
    }

    /** the gateway's proxy, for warming the cache from a deck */
    private static volatile ImageProxy instance;
    private static final ExecutorService WARM = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "image-warm");
        t.setDaemon(true);
        return t;
    });

    /**
     * Fetches the normal picture of every card in a deck that is about to be played into the disk cache, in the
     * background, so the first look at a card in the game (an opponent's spell lifting to the middle) finds it ready.
     * Only printings {@link ScryfallPrints} knows are fetched: they come from cards.scryfall.io, which has no rate limit,
     * so this never takes turns from the API the players' own requests need.
     */
    static void warm(DeckCardLists lists) {
        ImageProxy proxy = instance;
        if (proxy == null || lists == null) {
            return;
        }
        Set<String> addresses = new LinkedHashSet<>();
        for (List<DeckCardInfo> part : List.of(lists.getCards(), lists.getSideboard())) {
            for (DeckCardInfo card : part) {
                String address = cardAddress(card.getSetCode(), card.getCardNumber());
                if (address != null) {
                    addresses.add(address);
                }
            }
        }
        WARM.submit(() -> addresses.forEach(proxy::warmOne));
    }

    /** The address the page asks for a card's normal picture (resolver.ts directCandidates, its first Scryfall form). */
    static String cardAddress(String set, String number) {
        if (set == null || set.isEmpty() || number == null || number.isEmpty()) {
            return null;
        }
        String n = number;
        if (n.endsWith("*")) n = n.substring(0, n.length() - 1) + "\u2605";
        if (n.endsWith("+")) n = n.substring(0, n.length() - 1) + "\u2020";
        if (n.endsWith("Ph")) n = n.substring(0, n.length() - 2) + "\u03a6";
        String cn = URLEncoder.encode(n, StandardCharsets.UTF_8).replace("+", "%20");
        return "https://api.scryfall.com/cards/" + set.toLowerCase(Locale.ROOT) + "/" + cn + "/en?format=image&version=normal";
    }

    private void warmOne(String address) {
        try {
            Path file = dir.resolve(key(address));
            Path type = dir.resolve(key(address) + ".type");
            if (Files.isRegularFile(file) && Files.isRegularFile(type)) {
                return;
            }
            String upstream = prints.direct(URI.create(address));
            if (upstream == null || ScryfallPrints.NOT_ENGLISH.equals(upstream)) {
                return;
            }
            fetchOrRetry(upstream, file, type);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            logger.debug("warming " + address + " failed: " + e);
        }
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

    /** the query keys the page sends to the API (resolver.ts); any other key would only make another file of the same picture */
    private static final Set<String> API_KEYS = Set.of("format", "version", "face", "exact", "include_variations");

    /**
     * The address a picture is cached and fetched under: on the API only API_KEYS (each once), on the picture hosts no
     * query at all (Scryfall's number there only breaks browser caches). Same picture, same file.
     */
    static String canonical(String address) {
        URI uri = URI.create(address);
        String base = "https://" + uri.getHost().toLowerCase(Locale.ROOT) + uri.getRawPath();
        if (!"api.scryfall.com".equalsIgnoreCase(uri.getHost()) || uri.getRawQuery() == null) {
            return base;
        }
        Set<String> seen = new java.util.HashSet<>();
        StringBuilder query = new StringBuilder();
        for (String part : uri.getRawQuery().split("&")) {
            String name = part.split("=", 2)[0];
            if (API_KEYS.contains(name) && seen.add(name)) {
                query.append(query.length() == 0 ? '?' : '&').append(part);
            }
        }
        return base + query;
    }

    void handle(Context ctx) {
        String asked = ctx.queryParam("u");
        if (asked == null || !allowed(asked)) {
            ctx.status(400).result("not an image address we serve");
            return;
        }
        String address = canonical(asked);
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
                    rememberNotFound(address);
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
        } catch (Busy e) {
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
        } catch (Busy e) {
            throw e;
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
                    apiTurn();
                } else if (direct.getQueueLength() >= MAX_WAITING || !direct.tryAcquire(MAX_WAIT_S, java.util.concurrent.TimeUnit.SECONDS)) {
                    throw new Busy();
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
            if (cached.addAndGet(copied) > MAX_CACHE_BYTES && trimming.compareAndSet(false, true)) {
                WARM.submit(() -> trim(MAX_CACHE_BYTES));
            }
        } finally {
            Files.deleteIfExists(partial);
        }
        return true;
    }

    private void rememberNotFound(String address) {
        long now = System.currentTimeMillis();
        if (notFound.size() >= MAX_NOT_FOUND) {
            notFound.values().removeIf(at -> now - at >= NOT_FOUND_MEMORY_MS);
            if (notFound.size() >= MAX_NOT_FOUND) {
                notFound.clear();
            }
        }
        notFound.put(address, now);
    }

    /**
     * Counts the cache and, past MAX_CACHE_BYTES, deletes the oldest written files until it is at 90 %.
     * shortcut: oldest by write time, not by last use, so a popular old picture is fetched again; track reads if that shows.
     */
    /** only the pictures and their .type files, never anything else kept in the folder */
    private static final java.util.regex.Pattern CACHED_NAME = java.util.regex.Pattern.compile("[0-9a-f]{64}(\\.type)?");

    private record Cached(Path file, long written, long size) {
    }

    void trim(long max) {
        try (java.util.stream.Stream<Path> files = Files.list(dir)) {
            List<Cached> all = new java.util.ArrayList<>();
            long total = 0;
            for (Path f : (Iterable<Path>) files::iterator) {
                try {
                    java.nio.file.attribute.BasicFileAttributes a = Files.readAttributes(f, java.nio.file.attribute.BasicFileAttributes.class);
                    if (a.isRegularFile() && CACHED_NAME.matcher(f.getFileName().toString()).matches()) {
                        all.add(new Cached(f, a.lastModifiedTime().toMillis(), a.size()));
                        total += a.size();
                    }
                } catch (IOException gone) {
                    // deleted meanwhile
                }
            }
            if (total > max) {
                all.sort(java.util.Comparator.comparingLong(Cached::written));
                for (Cached c : all) {
                    if (total <= max * 9 / 10) {
                        break;
                    }
                    // an image without its .type (or the other way round) is fetched again, so the pair goes together
                    Path picture = dir.resolve(c.file().getFileName().toString().replace(".type", ""));
                    for (Path f : List.of(picture, dir.resolve(picture.getFileName() + ".type"))) {
                        long size = Files.isRegularFile(f) ? Files.size(f) : 0;
                        if (Files.deleteIfExists(f)) {
                            total -= size;
                        }
                    }
                }
                logger.info("image cache trimmed to " + total / (1024 * 1024) + " MB");
            }
            cached.set(total);
        } catch (IOException e) {
            logger.warn("image cache " + dir + " could not be trimmed: " + e);
        } finally {
            trimming.set(false);
        }
    }

    /**
     * One request to Scryfall's API, in turn with every other one from this server and spaced as Scryfall asks. On 429 it
     * waits as long as Scryfall says (bounded) and tries again. The response is never a 429.
     */
    /** Too many requests are waiting for Scryfall already: the caller answers "try again later". */
    static final class Busy extends IOException {
        Busy() {
            super("Scryfall is busy, try again in a moment");
        }
    }

    /** Takes the API turn, or throws Busy when too many wait for it or the wait is too long. */
    private static void apiTurn() throws IOException, InterruptedException {
        if (API.isHeldByCurrentThread()) {
            API.lock();
        } else if (API.getQueueLength() >= MAX_WAITING || !API.tryLock(MAX_WAIT_S, java.util.concurrent.TimeUnit.SECONDS)) {
            throw new Busy();
        }
    }

    static <T> HttpResponse<T> apiSend(HttpClient http, HttpRequest request, HttpResponse.BodyHandler<T> body) throws IOException, InterruptedException {
        apiTurn();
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
