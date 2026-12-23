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
}
