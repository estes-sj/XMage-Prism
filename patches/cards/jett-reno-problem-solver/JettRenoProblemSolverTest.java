package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class JettRenoProblemSolverTest extends CardTestPlayerBase {
    private static final String CARD = "Jett Reno, Problem Solver";

    private void castAbrade(int turn, TestPlayer player, String target) {
        castSpell(turn, PhaseStep.PRECOMBAT_MAIN, player, "Abrade", target);
        setModeChoice(player, "1");
    }

    @Test public void tappedSurveils() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.LIBRARY, playerA, "Forest");
        attack(1, playerA, CARD);
        addTarget(playerA, "Forest"); // surveil to graveyard
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Forest", 1);
        assertHandCount(playerA, 0);
        assertLife(playerB, 19);
    }

    @Test public void tappedWithFourPowerDraws() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Giant Growth");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Giant Growth", CARD);
        attack(1, playerA, CARD);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertHandCount(playerA, 1);
        assertLife(playerB, 16);
    }

    @Test public void dilemmaAddsACounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:67] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("67", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
