package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class PuppetMasterStringPullerTest extends CardTestPlayerBase {
    private static final String CARD = "Puppet Master, String Puller";
    private static final String BEARS = "Grizzly Bears";

    @Test public void goadsTargetAndItCantBlock() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        attack(1, playerA, CARD);
        block(1, playerB, BEARS, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        Assert.assertTrue(getPermanent(BEARS).getGoadingPlayers().contains(playerA.getId()));
        assertLife(playerB, 20 - 2); // the Bears could not block
        assertTreasures(0);
    }

    @Test public void canOnlyTargetAnOpponentsCreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Silvercoat Lion");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 2);
    }

    @Test public void noTriggerWithoutAttacking() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        Assert.assertTrue(getPermanent(BEARS).getGoadingPlayers().isEmpty());
    }

    @Test public void oneTreasureWhenGoadedCreaturesHitAnOpponent() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        // Goad all creatures you don't control.
        addCard(Zone.HAND, playerB, "Disrupt Decorum");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 4); // Disrupt Decorum costs {2}{R}{R}
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Disrupt Decorum");
        setStopAt(3, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 20 - 2 - 2);
        assertTreasures(1); // both creatures hit in the same combat damage step
    }

    @Test public void noTreasureForCreaturesThatAreNotGoaded() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        attack(1, playerA, CARD);
        attack(1, playerA, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 20 - 4);
        assertTreasures(0);
    }

    private void assertTreasures(int count) {
        assertPermanentCount(playerA, "Treasure Token", count);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:59] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("59", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
