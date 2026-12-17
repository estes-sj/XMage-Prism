package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class JulianBashirFrontierDoctorTest extends CardTestPlayerBase {
    private static final String CARD = "Julian Bashir, Frontier Doctor";

    @Test public void secondCardDrawnEachTurnAddsACounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Divination");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 6);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Divination");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void drawingOnlyOneCardGivesNoCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Opt");
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 6);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Opt");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
    }

    @Test public void attackReturnsACreatureWithManaValueUpToPower() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.P1P1, 1);
        addCard(Zone.GRAVEYARD, playerA, "Grizzly Bears");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void tooExpensiveCreatureIsNotATarget() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, "Hill Giant");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertGraveyardCount(playerA, "Hill Giant", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:21] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("21", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
