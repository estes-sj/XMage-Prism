package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class AmbassadorKEhleyrTest extends CardTestPlayerBase {
    private static final String CARD = "Ambassador K'Ehleyr";

    @Test public void oneNonlandRevealedMeansOneCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 2);
        addCard(Zone.LIBRARY, playerB, "Forest", 2);
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertHandCount(playerB, "Forest", 1);
        assertAbility(playerA, CARD, VigilanceAbility.getInstance(), true);
    }

    @Test public void twoNonlandsMeanTwoCounters() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 2);
        addCard(Zone.LIBRARY, playerB, "Hill Giant", 2);
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void landsOnlyMeansNoCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Forest", 2);
        addCard(Zone.LIBRARY, playerB, "Forest", 2);
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:9] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("9", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
