package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TasteOfParadiseTest extends CardTestPlayerBase {
    private static final String CARD = "Taste of Paradise";

    private void cast(int kicks, int forests) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", forests);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        for (int i = 0; i < kicks; i++) {
            setChoice(playerA, true);
        }
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test
    public void plainGainsThree() {
        cast(0, 4);
        assertLife(playerA, 23);
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void paidOnceGainsSix() {
        cast(1, 6);
        assertLife(playerA, 26);
    }

    @Test
    public void paidTwiceGainsNine() {
        cast(2, 8);
        assertLife(playerA, 29);
    }

    @Test
    public void declinedPaymentLeavesLandsUntapped() {
        cast(0, 6);
        assertLife(playerA, 23);
        assertTappedCount("Forest", true, 4);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ALL:100a] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ALL", info.getSetCode());
            Assert.assertEquals("100a", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
