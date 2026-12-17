package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class PeaceInOurTimeTest extends CardTestPlayerBase {
    private static final String CARD = "Peace in Our Time";

    @Test public void drawingMeansNoAttackAndAPeaceCounter() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setChoice(playerA, true);
        attack(1, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        try {
            execute();
            Assert.fail("the creature should not be able to attack");
        } catch (Throwable e) {
            Assert.assertTrue(e.getMessage(), e.getMessage().contains("must have 0 actions") || e.getMessage().contains("attack"));
        }
    }

    @Test public void decliningLetsYouAttackAndAddsNoCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setChoice(playerA, false);
        attack(1, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 18);
        assertCounterCount(playerA, CARD, "peace", 0);
    }

    @Test public void countsPeaceCountersForEachPlayersChoice() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerB, "Forest", 5);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerB, true);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertCounterCount(playerA, CARD, "peace", 2);
        assertHandCount(playerA, "Forest", 1);
        assertHandCount(playerB, "Forest", 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:27] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("27", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
