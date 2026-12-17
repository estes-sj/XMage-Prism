package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GollumRiddleMasterTest extends CardTestPlayerBase {
    private static final String CARD = "Gollum, Riddle Master";
    private static final String BEARS = "Grizzly Bears"; // mana value 2
    private static final String BOLT = "Lightning Bolt"; // mana value 1
    private static final String BIRD = "Ornithopter"; // mana value 0

    private void gollum(String choice) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 8);
        addCard(Zone.BATTLEFIELD, playerB, "Forest", 8);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, choice);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
    }

    @Test public void evenTriggersOnEvenAndZeroButNotOdd() {
        gollum("even");
        addCard(Zone.HAND, playerB, BEARS);
        addCard(Zone.HAND, playerB, BIRD);
        addCard(Zone.HAND, playerB, BOLT);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, playerA); // odd: nothing
        waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BEARS);
        setModeChoice(playerA, "1"); // counter
        waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BIRD);
        setModeChoice(playerA, "1"); // next available: drain
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertCounterCount(CARD, CounterType.P1P1, 1);
        assertLife(playerB, 18);
        assertLife(playerA, 20 - 3 + 2);
    }

    @Test public void oddTriggersOnOddButNotEven() {
        gollum("odd");
        addCard(Zone.HAND, playerB, BEARS);
        addCard(Zone.HAND, playerB, BIRD);
        addCard(Zone.HAND, playerB, BOLT);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BEARS);
        waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BIRD);
        waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, playerA);
        setModeChoice(playerA, "3"); // draw
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertCounterCount(CARD, CounterType.P1P1, 0);
        assertHandCount(playerA, 1);
        assertLife(playerB, 20);
    }

    @Test public void ownSpellsDontTrigger() {
        gollum("even");
        addCard(Zone.HAND, playerA, BIRD);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BIRD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertCounterCount(CARD, CounterType.P1P1, 0);
    }

    @Test public void eachModeOnceThenNothing() {
        gollum("even");
        addCard(Zone.HAND, playerB, BEARS, 4);
        for (int i = 0; i < 4; i++) {
            castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BEARS);
            if (i < 3) {
                setModeChoice(playerA, "1"); // counter, then drain, then draw
            }
            waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN);
        }
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerB, BEARS, 4);
        assertPermanentCount(playerA, CARD, 1);
        assertCounterCount(CARD, CounterType.P1P1, 1);
        assertLife(playerB, 18);
        assertLife(playerA, 22);
        assertHandCount(playerA, 1);
    }

    @Test public void drainOnlyAndDrawOnlyWhenChosenFirst() {
        gollum("even");
        addCard(Zone.HAND, playerB, BEARS);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BEARS);
        setModeChoice(playerA, "3"); // draw
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertHandCount(playerA, 1);
        assertCounterCount(CARD, CounterType.P1P1, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:70] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("70", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
