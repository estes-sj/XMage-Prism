package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;

/**
 * Cloudflare Turnstile on registering a name, so scripts cannot fill the account table. On only when both
 * TURNSTILE_SITEKEY and TURNSTILE_SECRET are set (in .env); TURNSTILE_HOSTNAMES (comma separated) limits the pages
 * a token may come from.
 */
final class Turnstile {

    static final String ACTION = "register";
    private static final URI SITEVERIFY = URI.create("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    private Turnstile() {
    }

    private static String env(String name) {
        String value = System.getenv(name);
        return value == null ? "" : value.trim();
    }

    /** The site key for the page, empty when the check is off. */
    static String siteKey() {
        return env("TURNSTILE_SECRET").isEmpty() ? "" : env("TURNSTILE_SITEKEY");
    }

    /** Asks Cloudflare whether the token is a fresh pass from our widget; any failure counts as no. */
    static boolean verify(String token, String ip) {
        if (token == null || token.isEmpty() || token.length() > 2048) {
            return false;
        }
        String form = "secret=" + enc(env("TURNSTILE_SECRET")) + "&response=" + enc(token) + (ip.isEmpty() ? "" : "&remoteip=" + enc(ip));
        try {
            HttpResponse<String> response = HTTP.send(HttpRequest.newBuilder(SITEVERIFY).timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form)).build(), HttpResponse.BodyHandlers.ofString());
            return accepted(Json.parse(response.body()), env("TURNSTILE_HOSTNAMES"));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    /** Cloudflare's answer passes: success, our action, and a listed page host (any host when none are listed). */
    static boolean accepted(JsonNode reply, String hostnames) {
        if (!reply.path("success").asBoolean(false) || !ACTION.equals(reply.path("action").asText())) {
            return false;
        }
        String host = reply.path("hostname").asText("");
        return hostnames.isBlank() || Arrays.stream(hostnames.split(",")).map(String::trim).anyMatch(host::equalsIgnoreCase);
    }

    private static String enc(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
