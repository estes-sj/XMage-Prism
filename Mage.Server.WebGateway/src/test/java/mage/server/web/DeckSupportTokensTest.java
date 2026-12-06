package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DeckSupportTokensTest {

    @Test
    void tokenLinesKeepTheirPowerAndToughness() {
        List<Dto.TokenPrint> tokens = DeckSupport.tokens("1 [M21:1] Forest\nTOKEN: [M21:2] Goblin\nTOKEN: [MH3:9] Elf Warrior 1/1\nTOKEN: [CUSTOM:4] Elephant 5/5\n");
        assertThat(tokens).containsExactly(
                new Dto.TokenPrint("Goblin", "M21", 2, null),
                new Dto.TokenPrint("Elf Warrior", "MH3", 9, "1/1"),
                new Dto.TokenPrint("Elephant", "CUSTOM", 4, "5/5"));
    }
}
