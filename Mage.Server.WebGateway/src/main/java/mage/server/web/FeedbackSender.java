package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Sends the web client's feedback to a Discord webhook, with up to three pictures. The webhook address comes from the
 * FEEDBACK_WEBHOOK environment variable (set in .env, never in the repository); without it feedback only goes to the
 * server's own list, as before.
 */
final class FeedbackSender {

    static final int MAX_IMAGES = 3;
    /** per picture; three of them stay under Discord's 10 MB for one message */
    static final int MAX_IMAGE_BYTES = 3 * 1024 * 1024;
    static final int MAX_TITLE = 200;
    static final int MAX_MESSAGE = 3500;
    static final int MAX_CONTACT = 100;
    /** the kind of a report about another player: its title is that player's name, see ChatLines */
    static final String REPORT = "Player Report";
    /** shorter than other messages, so the chat lines fit under it */
    static final int MAX_REPORT = 1000;
    static final long MIN_INTERVAL_MS = 30_000;
    static final long SERVER_MIN_INTERVAL_MS = 5_000;

    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private static final Map<String, Long> LAST_SENT = new ConcurrentHashMap<>();

    private FeedbackSender() {
    }

    static boolean configured() {
        return !webhook().isEmpty();
    }

    private static String webhook() {
        String url = System.getenv("FEEDBACK_WEBHOOK");
        return url == null ? "" : url.trim();
    }

    record Image(String name, String type, byte[] bytes) {
    }

    /** Checks the pictures sent as base64 and returns them; refuses anything that is not a real PNG, JPEG, GIF or WebP. */
    static List<Image> images(JsonNode list) {
        List<Image> out = new ArrayList<>();
        if (list == null || !list.isArray()) {
            return out;
        }
        if (list.size() > MAX_IMAGES) {
            throw new IllegalArgumentException("Attach at most " + MAX_IMAGES + " pictures");
        }
        for (JsonNode node : list) {
            String data = node.path("data").asText("");
            // a quick bound before decoding: base64 is four characters for every three bytes
            if (data.length() > MAX_IMAGE_BYTES / 3 * 4 + 4) {
                throw new IllegalArgumentException("A picture is larger than " + MAX_IMAGE_BYTES / (1024 * 1024) + " MB");
            }
            byte[] bytes;
            try {
                bytes = Base64.getDecoder().decode(data);
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("A picture could not be read");
            }
            String type = sniff(bytes);
            if (type == null) {
                throw new IllegalArgumentException("Only PNG, JPEG, GIF and WebP pictures can be attached");
            }
            out.add(new Image("picture-" + (out.size() + 1) + "." + type, "image/" + type, bytes));
        }
        return out;
    }

    /** The picture's format from its first bytes, not from what the browser claims. */
    static String sniff(byte[] b) {
        if (b.length > 8 && (b[0] & 0xff) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "png";
        }
        if (b.length > 3 && (b[0] & 0xff) == 0xff && (b[1] & 0xff) == 0xd8 && (b[2] & 0xff) == 0xff) {
            return "jpeg";
        }
        if (b.length > 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') {
            return "gif";
        }
        if (b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "webp";
        }
        return null;
    }

    static String clip(String text, int max, String what) {
        String t = text == null ? "" : text.strip();
        if (t.length() > max) {
            throw new IllegalArgumentException("The " + what + " is too long, keep it under " + max + " characters");
        }
        return t;
    }

    /**
     * One message every 30 seconds per player and one every 5 seconds for the whole server, so a stuck button or a script
     * reconnecting under new names cannot flood the channel.
     */
    static synchronized void throttle(String who) {
        long now = System.currentTimeMillis();
        LAST_SENT.values().removeIf(t -> now - t >= MIN_INTERVAL_MS);
        Long last = LAST_SENT.get(who);
        Long anyone = LAST_SENT.values().stream().max(Long::compare).orElse(null);
        if (last != null || anyone != null && now - anyone < SERVER_MIN_INTERVAL_MS) {
            throw new IllegalArgumentException("Wait a few seconds before sending more feedback");
        }
        LAST_SENT.put(who, now);
    }

    static void send(String player, String kind, String title, String message, String contact, String device, String inbox, List<Image> images) throws Exception {
        ObjectNode embed = Json.MAPPER.createObjectNode();
        embed.put("title", truncate(title, 250));
        embed.put("description", message);
        embed.put("color", kind.startsWith("Bug") || kind.equals(REPORT) ? 0xee6464 : 0xd8a63f);
        ArrayNode fields = embed.putArray("fields");
        field(fields, "Kind", kind);
        field(fields, "Player", player.isEmpty() ? "not signed in" : player);
        field(fields, "Name or email", contact.isEmpty() ? "not given" : contact);
        if (!inbox.isEmpty()) {
            field(fields, "Inbox", inbox); // a guest's number, see tools/answer.mjs
        }
        if (!device.isEmpty()) {
            field(fields, "Device", device);
        }
        if (!images.isEmpty()) {
            embed.putObject("image").put("url", "attachment://" + images.get(0).name());
        }
        ObjectNode payload = Json.MAPPER.createObjectNode();
        payload.put("username", "XMage feedback");
        payload.putArray("embeds").add(embed);
        // the pictures are user content: never let a message mention @everyone or a role
        payload.putObject("allowed_mentions").putArray("parse");

        String boundary = "xmage" + UUID.randomUUID().toString().replace("-", "");
        ByteArrayOutputStream body = new ByteArrayOutputStream();
        part(body, boundary, "payload_json", null, "application/json", payload.toString().getBytes(StandardCharsets.UTF_8));
        for (int i = 0; i < images.size(); i++) {
            Image img = images.get(i);
            part(body, boundary, "files[" + i + "]", img.name(), img.type(), img.bytes());
        }
        body.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        HttpRequest request = HttpRequest.newBuilder(URI.create(webhook()))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray()))
                .build();
        HttpResponse<String> response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() / 100 != 2) {
            throw new IllegalStateException("Discord refused the feedback (" + response.statusCode() + ")");
        }
    }

    private static void field(ArrayNode fields, String name, String value) {
        fields.addObject().put("name", name).put("value", truncate(value, 1000)).put("inline", true);
    }

    private static String truncate(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max - 1) + "…";
    }

    private static void part(ByteArrayOutputStream out, String boundary, String name, String file, String type, byte[] data) throws Exception {
        String head = "--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + name + "\""
                + (file == null ? "" : "; filename=\"" + file + "\"") + "\r\nContent-Type: " + type + "\r\n\r\n";
        out.write(head.getBytes(StandardCharsets.UTF_8));
        out.write(data);
        out.write("\r\n".getBytes(StandardCharsets.UTF_8));
    }
}
