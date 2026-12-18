package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SpectralShiftTest extends CardTestPlayerBase {
    private static final String CARD = "Spectral Shift";

    @Test
    public void theColorMode() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade"); // White creatures get +1/+1.
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Crusade");
        setChoice(playerA, false); // no entwine
        setModeChoice(playerA, "2");
        setChoice(playerA, "white");
        setChoice(playerA, "black");

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertPowerToughness(playerA, "White Knight", 2, 2);
        assertPowerToughness(playerA, "Black Knight", 3, 3);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [5DN:37] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("5DN", info.getSetCode());
            Assert.assertEquals("37", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
