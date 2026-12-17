package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ColossalCloneMasterTest extends CardTestPlayerBase {
    private static final String CARD = "Colossal Clone Master";

    @Test public void copiesWithoutLegendAndSizedByLandNames() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp");
        addCard(Zone.BATTLEFIELD, playerA, "Isamaru, Hound of Konda");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Isamaru, Hound of Konda");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Isamaru, Hound of Konda", 2);
        assertPowerToughness(playerA, "Isamaru, Hound of Konda", 4, 4, Filter.ComparisonScope.Any);
        assertPowerToughness(playerA, "Isamaru, Hound of Konda", 2, 2, Filter.ComparisonScope.Any);
    }

    @Test public void declineLeavesAZeroZero() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 6);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:38] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("38", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
