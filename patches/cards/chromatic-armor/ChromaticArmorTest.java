package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ChromaticArmorTest extends CardTestPlayerBase {
    private static final String CARD = "Chromatic Armor";
    private static final String BEARS = "Grizzly Bears";
    private static final String BOLT = "Lightning Bolt";
    private static final String ACTIVATE = "{X}: Put a sleight counter";

    private void castOnBears(String color, int extraLands) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1 + extraLands);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, BEARS);
        setChoice(playerA, color);
    }

    @Test
    public void preventsDamageFromTheChosenColor() {
        castOnBears("Red", 0);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, BEARS, 1);
        assertDamageReceived(playerA, BEARS, 0);
        assertCounterCount(playerA, CARD, "sleight", 1);
    }

    @Test
    public void otherColorsStillDamage() {
        castOnBears("White", 0);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void onlyTheEnchantedCreatureIsProtected() {
        castOnBears("Red", 0);
        addCard(Zone.BATTLEFIELD, playerA, "Runeclaw Bear");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, "Runeclaw Bear");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, "Runeclaw Bear", 1);
        assertPermanentCount(playerA, BEARS, 1);
    }

    @Test
    public void activatingCostsTheCountersAndChoosesAgain() {
        castOnBears("Red", 3);
        // X is the number of counters: {1} with one counter, then {2} with two
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, ACTIVATE);
        setChoice(playerA, "Blue");
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, ACTIVATE);
        setChoice(playerA, "White");

        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertCounterCount(playerA, CARD, "sleight", 3);
    }

    @Test
    public void onlyTheLastChosenColorIsPrevented() {
        castOnBears("Red", 1);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, ACTIVATE);
        setChoice(playerA, "Blue");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, BEARS, 1); // red is no longer the last chosen color
    }

    @Test
    public void theNewColorIsPrevented() {
        castOnBears("White", 1);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, ACTIVATE);
        setChoice(playerA, "Red");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertCounterCount(playerA, CARD, "sleight", 2);
        assertPermanentCount(playerA, BEARS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:283] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("283", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
