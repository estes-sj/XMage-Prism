package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ExploratoryMissionTest extends CardTestPlayerBase {
    private static final String CARD = "Exploratory Mission";

    private void library() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Mountain");
        addCard(Zone.LIBRARY, playerA, "Lightning Bolt");
    }

    @Test public void landfallExilesUntilANonlandAndLetsYouPlayIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Forest");
        library();
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.QUEST, 1);
        assertLife(playerB, 17);
    }

    @Test public void fifthCounterAddsRedMana() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.QUEST, 4);
        addCard(Zone.HAND, playerA, "Forest");
        library();
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkManaPool("RR floats", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "R", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.QUEST, 5);
        assertLife(playerB, 17);
    }

    @Test public void noManaBeforeTheFifthCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.QUEST, 3);
        addCard(Zone.HAND, playerA, "Forest");
        library();
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkManaPool("no mana", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "R", 0);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.QUEST, 4);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:150] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("150", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
