package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LootTheAnomalyTest extends CardTestPlayerBase {
    private static final String CARD = "Loot, the Anomaly";
    private static final String ABILITY = "<i>Threshold</i> &mdash; Sacrifice another creature or planeswalker";
    private static final String BEARS = "Grizzly Bears";

    @Test public void negativePowerDealsItsAbsoluteValue() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, CARD, -2, 4);
        assertLife(playerB, 18);
    }

    @Test public void thresholdAbilityMakesHimHitHarder() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, "Island", 7);
        checkPlayableAbility("seven cards", 1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, true);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        setChoice(playerA, BEARS);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, BEARS, 1);
        assertPowerToughness(playerA, CARD, -4, 4);
        assertLife(playerB, 16);
    }

    @Test public void thresholdAbilityNeedsSevenCards() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, "Island", 6);
        checkPlayableAbility("six cards", 1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, false);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void dealsDamageWhenBlocking() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        attack(2, playerB, BEARS);
        block(2, playerA, CARD, BEARS);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BEARS, 1);
        assertDamageReceived(playerA, CARD, 2);
    }

    @Test public void doubleStrikeDealsTwice() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Assault Strobe"); // target creature gains double strike
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Assault Strobe", CARD);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 16);
    }

    @Test public void toughnessForDamageWins() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Doran, the Siege Tower");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 16);
    }

    @Test public void fightUsesRealPower() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.HAND, playerA, "Prey Upon"); // target creature you control fights target creature you don't control
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Prey Upon");
        addTarget(playerA, CARD);
        addTarget(playerA, BEARS);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerB, BEARS, 1);
        assertDamageReceived(playerB, BEARS, 0);
        assertDamageReceived(playerA, CARD, 2);
    }

    @Test public void otherNegativePowerCreatureStillDealsNothing() {
        addCard(Zone.BATTLEFIELD, playerA, "Ornithopter"); // 0/2
        addCard(Zone.BATTLEFIELD, playerA, "Swamp");
        addCard(Zone.HAND, playerA, "Weakness"); // enchanted creature gets -2/-1
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Weakness", "Ornithopter");
        attack(1, playerA, "Ornithopter");
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, "Ornithopter", -2, 1);
        assertLife(playerB, 20);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [FRA:232] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("FRA", info.getSetCode());
            Assert.assertEquals("232", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
