package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KesEvolvingTelepathTest extends CardTestPlayerBase {
    private static final String CARD = "Kes, Evolving Telepath";

    @Test public void timeCounterThenDrawThatMany() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 20);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.TIME, 2);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertCounterCount(playerA, CARD, CounterType.TIME, 3);
        assertHandCount(playerA, 3);
    }

    @Test public void ninthCounterSacrificesHer() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 20);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.TIME, 8);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertLibraryCount(playerA, 11);
    }

    @Test public void onlyOnYourOwnEndStep() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertCounterCount(playerA, CARD, CounterType.TIME, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:45] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("45", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
