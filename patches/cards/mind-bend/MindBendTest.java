package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MindBendTest extends CardTestPlayerBase {
    private static final String CARD = "Mind Bend";

    @Test
    public void swampwalkBecomesIslandwalk() {
        addCard(Zone.BATTLEFIELD, playerA, "Bog Wraith"); // 3/3 swampwalk
        addCard(Zone.BATTLEFIELD, playerB, "Swamp");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Bog Wraith");
        setChoice(playerA, false); // basic land type
        setChoice(playerA, "Swamp");
        setChoice(playerA, "Island");
        attack(3, playerA, "Bog Wraith");
        block(3, playerB, "Grizzly Bears", "Bog Wraith");

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 20);
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
    }

    @Test
    public void aColorWordChanges() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade"); // White creatures get +1/+1.
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Crusade");
        setChoice(playerA, true); // color word
        setChoice(playerA, "white");
        setChoice(playerA, "black");

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertPowerToughness(playerA, "White Knight", 2, 2);
        assertPowerToughness(playerA, "Black Knight", 3, 3);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MIR:77] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MIR", info.getSetCode());
            Assert.assertEquals("77", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
