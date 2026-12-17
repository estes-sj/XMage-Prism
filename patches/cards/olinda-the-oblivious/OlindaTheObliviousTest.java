package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class OlindaTheObliviousTest extends CardTestPlayerBase {
    private static final String CARD = "Olinda the Oblivious";

    @Test
    public void enterPutsAnOdorCounterAndTheCreatureLosesLifeEachUpkeep() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertCounterCount(playerB, "Grizzly Bears", "odor", 1);
        assertLife(playerB, 18); // the upkeep trigger of the Bears' controller
        assertLife(playerA, 20);
    }

    @Test
    public void attackAddsAnotherAndTheTriggersDoNotStack() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        // turn 1: attack, first creature smells
        attack(1, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        // turn 3: attack again, the second creature smells (the first has an odor counter already)
        attack(3, playerA, CARD);
        addTarget(playerA, "Silvercoat Lion");
        checkLife("after turn 1 attack", 1, PhaseStep.END_TURN, playerB, 17);
        checkLife("after first upkeep", 2, PhaseStep.PRECOMBAT_MAIN, playerB, 15);
        checkLife("after turn 3 attack", 3, PhaseStep.END_TURN, playerB, 12);
        setStopAt(4, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertCounterCount(playerB, "Grizzly Bears", "odor", 1);
        assertCounterCount(playerB, "Silvercoat Lion", "odor", 1);
        assertCounterCount(playerA, "Hill Giant", "odor", 0);
        // turn 1 attack 3 damage, turn 3 attack 3 damage; upkeep 2: -2, upkeep 4: -2 for each of two creatures
        assertLife(playerB, 20 - 3 - 3 - 2 - 4);
    }

    @Test
    public void staysSmellyAfterOlindaLeaves() {
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        attack(1, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", CARD);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertCounterCount(playerB, "Grizzly Bears", "odor", 1);
        assertLife(playerB, 20 - 3 - 2);
    }

    @Test
    public void noOpponentCreatureNothingHappens() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertLife(playerB, 20);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:17] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("17", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
