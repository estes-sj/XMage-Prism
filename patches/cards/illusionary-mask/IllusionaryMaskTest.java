package org.mage.test.cards.single.prism;

import mage.constants.EmptyNames;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class IllusionaryMaskTest extends CardTestPlayerBase {
    private static final String CARD = "Illusionary Mask";
    private static final String FACE_DOWN = EmptyNames.FACE_DOWN_CREATURE.getTestCommand();

    @Test
    public void castsACreatureFaceDownAsATwoTwo() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 6);
        addCard(Zone.HAND, playerA, "Craw Wurm"); // {4}{G}{G} 6/4

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}:");
        setChoice(playerA, "X=6");
        setChoice(playerA, "Craw Wurm");
        setChoice(playerA, true); // cast it face down

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerA, FACE_DOWN, 1);
        assertPowerToughness(playerA, FACE_DOWN, 2, 2);
        assertHandCount(playerA, 0);
    }

    @Test
    public void theManaSpentMustBeAbleToPayTheCost() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears"); // {1}{G}: red mana can't pay it

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}:");
        setChoice(playerA, "X=2");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertHandCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, FACE_DOWN, 0);
    }

    @Test
    public void turnsFaceUpWhenItWouldBeDealtDamage() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 6);
        addCard(Zone.HAND, playerA, "Craw Wurm");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, "Lightning Bolt");

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}:");
        setChoice(playerA, "X=6");
        setChoice(playerA, "Craw Wurm");
        setChoice(playerA, true);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerB, "Lightning Bolt", FACE_DOWN);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        // a face-down 2/2 would die to 3 damage, the Wurm turned face up first and survives
        assertPermanentCount(playerA, "Craw Wurm", 1);
        assertDamageReceived(playerA, "Craw Wurm", 3);
    }

    @Test
    public void turnsFaceUpWhenItAttacks() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 6);
        addCard(Zone.HAND, playerA, "Craw Wurm");

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}:");
        setChoice(playerA, "X=6");
        setChoice(playerA, "Craw Wurm");
        setChoice(playerA, true);
        attack(3, playerA, FACE_DOWN);

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerA, "Craw Wurm", 1);
        assertLife(playerB, 20 - 6);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEA:249] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEA", info.getSetCode());
            Assert.assertEquals("249", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
