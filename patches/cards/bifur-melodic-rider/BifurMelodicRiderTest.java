package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

import mage.counters.CounterType;

public class BifurMelodicRiderTest extends CardTestPlayerBase {
    private static final String CARD = "Bifur, Melodic Rider";
    private static final String RING = "Sol Ring";

    private void cast(int rings) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 6);
        addCard(Zone.BATTLEFIELD, playerA, RING, rings);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    private void attack(int rings) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, RING, rings);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
    }

    @Test public void entersOnceWithoutAnEnduringStory() {
        cast(1); // Bifur + Sol Ring = two
        assertCounterCount(CARD, CounterType.P1P1, 1);
    }

    @Test public void entersTwiceWhenItselfGivesTheEnduringStory() {
        cast(2); // Bifur is the third (ruling)
        assertCounterCount(CARD, CounterType.P1P1, 2);
    }

    @Test public void attacksOnceWithoutAnEnduringStory() {
        attack(1);
        assertCounterCount(CARD, CounterType.P1P1, 1);
    }

    @Test public void attacksTwiceWithAnEnduringStory() {
        attack(2);
        assertCounterCount(CARD, CounterType.P1P1, 2);
    }

    @Test public void otherDwarfTriggersTwiceWithAnEnduringStory() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, RING, 2);
        addCard(Zone.HAND, playerA, "Dwarven Priest"); // gain 1 life for each creature you control
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Dwarven Priest");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        // not strict: the two identical triggers would ask for an order
        execute();
        assertLife(playerA, 24); // two creatures, twice
    }

    @Test public void otherDwarfTriggersOnceWithoutAnEnduringStory() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, RING, 1);
        addCard(Zone.HAND, playerA, "Dwarven Priest");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Dwarven Priest");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerA, 22);
    }

    @Test public void nonDwarfTriggersAreNotDoubled() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, RING, 2);
        addCard(Zone.HAND, playerA, "Elvish Visionary"); // ETB: draw a card
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.LIBRARY, playerA, "Island", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Elvish Visionary");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertHandCount(playerA, 1);
    }

    @Test public void theEnduringStoryStaysAfterTheArtifactsLeave() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, RING, 2);
        addCard(Zone.HAND, playerB, "Smash to Smithereens", 2); // destroy target artifact
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 4);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Smash to Smithereens", RING);
        waitStackResolved(2, PhaseStep.PRECOMBAT_MAIN, playerB);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Smash to Smithereens", RING);
        attack(3, playerA, CARD);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerA, RING, 2);
        assertCounterCount(CARD, CounterType.P1P1, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:147] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("147", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
