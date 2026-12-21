package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DeckLinksTest {

    @Test
    void moxfieldBoardsBecomeTheDeckAndTheSideboard() throws Exception {
        DeckLinks.Found found = DeckLinks.moxfield(Json.MAPPER.readTree("{\"name\":\"Elves\",\"boards\":{"
                + "\"mainboard\":{\"cards\":{\"a\":{\"quantity\":30,\"card\":{\"name\":\"Forest\",\"set\":\"M21\",\"cn\":\"274\"}}}},"
                + "\"commanders\":{\"cards\":{\"b\":{\"quantity\":1,\"card\":{\"name\":\"Lathril, Blade of the Elves\",\"set\":\"khc\",\"cn\":\"2\"}}}},"
                + "\"maybeboard\":{\"cards\":{\"c\":{\"quantity\":1,\"card\":{\"name\":\"Llanowar Elves\"}}}}}}"));
        assertThat(found.name).isEqualTo("Elves");
        assertThat(found.text).isEqualTo("Deck\n30 Forest (m21) 274\n\nSideboard\n1 Lathril, Blade of the Elves (khc) 2\n");
    }

    @Test
    void archidektLeavesOutCategoriesOutsideTheDeck() throws Exception {
        DeckLinks.Found found = DeckLinks.archidekt(Json.MAPPER.readTree("{\"name\":\"Fungus\","
                + "\"categories\":[{\"name\":\"Commander\",\"includedInDeck\":true},{\"name\":\"Maybeboard\",\"includedInDeck\":false}],"
                + "\"cards\":[{\"quantity\":1,\"categories\":[\"Commander\"],\"card\":{\"oracleCard\":{\"name\":\"Thelon of Havenwood\"},\"edition\":{\"editioncode\":\"tsp\"},\"collectorNumber\":\"227\"}},"
                + "{\"quantity\":1,\"categories\":[\"Maybeboard\"],\"card\":{\"oracleCard\":{\"name\":\"Sporogenesis\"}}},"
                + "{\"quantity\":2,\"categories\":[\"Ramp\"],\"card\":{\"oracleCard\":{\"name\":\"Fire // Ice\"}}}]}"));
        assertThat(found.text).isEqualTo("Deck\n2 Fire // Ice\n\nSideboard\n1 Thelon of Havenwood (tsp) 227\n");
    }

    @Test
    void onlyKnownSitesAreAskedAndOthersAreExplained() {
        assertThatThrownBy(() -> DeckLinks.fetch("https://www.mtggoldfish.com/deck/123")).hasMessageContaining("copy or download the list");
        assertThatThrownBy(() -> DeckLinks.fetch("http://127.0.0.1:8080/decks/1")).hasMessageContaining("Moxfield and Archidekt");
        assertThatThrownBy(() -> DeckLinks.fetch("https://moxfield.com.evil.example/decks/abc")).hasMessageContaining("Moxfield and Archidekt");
        assertThat(DeckLinks.isLink(" https://moxfield.com/decks/abc ")).isTrue();
        assertThat(DeckLinks.isLink("4 Forest")).isFalse();
    }

    @Test
    void mtgGoldfishTypeHeadingsAreNotCards() {
        String text = DeckSupport.applySections("Creatures (2)\n2 Llanowar Elves\nLands (20)\n20 Forest\nSideboard (1)\n1 Naturalize\n");
        assertThat(text).isEqualTo("//Creatures (2)\n2 Llanowar Elves\n//Lands (20)\n20 Forest\n//Sideboard (1)\nSB: 1 Naturalize\n//\n");
    }
}
