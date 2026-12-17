package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WhirlwindKillerCycloneTest extends CardTestPlayerBase {
    private static final String CARD = "Whirlwind, Killer Cyclone";
    private static final String BEARS = "Grizzly Bears";

    @Test public void newlyCastWhirlwindMakesAnOpposingCreatureUnableToBlock() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(1, playerA, CARD);
        addTarget(playerA, BEARS);
        block(1, playerB, BEARS, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 2);
        assertGraveyardCount(playerB, BEARS, 0);
    }

    @Test public void olderWhirlwindTriggersForAnotherNewCreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Raging Goblin"); // 1/1 haste
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Raging Goblin");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(1, playerA, "Raging Goblin");
        addTarget(playerA, BEARS);
        block(1, playerB, BEARS, "Raging Goblin");
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 1);
        assertPermanentCount(playerA, "Raging Goblin", 1);
    }

    @Test public void noTriggerWhenOnlyOlderCreaturesAttack() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        attack(3, playerA, CARD); // on turn 1 the test setup counts as entering
        block(3, playerB, BEARS, CARD);
        setStopAt(3, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BEARS, 1); // blocked, so no trigger asked for a target
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:709] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("709", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
