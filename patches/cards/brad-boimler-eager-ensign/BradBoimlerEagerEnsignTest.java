package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BradBoimlerEagerEnsignTest extends CardTestPlayerBase {
    private static final String CARD = "Brad Boimler, Eager Ensign";

    @Test public void tappingMakesCountersOneBigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Battlegrowth");
        attack(1, playerA, CARD);
        castSpell(1, PhaseStep.DECLARE_BLOCKERS, playerA, "Battlegrowth", CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
        assertAbility(playerA, CARD, LifelinkAbility.getInstance(), true);
    }

    @Test public void withoutTappingOneCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Battlegrowth");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Battlegrowth", CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void theBonusLastsOnlyThisTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Battlegrowth");
        attack(1, playerA, CARD);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Battlegrowth", CARD);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:5] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("5", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
