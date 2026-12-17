package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class USSEnterpriseCTimeTossedTest extends CardTestPlayerBase {
    private static final String CARD = "U.S.S. Enterprise-C, Time-Tossed";

    @Test public void stationLevels() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 2);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertType(CARD, CardType.CREATURE, false);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), false);
    }

    @Test public void creatureWithFlyingAtThree() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 3);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertType(CARD, CardType.CREATURE, true);
        assertPowerToughness(playerA, CARD, 6, 6);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), true);
    }

    @Test public void discardHandOnEnter() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Grizzly Bears", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 2);
        assertHandCount(playerA, 2);
    }

    @Test public void declineDiscard() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Grizzly Bears", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, "Grizzly Bears", 2);
        assertGraveyardCount(playerA, "Grizzly Bears", 0);
    }

    @Test public void discardHandWhenItDies() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.CHARGE, 3);
        addCard(Zone.HAND, playerA, "Grizzly Bears", 2);
        addCard(Zone.HAND, playerB, "Shatter");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, "Shatter", CARD);
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, "Grizzly Bears", 2);
        assertHandCount(playerA, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:126] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("126", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
