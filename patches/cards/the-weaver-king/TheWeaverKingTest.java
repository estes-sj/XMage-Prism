package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheWeaverKingTest extends CardTestPlayerBase {
    private static final String CARD = "The Weaver King";

    @Test public void millsThenStealsMilledCreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerB);
        skipInitShuffling();
        addCard(Zone.LIBRARY, playerB, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerB, "Lightning Bolt");
        addCard(Zone.LIBRARY, playerB, "Mountain");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 17);
        assertLibraryCount(playerB, 0);
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
        assertGraveyardCount(playerB, "Mountain", 1);
        assertGraveyardCount(playerB, "Grizzly Bears", 0);
    }

    @Test public void ignoresCreatureThatWasAlreadyInTheGraveyard() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerB, "Grizzly Bears");
        removeAllCardsFromLibrary(playerB);
        skipInitShuffling();
        addCard(Zone.LIBRARY, playerB, "Mountain", 3);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerB, "Mountain", 3);
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Grizzly Bears", 0);
    }

    @Test public void shadowCantBeBlockedByOrdinaryCreatures() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        removeAllCardsFromLibrary(playerB);
        skipInitShuffling();
        addCard(Zone.LIBRARY, playerB, "Mountain", 3);
        attack(1, playerA, CARD);
        block(1, playerB, "Silvercoat Lion", CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 17); // the block was illegal
        assertPermanentCount(playerB, "Silvercoat Lion", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:56] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("56", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
