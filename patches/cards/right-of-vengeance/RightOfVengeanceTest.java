package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class RightOfVengeanceTest extends CardTestPlayerBase {
    private static final String CARD = "Right of Vengeance";

    @Test public void destroysAnAttackerAndMakesAWarrior() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, CARD);
        attack(2, playerB, "Grizzly Bears");
        setStopAt(2, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerA, 18);
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
        assertTokenCount(playerA, "Klingon Warrior Token", 1);
    }

    @Test public void eachDamagingCreatureTriggers() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears", 2);
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, CARD);
        attack(2, playerB, "Grizzly Bears");
        attack(2, playerB, "Grizzly Bears");
        setStopAt(2, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertGraveyardCount(playerB, "Grizzly Bears", 2);
        assertTokenCount(playerA, "Klingon Warrior Token", 2);
    }

    @Test public void endsWithTheTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        attack(4, playerB, "Grizzly Bears");
        setStopAt(4, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerA, 18);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertTokenCount(playerA, "Klingon Warrior Token", 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:27] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("27", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
