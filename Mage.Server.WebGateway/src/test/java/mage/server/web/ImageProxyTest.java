package mage.server.web;

import org.junit.jupiter.api.Test;

import java.net.URI;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ImageProxyTest {

    /** must be the page's first Scryfall address (resolver.ts), or the warmed picture sits under another key */
    @Test
    void cardAddressMatchesThePage() {
        assertThat(ImageProxy.cardAddress("M21", "123")).isEqualTo("https://api.scryfall.com/cards/m21/123/en?format=image&version=normal");
        assertThat(ImageProxy.cardAddress("SLD", "7*")).isEqualTo("https://api.scryfall.com/cards/sld/7%E2%98%85/en?format=image&version=normal");
        assertThat(ImageProxy.cardAddress("", "1")).isNull();
    }

    @Test
    void warmedAddressesGoToTheUnlimitedHost() {
        String front = "https://cards.scryfall.io/normal/front/a/b/ab.jpg?1";
        ScryfallPrints prints = ScryfallPrints.of(Map.of("M21/1", new ScryfallPrints.Print(front, null, true), "SLD/7★", new ScryfallPrints.Print(front, null, true)));
        assertThat(prints.direct(URI.create(ImageProxy.cardAddress("M21", "1")))).isEqualTo(front);
        assertThat(prints.direct(URI.create(ImageProxy.cardAddress("SLD", "7*")))).isEqualTo(front);
    }
}
