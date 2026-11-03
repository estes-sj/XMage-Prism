package mage.server.web;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ObjectNode;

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

    static JsonNode parse(String text) throws JsonProcessingException {
        return MAPPER.readTree(text);
    }
}
