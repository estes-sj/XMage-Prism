package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FirstStrikeAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LoveOnTheBattlefieldTest extends CardTestPlayerBase {
    private static final String CARD = "Love on the Battlefield";
    private static final String BEARS = "Grizzly Bears";
    private static final String LION = "Silvercoat Lion";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, LION);
        addCard(Zone.LIBRARY, playerA, "Plains", 3);
        setStrictChooseMode(true);
    }

    @Test public void twoAttackersGetFirstStrikeDrawAndCounters() {
        setup();
        setStrictChooseMode(false); // both creatures' identical counter triggers would ask for an order
        attack(1, playerA, BEARS);
        attack(1, playerA, LION);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertAbility(playerA, BEARS, FirstStrikeAbility.getInstance(), true);
        assertAbility(playerA, LION, FirstStrikeAbility.getInstance(), true);
        assertHandCount(playerA, 1);
        assertCounterCount(playerA, BEARS, CounterType.P1P1, 1);
        assertCounterCount(playerA, LION, CounterType.P1P1, 1);
        assertLife(playerB, 20 - 4);
    }

    @Test public void firstStrikeEndsAtEndOfTurn() {
        setup();
        setStrictChooseMode(false); // both creatures' identical counter triggers would ask for an order
        attack(1, playerA, BEARS);
        attack(1, playerA, LION);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertAbility(playerA, BEARS, FirstStrikeAbility.getInstance(), false);
    }

    @Test public void blockedCreatureGetsNoCounter() {
        setup();
        addCard(Zone.BATTLEFIELD, playerB, "Wall of Wood"); // 0/3
        attack(1, playerA, BEARS);
        attack(1, playerA, LION);
        block(1, playerB, "Wall of Wood", BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertCounterCount(playerA, BEARS, CounterType.P1P1, 0);
        assertCounterCount(playerA, LION, CounterType.P1P1, 1);
        assertHandCount(playerA, 1);
    }

    @Test public void oneAttackerDoesNotTrigger() {
        setup();
        attack(1, playerA, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, 0);
        assertCounterCount(playerA, BEARS, CounterType.P1P1, 0);
    }

    @Test public void threeAttackersDoNotTrigger() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, "Elite Vanguard");
        attack(1, playerA, BEARS);
        attack(1, playerA, LION);
        attack(1, playerA, "Elite Vanguard");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, 0);
        assertCounterCount(playerA, BEARS, CounterType.P1P1, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:87] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("87", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
