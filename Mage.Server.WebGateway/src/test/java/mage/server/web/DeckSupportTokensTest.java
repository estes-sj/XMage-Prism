package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DeckSupportTokensTest {

    @Test
    void tokenLinesKeepTheirPowerAndToughness() {
        List<Dto.TokenPrint> tokens = DeckSupport.tokens("1 [M21:1] Forest\nTOKEN: [M21:2] Goblin\nTOKEN: [MH3:9] Elf Warrior 1/1\nTOKEN: [CUSTOM:4] Elephant 5/5\n");
        assertThat(tokens).containsExactly(
                new Dto.TokenPrint("Goblin", "M21", 2, null),
                new Dto.TokenPrint("Elf Warrior", "MH3", 9, "1/1"),
                new Dto.TokenPrint("Elephant", "CUSTOM", 4, "5/5"));
    }

    @Test
    void maybeLinesBecomeAListOfTheirOwn() {
        assertThat(DeckSupport.maybe("4 [M21:1] Forest\nMAYBE: 1 [M21:159] Shock\r\nTOKEN: [M21:2] Goblin\nMAYBE:\t2 [M10:146] Lightning Bolt"))
                .isEqualTo("1 [M21:159] Shock\n2 [M10:146] Lightning Bolt\n");
        assertThat(DeckSupport.maybe("1 Forest\n1 Maybe: a card")).isEmpty();
    }

    @Test
    void cardInfoAfterTheNameIsLeftOut() {
        assertThat(DeckSupport.withoutInfo("4 [M10:146] Lightning Bolt ;; red ;; [Instant] ;; 1 \r\nSB: 2 [M21:1] Forest ;;  ;; [Land] ;; 0\n1 Forest ;; kept"))
                .isEqualTo("4 [M10:146] Lightning Bolt \r\nSB: 2 [M21:1] Forest \n1 Forest ;; kept");
    }

    @Test
    void aHundredOfACardIsSplitForTheEngine() {
        assertThat(DeckSupport.splitHundreds("100 [M21:269] Mountain\r\nSB: 200x Forest\n99 Island\n1 1996 World Champion"))
                .isEqualTo("99 [M21:269] Mountain\n1 [M21:269] Mountain\r\nSB: 99x Forest\nSB: 99x Forest\nSB: 2x Forest\n99 Island\n1 1996 World Champion");
        assertThatThrownBy(() -> DeckSupport.splitHundreds("999 [M21:269] Mountain")).hasMessageContaining("at most 250");
        assertThat(DeckSupport.splitHundreds("2026 Championship deck")).isEqualTo("2026 Championship deck");
    }

    @Test
    void textThatOnlyLooksLikeJsonIsRefusedBeforeTheEngineSeesIt() {
        for (String text : new String[]{"{not json", "{\"a\": [1, 2"}) {
            assertThatThrownBy(() -> DeckSupport.parse(text, "", new java.util.ArrayList<>()))
                    .isInstanceOf(IllegalArgumentException.class).hasMessage("This deck file is not valid JSON");
        }
    }

    @Test
    void tokenLinesEndAtTheirLineAndIgnoreTrailingSpace() {
        assertThat(DeckSupport.tokens("TOKEN: [M21:2] Goblin \t\r\nTOKEN:\t[MH3:9]  Elf Warrior\t1/1\r\n1 Forest"))
                .containsExactly(new Dto.TokenPrint("Goblin", "M21", 2, null), new Dto.TokenPrint("Elf Warrior", "MH3", 9, "1/1"));
    }

    @Test
    void backtrackingInputsStayFast() {
        String spaces = " ".repeat(DeckSupport.MAX_LINE - 20);
        String tokens = ("TOKEN: [a:1] x" + spaces + "y\n").repeat(50_000) + ("TOKEN: [aaaa\n").repeat(50_000);
        String brackets = ("1 a" + " [".repeat(140) + "\n").repeat(600);
        org.junit.jupiter.api.Assertions.assertTimeoutPreemptively(java.time.Duration.ofSeconds(5), () -> {
            assertThat(DeckSupport.tokens(tokens)).hasSize(50_000);
            assertThat(DeckSupport.looksLikeSite(brackets)).isFalse();
        });
    }

    @Test
    void aLongLineIsRefusedUnlessTheFileIsJsonOrXml() {
        String line = "1 Island" + " x".repeat(DeckSupport.MAX_LINE);
        assertThatThrownBy(() -> DeckSupport.parse("4 Forest\n" + line, "txt", new java.util.ArrayList<>()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("Line 2 is too long");
        assertThat(DeckSupport.longLine("{\"a\": \"" + "x".repeat(1000) + "\"}")).isEqualTo(1);
        assertThat(DeckSupport.longLine("4 Forest\r\n" + " ".repeat(DeckSupport.MAX_LINE) + "\n")).isZero();
    }

    @Test
    void aSwingDeckFileKeepsItsLinesButNotItsPileLayout() throws Exception {
        String dck = java.nio.file.Files.readString(java.nio.file.Path.of("../mage/Mage.Tests/CMDNorinTheWary.dck"));
        assertThat(DeckSupport.longLine(dck)).isPositive();
        String out = DeckSupport.withoutLayouts(dck);
        assertThat(DeckSupport.longLine(out)).isZero();
        assertThat(out.split("\n", -1)).hasSameSizeAs(dck.split("\n", -1));
        assertThat(out).contains("// layout").doesNotContain("LAYOUT ");
    }

    @Test
    void aTokenMadeWithItsNumbersShowsXX() {
        assertThat(DeckSupport.tokenPt("mage.game.permanent.token.CustomIllusionToken")).isEqualTo("X/X");
        assertThat(DeckSupport.tokenPt("mage.game.permanent.token.IllusionToken")).isEqualTo("2/2");
        assertThat(DeckSupport.tokenPt("mage.game.permanent.token.PhyrexianGermToken")).isEqualTo("0/0");
    }

    @Test
    void aListOfThousandsOfLinesIsRefused() {
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> DeckSupport.parse("1 Shock\n".repeat(DeckSupport.MAX_LINES + 1), new java.util.ArrayList<>()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("too long");
    }
}
