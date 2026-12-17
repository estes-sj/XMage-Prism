package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WorfIntelligenceContractorTest extends CardTestPlayerBase {
    private static final String CARD = "Worf, Intelligence Contractor";

    @Test public void stealsAnUntappedCheapCreatureWithHaste() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears", 1, true);
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        attack(1, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerB, "Hill Giant", 1);
    }

    @Test public void backAtTheEndOfTheTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerB, "Grizzly Bears", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:180] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("180", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
