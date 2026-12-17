package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ChiraAllInTest extends CardTestPlayerBase {
    private static final String CARD = "Chira, All In";
    private static final String TREASURE = "Treasure Token";

    private void assertTriggered(int times) {
        assertCounterCount(playerA, CARD, CounterType.P1P1, times);
        assertPermanentCount(playerA, TREASURE, times);
        if (times > 0) {
            assertTappedCount(TREASURE, true, times);
        }
    }

    @Test public void yourRandomDiscardTriggersOnce() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Goblin Lore"); // draw four cards, then discard three cards at random
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Goblin Lore");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, 4); // Goblin Lore and the three discarded cards
        assertTriggered(1);
    }

    @Test public void aDiscardYouChooseDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.HAND, playerA, "Careful Study"); // draw two cards, then discard two cards
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Careful Study");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, 3);
        assertTriggered(0);
    }

    @Test public void anOpponentsRandomDiscardDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.HAND, playerA, "Hymn to Tourach"); // target player discards two cards at random
        addCard(Zone.HAND, playerB, "Island", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Hymn to Tourach", playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, "Island", 2);
        assertTriggered(0);
    }

    @Test public void flippingThreeCoinsTriggersOnce() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Goblin Traprunner"); // whenever it attacks, flip three coins
        attack(1, playerA, "Goblin Traprunner");
        setFlipCoinResult(playerA, false);
        setFlipCoinResult(playerA, false);
        setFlipCoinResult(playerA, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertTriggered(1);
    }

    @Test public void anOpponentsCoinFlipDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Goblin Traprunner");
        attack(2, playerB, "Goblin Traprunner");
        setFlipCoinResult(playerB, false);
        setFlipCoinResult(playerB, false);
        setFlipCoinResult(playerB, false);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertTriggered(0);
    }

    @Test public void rollingADieTriggers() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.HAND, playerA, "Contact Other Plane"); // roll a d20
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Contact Other Plane");
        setDieRollResult(playerA, 1);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, "Contact Other Plane", 1);
        assertTriggered(1);
    }

    @Test public void aTargetChosenAtRandomTriggers() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Goblin Test Pilot"); // {T}: 2 damage to any target at random
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}:");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertTriggered(1);
    }

    @Test public void aTargetYouChooseDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 17);
        assertTriggered(0);
    }

    @Test public void aModeChosenAtRandomTriggers() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        // at the beginning of your upkeep, choose one at random: create a token
        addCard(Zone.BATTLEFIELD, playerA, "Outlaws' Merriment");
        setStopAt(3, PhaseStep.DRAW);
        execute();
        // turns 1 and 3 each have your upkeep
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
        assertPermanentCount(playerA, TREASURE, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:21] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("21", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
