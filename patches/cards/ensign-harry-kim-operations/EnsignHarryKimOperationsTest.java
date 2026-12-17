package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class EnsignHarryKimOperationsTest extends CardTestPlayerBase {
    private static final String CARD = "Ensign Harry Kim, Operations";

    @Test public void aBiggerCreatureEnteringAddsACounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void anEqualOrSmallerCreatureDoesNot() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Memnite");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Memnite");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
    }

    @Test public void removeTwoCountersToDraw() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.P1P1, 1);
        addCounters(1, PhaseStep.UPKEEP, playerA, "Grizzly Bears", CounterType.P1P1, 1);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, Remove two +1/+1 counters");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 1);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
        assertCounterCount(playerA, "Grizzly Bears", CounterType.P1P1, 0);
    }

    @Test public void cannotPayWithFewerThanTwoCounters() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.P1P1, 1);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, Remove two +1/+1 counters");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        try {
            execute();
            Assert.fail("one counter is not enough");
        } catch (Throwable e) {
            Assert.assertTrue(e.getMessage(), e.getMessage().contains("Can't find ability to activate command"));
        }
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:15] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("15", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
