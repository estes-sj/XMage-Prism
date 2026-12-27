package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;

/**
 * Errors the page hit in players' browsers, a line of JSON each in saved/client-errors.log. Kept on this server only,
 * with no name and no address; at 1 MB the file starts over and the one before it stays as client-errors.1.log.
 */
final class ClientErrors {

    static final int MAX_BODY = 8_000;
    static final long MAX_FILE = 1_000_000;
    private static final Attempts LIMIT = new Attempts("Too many reports.", 10, 300, 60 * 60_000L);
    static Path dir = Paths.get("saved"); // tests point it elsewhere

    private ClientErrors() {
    }

    static synchronized void add(String body, String ip) throws IOException {
        if (body == null || body.length() > MAX_BODY) {
            throw new IllegalArgumentException("That report is too large.");
        }
        JsonNode in = Json.parse(body);
        if (!in.isObject()) {
            throw new IllegalArgumentException("That is not a report.");
        }
        LIMIT.attempt("client error", ip);
        ObjectNode line = Json.MAPPER.createObjectNode();
        line.put("at", java.time.Instant.now().toString());
        for (String field : new String[]{"message", "stack", "screen", "build", "browser"}) {
            String text = in.path(field).asText("");
            line.put(field, text.length() > 2000 ? text.substring(0, 2000) : text);
        }
        Metrics.pageError(line.get("build").asText());
        Files.createDirectories(dir);
        Path f = dir.resolve("client-errors.log");
        if (Files.exists(f) && Files.size(f) > MAX_FILE) {
            Files.move(f, dir.resolve("client-errors.1.log"), StandardCopyOption.REPLACE_EXISTING);
        }
        Files.write(f, (line + "\n").getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }
}
