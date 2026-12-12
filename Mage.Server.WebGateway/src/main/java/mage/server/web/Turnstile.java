package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Cloudflare Turnstile on signing in and registering, so scripts cannot fill the server with players or names. On only
 * when both TURNSTILE_SITEKEY and TURNSTILE_SECRET are set (in .env); TURNSTILE_HOSTNAMES (comma separated) limits the
 * pages a token may come from. A token works once, so a passed check earns a pass for PASS_HOURS from the same address:
 * reconnects and later sign-ins send that instead.
 */
final class Turnstile {

    static final String ACTION = "signin";
    static final String FAILED = "The check that you are a person failed. Try it again.";
    static final long PASS_HOURS = 12;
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

    /**
     * The pass to keep using: the one sent when it is still good for this address, else a new one for a fresh token.
     * Null when the check is off. Throws when neither is good.
     */
    static String check(String pass, String token, String ip) {
        if (siteKey().isEmpty()) {
            return null;
        }
        long now = System.currentTimeMillis();
        if (passValid(pass, ip, now)) {
            return pass;
        }
        if (!verify(token, ip)) {
            throw new IllegalArgumentException(FAILED);
        }
        return pass(ip, now + PASS_HOURS * 3_600_000L);
    }

    /** A pass without a check, for one who proved the name is theirs (recovery code); null when the check is off. */
    static String grant(String ip) {
        return siteKey().isEmpty() ? null : pass(ip, System.currentTimeMillis() + PASS_HOURS * 3_600_000L);
    }

    /** expiry.signature, signed with the secret: nothing to store, and it lives through a restart */
    static String pass(String ip, long expires) {
        return expires + "." + sign(expires + "|" + ip);
    }

    static boolean passValid(String pass, String ip, long now) {
        int dot = pass == null ? -1 : pass.indexOf('.');
        if (dot <= 0) {
            return false;
        }
        long expires;
        try {
            expires = Long.parseLong(pass.substring(0, dot));
        } catch (NumberFormatException e) {
            return false;
        }
        return expires > now && MessageDigest.isEqual(pass.substring(dot + 1).getBytes(StandardCharsets.UTF_8),
                sign(expires + "|" + ip).getBytes(StandardCharsets.UTF_8));
    }

    private static String sign(String text) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(("pass|" + env("TURNSTILE_SECRET")).getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(text.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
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
