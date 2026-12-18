package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class CrystalSprayTest extends CardTestPlayerBase {
    private static final String CARD = "Crystal Spray";

    @Test
    public void lastsUntilEndOfTurnAndDraws() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade"); // White creatures get +1/+1.
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Crusade");
        setChoice(playerA, true); // color word
        setChoice(playerA, "white");
        setChoice(playerA, "black");
        runCode("changed this turn", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, (info, player, game) -> {
            Assert.assertEquals(3, game.getBattlefield().getAllPermanents().stream()
                    .filter(p -> p.getName().equals("Black Knight")).findFirst().get().getPower().getValue());
            Assert.assertEquals(2, game.getBattlefield().getAllPermanents().stream()
                    .filter(p -> p.getName().equals("White Knight")).findFirst().get().getPower().getValue());
        });

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertPowerToughness(playerA, "White Knight", 3, 3);
        assertPowerToughness(playerA, "Black Knight", 2, 2);
        assertHandCount(playerA, 1);
        Assert.assertFalse("the text change note goes with the change", getPermanent("Crusade", playerA).getRules(currentGame).toString().contains("Text changed"));
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [INV:50] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("INV", info.getSetCode());
            Assert.assertEquals("50", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
