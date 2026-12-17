package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ThomilTheDestroyerTest extends CardTestPlayerBase {
    private static final String CARD = "Thomil, the Destroyer";

    @Test public void plusTwoMakesAZombie() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "+2:");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, "Zombie Token", 1);
        assertCounterCount(playerA, CARD, CounterType.LOYALTY, 6);
        Assert.assertTrue(getPermanent(CARD, playerA).hasSubtype(SubType.THOMIL, currentGame));
    }

    @Test public void zeroSacrificesForBlackMana() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.HAND, playerA, "Gravedigger"); // {3}{B}
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "0:");
        setChoice(playerA, true);
        setChoice(playerA, "Grizzly Bears");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        // BBB is not enough for Gravedigger, so check the mana in the pool instead
        runCode("pool has BBB", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) ->
                Assert.assertEquals(3, player.getManaPool().getBlack()));
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void minusFiveMakesLordOfThePit() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "+2:");
        activateAbility(3, PhaseStep.PRECOMBAT_MAIN, playerA, "-5:");
        // turn 5 upkeep: the token sacrifices another creature
        setChoice(playerA, "Grizzly Bears");
        setStopAt(5, PhaseStep.DRAW);
        execute();
        assertPermanentCount(playerA, "Lord of the Pit", 1);
        assertPowerToughness(playerA, "Lord of the Pit", 7, 7);
        assertAbility(playerA, "Lord of the Pit", mage.abilities.keyword.FlyingAbility.getInstance(), true);
        assertCounterCount(playerA, CARD, CounterType.LOYALTY, 1);
    }

    @Test public void lordOfThePitDealsSevenWithNothingToSacrifice() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "+2:");
        activateAbility(3, PhaseStep.PRECOMBAT_MAIN, playerA, "-5:");
        // turn 5 upkeep sacrifices the Zombie, turn 7 upkeep has nothing left to sacrifice
        setStopAt(7, PhaseStep.DRAW);
        execute();
        assertPermanentCount(playerA, "Zombie Token", 0);
        assertPermanentCount(playerA, "Lord of the Pit", 1);
        assertLife(playerA, 13);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:19] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("19", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
