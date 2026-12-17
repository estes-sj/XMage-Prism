package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class DragonsSmileTest extends CardTestPlayerBase {
    private static final String CARD = "Dragon's Smile";
    private static final String FREE = "Cast with alternative cost: {0}";

    private void hit() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        skipInitShuffling();
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerB, "Mountain", 3);
        addCard(Zone.LIBRARY, playerB, "Lightning Bolt", 2); // last added is on top
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Crew 3");
        setChoice(playerA, "Hill Giant");
        attack(1, playerA, CARD);
    }

    @Test public void exilesThatManyAndPlaysThemForFree() {
        hit();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, FREE);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 13); // 4 combat + 3 from a free Bolt
        assertLibraryCount(playerB, 1);
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
        assertExileCount(playerB, "Lightning Bolt", 1);
    }

    @Test public void freeCastOnlyOncePerTurn() {
        hit();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, FREE);
        waitStackResolved(1, PhaseStep.POSTCOMBAT_MAIN);
        checkPlayableAbility("second one costs mana", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Lightning Bolt", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
    }

    @Test public void nothingIsFreeFromHand() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        checkPlayableAbility("hand spell costs mana", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Lightning Bolt", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void isNotACreatureUntilCrewed() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertType(CARD, mage.constants.CardType.CREATURE, false);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:22] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("22", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
