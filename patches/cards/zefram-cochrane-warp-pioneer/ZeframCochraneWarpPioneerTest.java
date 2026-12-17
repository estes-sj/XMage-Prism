package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ZeframCochraneWarpPioneerTest extends CardTestPlayerBase {
    private static final String CARD = "Zefram Cochrane, Warp Pioneer";

    @Test public void castsArtifactFromTopOnce() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.LIBRARY, playerA, "Myr Retriever");
        addCard(Zone.LIBRARY, playerA, "Sol Ring"); // top
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Sol Ring");
        checkPlayableAbility("once per turn", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Myr Retriever", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Sol Ring", 1);
        assertPermanentCount(playerA, "Myr Retriever", 0);
    }

    @Test public void usableAgainNextTurn() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.LIBRARY, playerA, "Myr Retriever");
        addCard(Zone.LIBRARY, playerA, "Sol Ring"); // top
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Sol Ring");
        checkPlayableAbility("new turn", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Myr Retriever", true);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void nonArtifactOnTopIsNotCastable() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears");
        checkPlayableAbility("not an artifact", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Grizzly Bears", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void notOnOpponentsTurn() {
        skipInitShuffling();
        // artifact creature with flash-like timing is not needed: sorcery-speed check on the opponent's turn
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.LIBRARY, playerA, "Sol Ring");
        checkPlayableAbility("opponent turn", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Sol Ring", false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void spacecraftEntersWithTwoExtraCounters() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.LIBRARY, playerA, "Class-F Shuttlecraft"); // top, cast from the library
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Class-F Shuttlecraft");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Class-F Shuttlecraft", CounterType.CHARGE, 2);
    }

    @Test public void spacecraftFromHandAlsoGetsCounters() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, "Class-F Shuttlecraft");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Class-F Shuttlecraft");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Class-F Shuttlecraft", CounterType.CHARGE, 2);
    }

    @Test public void noCountersWithoutHim() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, "Class-F Shuttlecraft");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Class-F Shuttlecraft");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Class-F Shuttlecraft", CounterType.CHARGE, 0);
    }

    @Test public void opponentsSpacecraftGetNoCounters() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 3);
        addCard(Zone.HAND, playerB, "Class-F Shuttlecraft");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Class-F Shuttlecraft");
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerB, "Class-F Shuttlecraft", CounterType.CHARGE, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:90] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("90", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
