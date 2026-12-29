package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class PrimitiveJusticeTest extends CardTestPlayerBase {
    private static final String CARD = "Primitive Justice";

    private static final String A = "Sol Ring";
    private static final String B = "Mind Stone";
    private static final String C = "Wayfarer's Bauble";
    private static final String D = "Chromatic Star";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.BATTLEFIELD, playerB, A);
        addCard(Zone.BATTLEFIELD, playerB, B);
        addCard(Zone.BATTLEFIELD, playerB, C);
        addCard(Zone.BATTLEFIELD, playerB, D);
    }

    private void run() {
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test
    public void unpaidDestroysOneArtifact() {
        setup();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, A);
        setChoice(playerA, false); // {1}{R}
        setChoice(playerA, false); // {1}{G}
        run();
        assertGraveyardCount(playerB, A, 1);
        assertPermanentCount(playerB, B, 1);
        assertPermanentCount(playerB, C, 1);
        assertLife(playerA, 20);
    }

    @Test
    public void redPaymentTwiceDestroysThreeNoLife() {
        setup();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, A + "^" + B + "^" + C);
        setChoice(playerA, true);
        setChoice(playerA, true);
        setChoice(playerA, false); // no more {1}{R}
        setChoice(playerA, false); // {1}{G}
        run();
        assertGraveyardCount(playerB, A, 1);
        assertGraveyardCount(playerB, B, 1);
        assertGraveyardCount(playerB, C, 1);
        assertPermanentCount(playerB, D, 1);
        assertLife(playerA, 20);
    }

    @Test
    public void greenPaymentDestroysAnotherAndGainsOne() {
        setup();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, A + "^" + B);
        setChoice(playerA, false); // {1}{R}
        setChoice(playerA, true);  // {1}{G} once
        setChoice(playerA, false);
        run();
        assertGraveyardCount(playerB, A, 1);
        assertGraveyardCount(playerB, B, 1);
        assertPermanentCount(playerB, C, 1);
        assertLife(playerA, 21);
    }

    @Test
    public void bothKindsOfPaymentTogether() {
        setup();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, A + "^" + B + "^" + C);
        setChoice(playerA, true);  // {1}{R} once
        setChoice(playerA, false);
        setChoice(playerA, true);  // {1}{G} once
        setChoice(playerA, false);
        run();
        assertGraveyardCount(playerB, A, 1);
        assertGraveyardCount(playerB, B, 1);
        assertGraveyardCount(playerB, C, 1);
        assertPermanentCount(playerB, D, 1);
        assertLife(playerA, 21);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ALL:77] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ALL", info.getSetCode());
            Assert.assertEquals("77", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
