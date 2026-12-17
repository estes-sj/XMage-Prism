package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TemporalConquerorTest extends CardTestPlayerBase {
    private static final String CARD = "Temporal Conqueror";

    private void cast() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
    }

    @Test public void returnsLandAlreadyInGraveyard() {
        cast();
        addCard(Zone.GRAVEYARD, playerA, "Swamp");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 4);
        setChoice(playerA, "Swamp");
        execute();
        assertHandCount(playerA, "Swamp", 1);
        assertGraveyardCount(playerA, "Grizzly Bears", 3);
        assertTokenCount(playerA, "Treasure Token", 0);
    }

    @Test public void returnsLandJustMilled() {
        cast();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Swamp", 3);
        setChoice(playerA, "Swamp");
        execute();
        assertHandCount(playerA, "Swamp", 1);
        assertGraveyardCount(playerA, "Swamp", 2);
        assertLibraryCount(playerA, 0);
        assertTokenCount(playerA, "Treasure Token", 0);
    }

    @Test public void treasureWithoutLand() {
        cast();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 4);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 3);
        assertHandCount(playerA, 0);
        assertTokenCount(playerA, "Treasure Token", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:219] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("219", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
