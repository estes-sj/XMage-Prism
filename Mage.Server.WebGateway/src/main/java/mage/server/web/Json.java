package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

/**
 * JSON helpers for the wire protocol. Every outgoing message is an envelope:
 * {@code {"v":1,"seq":n,"type":"...","payload":{...}}}.
 */
final class Json {

    static final int PROTOCOL_VERSION = 1;

    static final ObjectMapper MAPPER = new ObjectMapper()
            .configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false)
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.NONE)
            .setVisibility(PropertyAccessor.FIELD, JsonAutoDetect.Visibility.ANY);

    private static final org.apache.log4j.Logger LOGGER = org.apache.log4j.Logger.getLogger(Json.class);

    private Json() {
    }

    /** The {@code seq} field is added by the connection when the message is written. */
    static ObjectNode envelope(String type) {
        ObjectNode node = MAPPER.createObjectNode();
        node.put("v", PROTOCOL_VERSION);
        node.put("type", type);
        return node;
    }

    /**
     * Raw dump of an engine object. This is the milestone 2 stand-in for the explicit
     * DTOs: it never throws, objects that cannot be serialized become a marker.
     */
    static JsonNode raw(Object value) {
        if (value == null) {
            return MAPPER.nullNode();
        }
        try {
            return MAPPER.valueToTree(value);
        } catch (IllegalArgumentException | StackOverflowError e) {
            ObjectNode marker = MAPPER.createObjectNode();
            marker.put("unserializable", value.getClass().getName());
            return marker;
        }
    }

    /**
     * A store's file, or {@code none} when there is no file yet. A damaged file is refused, not read as empty: the next
     * save would replace what is left of it.
     */
    static <T> T load(Path file, TypeReference<T> type, T none) throws IOException {
        if (!Files.exists(file)) {
            return none;
        }
        try {
            T value = MAPPER.readValue(file.toFile(), type);
            if (value != null) {
                return value;
            }
        } catch (JsonProcessingException e) {
            LOGGER.warn("damaged file " + file + ": " + e.getOriginalMessage());
        }
        throw new IllegalArgumentException("The server cannot read what it saved for you. Nothing was changed. Please tell whoever runs this server.");
    }

    /** The same for a file all players share: a damaged one is put aside as *.damaged, so it cannot stop everyone. */
    static <T> T loadShared(Path file, TypeReference<T> type, T none) throws IOException {
        try {
            return load(file, type, none);
        } catch (IllegalArgumentException e) {
            Files.move(file, file.resolveSibling(file.getFileName() + ".damaged"), StandardCopyOption.REPLACE_EXISTING);
            return none;
        }
    }

    /** A part of a request as an object; one that is missing or null is the sender's mistake. */
    static <T> T read(JsonNode node, Class<T> type) throws JsonProcessingException {
        T value = MAPPER.treeToValue(node, type);
        if (value == null) {
            throw new IllegalArgumentException("That request has a wrong type or a missing value");
        }
        return value;
    }

    static JsonNode parse(String text) throws JsonProcessingException {
        return MAPPER.readTree(text);
    }
}
