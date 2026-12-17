package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class JadziaDaxLivingLegacyTest extends CardTestPlayerBase {
    private static final String CARD = "Jadzia Dax, Living Legacy";

    @Test public void growsThenAddsManaEqualToCounters() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.P1P1, 2);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkManaPool("GGG", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "G", 3);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 3);
    }

    @Test public void firstTurnMakesOneGreen() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkManaPool("G", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "G", 1);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPowerToughness(playerA, CARD, 1, 2);
    }

    @Test public void transferSymbiontFromHand() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "<i>Transfer Symbiont</i> &mdash; {2}{G}", "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertCounterCount(playerA, "Grizzly Bears", CounterType.P1P1, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:204] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("204", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
