package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.game.permanent.Permanent;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MagicalHackTest extends CardTestPlayerBase {
    private static final String CARD = "Magical Hack";
    private static final String WRAITH = "Bog Wraith"; // 3/3 swampwalk
    private static final String BEARS = "Grizzly Bears";

    @Test
    public void swampwalkBecomesIslandwalk() {
        addCard(Zone.BATTLEFIELD, playerA, WRAITH);
        addCard(Zone.BATTLEFIELD, playerB, "Swamp");
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, WRAITH);
        setChoice(playerA, "Swamp");
        setChoice(playerA, "Island");
        attack(3, playerA, WRAITH);
        block(3, playerB, BEARS, WRAITH);

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 20);
        assertGraveyardCount(playerB, BEARS, 1);
        Permanent wraith = getPermanent(WRAITH, playerA);
        Assert.assertTrue(wraith.getRules(currentGame).toString(), wraith.getRules(currentGame).toString().toLowerCase().contains("islandwalk"));
    }

    @Test
    public void aForestBecomesAnIslandAndMakesBlue() {
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Opt"); // {U} instant
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Forest");
        setChoice(playerA, "Forest");
        setChoice(playerA, "Island");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Opt");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, "Opt", 1);
        Permanent forest = getPermanent("Forest", playerA);
        Assert.assertTrue(forest.hasSubtype(SubType.ISLAND, currentGame));
        Assert.assertFalse(forest.hasSubtype(SubType.FOREST, currentGame));
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEA:63] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEA", info.getSetCode());
            Assert.assertEquals("63", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
