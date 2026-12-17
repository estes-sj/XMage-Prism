package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MercifulMandateTest extends CardTestPlayerBase {
    private static final String CARD = "Merciful Mandate";

    @Test public void untapsAndKeepsCombat() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        attack(1, playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertTapped("Grizzly Bears", false);
        assertLife(playerB, 18);
    }

    @Test public void canEndTheCombat() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        attack(1, playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertTapped("Grizzly Bears", false);
        assertLife(playerB, 20);
    }

    @Test public void outsideCombatOnlyUntaps() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears", 1, true);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertTapped("Grizzly Bears", false);
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:25] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("25", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
