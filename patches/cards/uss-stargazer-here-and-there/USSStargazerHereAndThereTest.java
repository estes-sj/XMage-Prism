package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class USSStargazerHereAndThereTest extends CardTestPlayerBase {
    private static final String CARD = "U.S.S. Stargazer, Here and There";

    @Test public void belowSixIsNotACreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 5);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertType(CARD, CardType.CREATURE, false);
    }

    @Test public void flyingCreatureAtSix() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 6);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPowerToughness(playerA, CARD, 4, 3);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), true);
    }

    @Test public void attackMakesAnExiledAttackingCopy() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 6);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerB, 12);
        assertTokenCount(playerA, "Spacecraft Illusion Token", 0);
    }

    @Test public void noTokenBelowSix() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 5);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerB, 20);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:129] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("129", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
