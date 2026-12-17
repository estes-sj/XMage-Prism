package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WillieLumpkinPostmanTest extends CardTestPlayerBase {
    private static final String CARD = "Willie Lumpkin, Postman";
    private static final String BEARS = "Grizzly Bears";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.LIBRARY, playerA, "Plains", 3);
        addCard(Zone.LIBRARY, playerB, "Island", 5);
        attack(1, playerA, CARD);
        setStrictChooseMode(true);
    }

    @Test public void unblockableAndBothDrawThenOpponentCannotAttackNextTurn() {
        setup();
        block(1, playerB, BEARS, CARD);
        setChoice(playerB, true);
        attack(2, playerB, BEARS);
        setStopAt(2, PhaseStep.END_TURN);
        try {
            execute();
            Assert.fail("the Bears should not be able to attack on B's next turn");
        } catch (AssertionError e) {
            if (!e.getMessage().contains("Can't find available command - attack:" + BEARS)) {
                throw e;
            }
        }
        assertLife(playerB, 20 - 1);
        assertHandCount(playerA, 1);
        assertHandCount(playerB, 2); // turn 2 draw plus Willie's card
        assertLife(playerA, 20);
    }

    @Test public void restrictionEndsAfterTheirNextTurn() {
        setup();
        setChoice(playerB, true);
        attack(4, playerB, BEARS);
        setStopAt(4, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 20 - 2);
    }

    @Test public void decliningTheDrawMeansNoRestriction() {
        setup();
        setChoice(playerB, false);
        attack(2, playerB, BEARS);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, 1);
        assertHandCount(playerB, 1); // only the turn 2 draw
        assertLife(playerA, 20 - 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:101] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("101", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
