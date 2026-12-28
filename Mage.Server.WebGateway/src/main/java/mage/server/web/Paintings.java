package mage.server.web;

import io.javalin.http.Context;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Passes {@code /painting?set=..&number=..} (or {@code ?name=..}) on to the service that enlarges card art for the
 * commander entrances, see design/paintings. PAINTING_URL is its address; without it the page uses the small art.
 */
final class Paintings {

    private static final String SERVICE = System.getenv().getOrDefault("PAINTING_URL", "");
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

    static void handle(Context ctx) {
        String query = query(ctx.queryParam("set"), ctx.queryParam("number"), ctx.queryParam("name"));
        if (SERVICE.isEmpty() || query == null) {
            ctx.status(204); // not an error: the page shows the small art
            return;
        }
        // a new one takes half a minute, and others may be before it
        HttpRequest request = HttpRequest.newBuilder(URI.create(SERVICE + "/painting?" + query)).timeout(Duration.ofMinutes(4)).build();
        ctx.async(config -> config.timeout = 250_000, () -> {
            HttpResponse<byte[]> got;
            try {
                got = HTTP.send(request, HttpResponse.BodyHandlers.ofByteArray());
            } catch (IOException e) {
                ctx.status(204); // the service is down or too slow
                return;
            }
            boolean picture = got.statusCode() == 200 && "image/webp".equals(got.headers().firstValue("Content-Type").orElse(""));
            if (!picture) {
                ctx.status(204);
                return;
            }
            ctx.header("Cache-Control", "public, max-age=86400");
            ctx.header("X-Content-Type-Options", "nosniff");
            got.headers().firstValue("X-Artist").ifPresent(artist -> ctx.header("X-Artist", artist));
            ctx.contentType("image/webp").result(got.body());
        });
    }

    /** The question for the service, made only of what names a card; null when it names none. */
    static String query(String set, String number, String name) {
        if (set != null && number != null && set.matches("[A-Za-z0-9]{2,6}") && number.matches("[0-9A-Za-z\\u2605\\u2020\\u03a6-]{1,12}")) {
            return "set=" + set + "&number=" + URLEncoder.encode(number, StandardCharsets.UTF_8);
        }
        return name == null || name.isBlank() || name.length() > 120 ? null : "name=" + URLEncoder.encode(name, StandardCharsets.UTF_8);
    }

    private Paintings() {
    }
}
