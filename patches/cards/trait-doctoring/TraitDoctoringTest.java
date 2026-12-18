package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.game.permanent.Permanent;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TraitDoctoringTest extends CardTestPlayerBase {
    private static final String CARD = "Trait Doctoring";

    @Test
    public void aForestIsAnIslandUntilEndOfTurn() {
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Opt"); // {U} instant
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Forest");
        setChoice(playerA, false); // basic land type
        setChoice(playerA, "Forest");
        setChoice(playerA, "Island");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Opt");

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertGraveyardCount(playerA, "Opt", 1);
        Permanent forest = getPermanent("Forest", playerA);
        Assert.assertTrue(forest.hasSubtype(SubType.FOREST, currentGame));
        Assert.assertFalse(forest.hasSubtype(SubType.ISLAND, currentGame));
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [DGM:18] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("DGM", info.getSetCode());
            Assert.assertEquals("18", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
