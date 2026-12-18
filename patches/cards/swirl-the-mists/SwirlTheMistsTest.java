package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SwirlTheMistsTest extends CardTestPlayerBase {
    private static final String CARD = "Swirl the Mists";

    @Test
    public void everyColorWordBecomesTheChosenOne() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade"); // White creatures get +1/+1.
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Black");
        // Terror's "nonblack" stays nonblack, so it can't destroy the Black Knight but can destroy the Bears
        addCard(Zone.HAND, playerA, "Terror");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Terror", "Grizzly Bears"); // after an untap: paying for Swirl may tap a Swamp

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertPowerToughness(playerA, "White Knight", 2, 2);
        assertPowerToughness(playerA, "Black Knight", 3, 3);
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
    }

    @Test
    public void theChangeEndsWhenItLeaves() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade");
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Black");
        addCard(Zone.HAND, playerA, "Disenchant");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Disenchant", CARD); // after an untap: paying for Swirl may tap a Plains

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, CARD, 1);
        assertPowerToughness(playerA, "White Knight", 3, 3);
        assertPowerToughness(playerA, "Black Knight", 2, 2);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [CHK:94] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("CHK", info.getSetCode());
            Assert.assertEquals("94", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
