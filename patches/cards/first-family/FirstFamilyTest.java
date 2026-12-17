package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class FirstFamilyTest extends CardTestPlayerBase {
    private static final String CARD = "First Family";

    private void base() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
    }

    private void run() {
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void countsItsOwnTwoColors() {
        base();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        run();
        assertHandCount(playerA, 2);
        assertLife(playerA, 22);
    }

    @Test public void countsPermanentColorsOnce() {
        base();
        addCard(Zone.BATTLEFIELD, playerA, "Raging Goblin"); // red
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears"); // green again
        addCard(Zone.BATTLEFIELD, playerA, "Darksteel Relic"); // colorless
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        run();
        assertHandCount(playerA, 3);
        assertLife(playerA, 23);
    }

    @Test public void countsEarlierSpellsThisTurn() {
        base();
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        run();
        assertHandCount(playerA, 3);
        assertLife(playerA, 23);
    }

    @Test public void opponentsPermanentsAndSpellsDontCount() {
        base();
        addCard(Zone.BATTLEFIELD, playerB, "Raging Goblin");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        run();
        assertHandCount(playerA, 2);
        assertLife(playerA, 22);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:83] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("83", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
