package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class RhovanionRampagerTest extends CardTestPlayerBase {
    private static final String CARD = "Rhovanion Rampager";
    private static final String GIANT = "Hill Giant"; // 3/3
    private static final String BEARS = "Grizzly Bears"; // 2/2
    private static final String BOLT = "Lightning Bolt";
    private static final String ARMY = "Goblin Army Token";

    @Test public void sacrificeAddsCountersEqualToPower() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, GIANT);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, GIANT, 1);
        assertPowerToughness(playerA, CARD, 6, 5);
        assertLife(playerB, 14);
    }

    @Test public void decliningLeavesEverythingAlone() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        attack(1, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, GIANT, 1);
        assertPowerToughness(playerA, CARD, 3, 2);
        assertLife(playerB, 17);
    }

    @Test public void aloneItIsNotAsked() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPowerToughness(playerA, CARD, 3, 2);
        assertLife(playerB, 17);
    }

    @Test public void diesAmassesItsBasePower() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, BOLT);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertPermanentCount(playerA, ARMY, 1);
        assertPowerToughness(playerA, ARMY, 3, 3);
    }

    @Test public void diesAmassesItsBoostedPower() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
        addCard(Zone.HAND, playerB, BOLT, 2);
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, GIANT);
        castSpell(1, PhaseStep.DECLARE_BLOCKERS, playerB, BOLT, CARD);
        castSpell(1, PhaseStep.DECLARE_BLOCKERS, playerB, BOLT, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertPowerToughness(playerA, ARMY, 6, 6);
        assertLife(playerB, 20);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:82] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("82", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
