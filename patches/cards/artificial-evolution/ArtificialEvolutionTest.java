package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.game.permanent.Permanent;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ArtificialEvolutionTest extends CardTestPlayerBase {
    private static final String CARD = "Artificial Evolution";

    @Test
    public void goblinKingLeadsElves() {
        addCard(Zone.BATTLEFIELD, playerA, "Goblin King"); // other Goblins get +1/+1 and mountainwalk
        addCard(Zone.BATTLEFIELD, playerA, "Llanowar Elves"); // 1/1 Elf
        addCard(Zone.BATTLEFIELD, playerA, "Goblin Piker"); // 2/1 Goblin
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Goblin King");
        setChoice(playerA, "Goblin");
        setChoice(playerA, "Elf");

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertPowerToughness(playerA, "Llanowar Elves", 2, 2);
        assertPowerToughness(playerA, "Goblin Piker", 2, 1);
        Permanent king = getPermanent("Goblin King", playerA);
        Assert.assertTrue(king.hasSubtype(SubType.ELF, currentGame));
        Assert.assertFalse(king.hasSubtype(SubType.GOBLIN, currentGame));
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ONS:67] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ONS", info.getSetCode());
            Assert.assertEquals("67", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
