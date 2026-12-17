package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BElannaTorresScrapperTest extends CardTestPlayerBase {
    private static final String CARD = "B'Elanna Torres, Scrapper";

    private void ready(String libraryCard) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, libraryCard, 6);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}: Surveil 2");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
    }

    @Test public void revealedArtifactDrawsACard() {
        ready("Ornithopter");
        setChoice(playerA, true);
        execute();
        assertHandCount(playerA, "Ornithopter", 1);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
    }

    @Test public void otherwiseTwoCounters() {
        ready("Forest");
        setChoice(playerA, true);
        execute();
        assertHandCount(playerA, 0);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void decliningTheRevealAlsoGivesCounters() {
        ready("Ornithopter");
        setChoice(playerA, false);
        execute();
        assertHandCount(playerA, 0);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:82] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("82", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
