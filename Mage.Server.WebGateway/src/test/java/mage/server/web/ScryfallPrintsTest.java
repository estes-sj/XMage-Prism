package mage.server.web;

import org.junit.jupiter.api.Test;

import java.net.URI;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ScryfallPrintsTest {

    private static final String FRONT = "https://cards.scryfall.io/normal/front/a/b/ab.jpg?1";
    private static final String BACK = "https://cards.scryfall.io/normal/back/c/d/cd.jpg?2";

    private final ScryfallPrints prints = ScryfallPrints.of(Map.of(
            "M21/1", new ScryfallPrints.Print(FRONT, null, true),
            "SLD/7★", new ScryfallPrints.Print(FRONT, null, true),
            "ZNR/5", new ScryfallPrints.Print(FRONT, BACK, true),
            "WAR/1★", new ScryfallPrints.Print(FRONT, null, false)));

    private String direct(String address) {
        return prints.direct(URI.create(address));
    }

    @Test
    void knownPrintGoesToTheImageHostInTheAskedSize() {
        assertThat(direct("https://api.scryfall.com/cards/m21/1/en?format=image&version=large"))
                .isEqualTo("https://cards.scryfall.io/large/front/a/b/ab.jpg?1");
        assertThat(direct("https://api.scryfall.com/cards/m21/1?format=image&version=small&include_variations=true"))
                .isEqualTo("https://cards.scryfall.io/small/front/a/b/ab.jpg?1");
        assertThat(direct("https://api.scryfall.com/cards/m21/1/en?format=image")).isEqualTo(FRONT);
    }

    @Test
    void specialNumbersArriveEncoded() {
        assertThat(direct("https://api.scryfall.com/cards/sld/7%E2%98%85/en?format=image&version=normal")).isEqualTo(FRONT);
    }

    @Test
    void backFaces() {
        assertThat(direct("https://api.scryfall.com/cards/znr/5/en?format=image&version=normal&face=back")).isEqualTo(BACK);
        assertThat(direct("https://api.scryfall.com/cards/m21/1/en?format=image&version=normal&face=back")).isNull();
    }

    @Test
    void englishAddressOfAForeignOnlyPrintIsKnownMissing() {
        assertThat(direct("https://api.scryfall.com/cards/war/1%E2%98%85/en?format=image&version=normal")).isEqualTo(ScryfallPrints.NOT_ENGLISH);
        assertThat(direct("https://api.scryfall.com/cards/war/1%E2%98%85?format=image&version=normal&include_variations=true")).isEqualTo(FRONT);
    }

    @Test
    void everythingElseGoesToTheApiAsBefore() {
        assertThat(direct("https://api.scryfall.com/cards/xyz/9/en?format=image&version=normal")).isNull();
        assertThat(direct("https://api.scryfall.com/cards/m21/1/en?format=image&version=png")).isNull();
        assertThat(direct("https://api.scryfall.com/cards/m21/1/en")).isNull();
        assertThat(direct("https://api.scryfall.com/cards/named?fuzzy=bolt&format=image")).isNull();
        assertThat(direct("https://cards.scryfall.io/normal/front/a/b/ab.jpg?1")).isNull();
    }
}
