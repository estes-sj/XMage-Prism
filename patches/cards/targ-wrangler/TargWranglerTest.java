package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TargWranglerTest extends CardTestPlayerBase {
    private static final String CARD = "Targ Wrangler";

    @Test public void sacrificesANonlandPermanentAfterAttacking() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        attack(1, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 15);
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, CARD, 1);
        assertPermanentCount(playerA, "Forest", 1);
    }

    @Test public void mayHaveToSacrificeItself() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        attack(1, playerA, CARD);
        setChoice(playerA, CARD);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertPermanentCount(playerA, "Forest", 1);
    }

    @Test public void noSacrificeWithoutAttacking() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void hasMenace() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertAbility(playerA, CARD, new MenaceAbility(), true);
        assertPowerToughness(playerA, CARD, 5, 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:175] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("175", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
