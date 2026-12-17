package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class PickUpThePaceTest extends CardTestPlayerBase {
    private static final String CARD = "Pick Up the Pace";

    private void setup() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Raging Goblin"); // 1/1 haste
        addCard(Zone.LIBRARY, playerA, "Plains");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Raging Goblin");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(1, playerA, "Raging Goblin");
        setStrictChooseMode(true);
    }

    @Test public void newAttackerExilesTopCardAndItCanBePlayedThisTurn() {
        setup();
        playLand(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Plains");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Plains", 1);
        assertExileCount(playerA, 0);
    }

    @Test public void cardCannotBePlayedOnATurnWithoutAttacking() {
        setup();
        checkPlayableAbility("no attack on turn 3", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Play Plains", false);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerA, "Plains", 1);
    }

    @Test public void creatureThatDidNotEnterThisTurnDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Raging Goblin");
        addCard(Zone.LIBRARY, playerA, "Plains");
        attack(3, playerA, "Raging Goblin"); // on turn 1 the test setup counts as entering
        setStopAt(3, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerA, 0);
    }

    @Test public void permissionEndsWhenTheEnchantmentLeaves() {
        setup();
        addCard(Zone.HAND, playerB, "Naturalize");
        addCard(Zone.BATTLEFIELD, playerB, "Forest", 2);
        castSpell(1, PhaseStep.END_COMBAT, playerB, "Naturalize", CARD);
        checkPlayableAbility("enchantment gone", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Play Plains", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertExileCount(playerA, "Plains", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:702] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("702", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
