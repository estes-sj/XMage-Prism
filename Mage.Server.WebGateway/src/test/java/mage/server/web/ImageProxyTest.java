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

    @Test
    void trimDeletesTheOldestFilesPastTheCap(@org.junit.jupiter.api.io.TempDir java.nio.file.Path dir) throws Exception {
        ImageProxy proxy = new ImageProxy(dir, ScryfallPrints.of(Map.of()));
        for (int i = 0; i < 10; i++) {
            java.nio.file.Path f = java.nio.file.Files.write(dir.resolve(String.valueOf(i).repeat(64)), new byte[100]);
            java.nio.file.Files.setLastModifiedTime(f, java.nio.file.attribute.FileTime.fromMillis(1_000_000L * (i + 1)));
        }
        java.nio.file.Files.write(dir.resolve("0".repeat(64) + ".type"), new byte[0]);
        java.nio.file.Files.write(dir.resolve("other.json"), new byte[1000]);
        proxy.trim(500);
        assertThat(java.nio.file.Files.list(dir).map(p -> p.getFileName().toString().substring(0, 5)).sorted())
                .containsExactly("66666", "77777", "88888", "99999", "other");
    }

    @Test
    void onePictureHasOneAddress() {
        String card = ImageProxy.cardAddress("M21", "123");
        assertThat(ImageProxy.canonical(card)).isEqualTo(card);
        assertThat(ImageProxy.canonical(card + "&n=1&version=large")).isEqualTo(card);
        assertThat(ImageProxy.canonical("https://api.scryfall.com/cards/m21/1?format=image&version=normal&include_variations=true"))
                .endsWith("?format=image&version=normal&include_variations=true");
        assertThat(ImageProxy.canonical("https://Cards.scryfall.io:443/normal/front/a/b/ab.jpg?1562&x=2"))
                .isEqualTo("https://cards.scryfall.io/normal/front/a/b/ab.jpg");
    }
}
