package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WillRikerFirstInTheFieldTest extends CardTestPlayerBase {
    private static final String CARD = "Will Riker, First in the Field";

    private void riker() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 2);
        addCard(Zone.LIBRARY, playerA, "Forest", 2);
    }

    @Test public void putsTwoLandsOntoTheBattlefieldAtCombat() {
        riker();
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertPermanentCount(playerA, "Forest", 2);
        assertLibraryCount(playerA, "Grizzly Bears", 2);
    }

    @Test public void sacrificesThoseLandsAtTheEndStep() {
        riker();
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, "Forest", 0);
        assertGraveyardCount(playerA, "Forest", 2);
        assertPermanentCount(playerA, "Island", 1);
    }

    @Test public void doesNothingOnTheOpponentsTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 4);
        setStopAt(2, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertPermanentCount(playerA, "Forest", 0);
        assertGraveyardCount(playerA, "Forest", 2);
        assertLibraryCount(playerA, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:179] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("179", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
