package mage.server.web;

import mage.cards.decks.DeckCardInfo;
import mage.cards.decks.DeckCardLists;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DeckForTypeTest {

    @Test
    void tinyLeadersTakesItsLeaderFromTheSideboard() {
        DeckCardLists deck = new DeckCardLists();
        deck.setCards(new ArrayList<>(List.of(new DeckCardInfo("Mountain", "1", "LEA"))));
        deck.setSideboard(new ArrayList<>(List.of(new DeckCardInfo("Zurgo Bellstriker", "169", "DTK"), new DeckCardInfo("Shock", "1", "M21"))));
        DeckCardLists tiny = DeckSupport.forType(deck, "Variant Magic - Tiny Leaders");
        assertThat(tiny.getName()).isEqualTo("Zurgo Bellstriker");
        assertThat(tiny.getSideboard()).hasSize(1);
        assertThat(deck.getSideboard()).hasSize(2);
        assertThat(DeckSupport.forType(deck, "Variant Magic - Commander")).isSameAs(deck);
    }

    @Test
    void aHighlanderDeckGetsTheCardTakenForItsCommanderBack() {
        DeckCardLists deck = new DeckCardLists();
        deck.setCards(new ArrayList<>(List.of(new DeckCardInfo("Mountain", "1", "LEA", 99))));
        deck.setSideboard(new ArrayList<>(List.of(new DeckCardInfo("Zurgo Bellstriker", "169", "DTK"))));
        DeckCardLists whole = DeckSupport.forType(deck, "Constructed - Canadian Highlander");
        assertThat(whole.getCards()).hasSize(2);
        assertThat(whole.getSideboard()).isEmpty();
        assertThat(deck.getSideboard()).hasSize(1);
        assertThat(DeckSupport.forType(deck, "Constructed - Australian Highlander")).isSameAs(deck);
        assertThat(DeckSupport.forType(deck, "Variant Magic - Commander")).isSameAs(deck);
    }

    @Test
    void aRandomDeckHasTheSizeOfItsFormat() {
        assertThat(WebSession.randomOptions("Constructed - Canadian Highlander", "")).extracting("size", "singleton", "commander").containsExactly(100, true, false);
        assertThat(WebSession.randomOptions("Constructed - Australian Highlander", "")).extracting("size", "singleton").containsExactly(60, true);
        assertThat(WebSession.randomOptions("Constructed - Modern", "")).extracting("size", "singleton").containsExactly(60, false);
        assertThat(WebSession.randomOptions("Variant Magic - Brawl", "")).extracting("size", "commander").containsExactly(60, true);
        assertThat(WebSession.randomOptions("Variant Magic - Tiny Leaders", "")).extracting("size", "commander").containsExactly(50, true);
    }

    @Test
    void aMomirDeckHas60LandsOfTheChosenColors() {
        assertThat(WebSession.momirLands("")).isEqualTo("12 Plains\n12 Island\n12 Swamp\n12 Mountain\n12 Forest");
        assertThat(WebSession.momirLands("UBG")).isEqualTo("20 Island\n20 Swamp\n20 Forest");
        assertThat(WebSession.momirLands("R")).isEqualTo("60 Mountain");
    }

    @Test
    void everyReadyMadeDeckHas60CardsAndNoDoubleInASingletonFormat() {
        var lists = BotDecks.readyLists();
        assertThat(lists).containsKeys("Standard", "Modern", "Pioneer", "Pauper", "Legacy", "Premodern", "Brawl", "Oathbreaker");
        lists.forEach((format, decks) -> decks.forEach((name, text) -> {
            var lines = text.lines().map(l -> l.replaceFirst("^SB: ", "")).toList();
            assertThat(lines).as(name).allMatch(l -> l.matches("\\d+ .+")).doesNotHaveDuplicates();
            assertThat(lines.stream().mapToInt(l -> Integer.parseInt(l.split(" ")[0])).sum()).as(format + " " + name).isEqualTo(60);
            if (format.equals("Brawl") || format.equals("Oathbreaker")) {
                assertThat(lines).as(name).allMatch(l -> l.startsWith("1 ") || l.matches("\\d+ (Plains|Island|Swamp|Mountain|Forest)"));
            }
        }));
    }
}
