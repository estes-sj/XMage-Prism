package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class PrismCardsTest {
    @Test
    void preservesRequestIdentity() throws Exception {
        var card = CardSuggest.toCard(Json.MAPPER.readTree("""
                {"name":"Example","oracle_id":"test-id","set":"trk","collector_number":"63"}
                """));
        assertThat(card.oracleId()).isEqualTo("test-id");
        assertThat(card.printing()).isEqualTo("trk/63");
    }

    @Test
    void marksActiveCardsOnTheWire() throws Exception {
        try (var in = Dto.class.getResourceAsStream("/prism-cards.txt")) {
            assertThat(in).isNotNull();
            var names = new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).lines().toList();
            for (String name : names) {
                var result = Json.MAPPER.treeToValue(Json.MAPPER.createObjectNode().put("name", name), Dto.CardResult.class);
                assertThat(Json.MAPPER.valueToTree(result).path("prismImplemented").asBoolean()).isTrue();
                var hidden = Json.MAPPER.treeToValue(Json.MAPPER.createObjectNode()
                        .put("name", name).put("faceDown", true), Dto.Card.class);
                assertThat(hidden.prismImplemented()).isFalse();
            }
        }
    }
}
