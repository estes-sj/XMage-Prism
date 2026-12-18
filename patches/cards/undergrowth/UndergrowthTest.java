package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class UndergrowthTest extends CardTestPlayerBase {
    private static final String CARD = "Undergrowth";

    private void attackWithBoth(boolean pay) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Raging Goblin"); // red 1/1
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears"); // green 2/2
        attack(2, playerB, "Raging Goblin");
        attack(2, playerB, "Grizzly Bears");
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        setChoice(playerA, pay);
    }

    @Test
    public void unpaidPreventsAllCombatDamage() {
        attackWithBoth(false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 20);
    }

    @Test
    public void paidLetsRedCreaturesDealDamage() {
        attackWithBoth(true);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 19); // only the red Raging Goblin
        assertTappedCount("Mountain", true, 3);
    }

    @Test
    public void paidStillPreventsNonRedCreatures() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        attack(2, playerB, "Grizzly Bears");
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        setChoice(playerA, true);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 20);
    }

    @Test
    public void onlyCombatDamageIsPrevented() {
        attackWithBoth(false);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(2, PhaseStep.POSTCOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 17);
    }

    @Test
    public void redCreatureDamageToABlockerIsKept() {
        // Raging Goblin blocked by Grizzly Bears: the red Goblin's damage is not prevented
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Raging Goblin");
        attack(2, playerB, "Raging Goblin");
        block(2, playerA, "Grizzly Bears", "Raging Goblin");
        castSpell(2, PhaseStep.DECLARE_BLOCKERS, playerA, CARD);
        setChoice(playerA, true);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerB, "Raging Goblin", 1); // the Bears' damage is prevented
        assertDamageReceived(playerA, "Grizzly Bears", 1); // the red Goblin still deals its damage
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ALL:102a] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ALL", info.getSetCode());
            Assert.assertEquals("102a", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
