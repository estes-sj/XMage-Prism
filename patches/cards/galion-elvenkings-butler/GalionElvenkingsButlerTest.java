package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.counters.CounterType;
import org.mage.test.player.TestPlayer;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GalionElvenkingsButlerTest extends CardTestPlayerBase {
    private static final String CARD = "Galion, Elvenking's Butler";
    private static final String BEARS = "Grizzly Bears";

    @Test public void targetBecomesCopyOfGalionsPowerAndToughness() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        attack(1, playerA, CARD);
        addTarget(playerA, BEARS);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, BEARS, 4, 4);
    }

    @Test public void effectEndsAtEndOfTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        attack(1, playerA, CARD);
        addTarget(playerA, BEARS);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, BEARS, 2, 2);
    }

    @Test public void valuesAreLockedOnResolution() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.HAND, playerA, "Giant Growth");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        attack(1, playerA, CARD);
        addTarget(playerA, BEARS);
        castSpell(1, PhaseStep.DECLARE_BLOCKERS, playerA, "Giant Growth", CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, CARD, 7, 7);
        assertPowerToughness(playerA, BEARS, 4, 4);
    }

    @Test public void countersStillApplyOnTopOfTheNewBase() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCounters(1, PhaseStep.UPKEEP, playerA, BEARS, CounterType.P1P1, 1);
        attack(1, playerA, CARD);
        addTarget(playerA, BEARS);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, BEARS, 5, 5);
    }

    @Test public void canChooseNoTarget() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        attack(1, playerA, CARD);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, BEARS, 2, 2);
    }

    @Test public void cantTargetGalionOrAnOpponentsCreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        attack(1, playerA, CARD);
        addTarget(playerA, TestPlayer.TARGET_SKIP); // no other creature of yours to choose
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerB, BEARS, 2, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:125] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("125", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
