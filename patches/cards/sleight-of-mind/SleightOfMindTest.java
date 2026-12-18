package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.game.permanent.Permanent;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SleightOfMindTest extends CardTestPlayerBase {
    private static final String CARD = "Sleight of Mind";
    private static final String CRUSADE = "Crusade"; // White creatures get +1/+1.
    private static final String WHITE_KNIGHT = "White Knight"; // 2/2 white
    private static final String BLACK_KNIGHT = "Black Knight"; // 2/2 black, protection from white
    private static final String BEARS = "Grizzly Bears";

    private void sleight(TestPlayer player, String target, String from, String to) {
        addCard(Zone.HAND, player, CARD);
        addCard(Zone.BATTLEFIELD, player, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, player, CARD, target);
        setChoice(player, from);
        setChoice(player, to);
    }

    @Test
    public void crusadeBoostsBlackCreaturesInstead() {
        addCard(Zone.BATTLEFIELD, playerA, CRUSADE);
        addCard(Zone.BATTLEFIELD, playerA, WHITE_KNIGHT);
        addCard(Zone.BATTLEFIELD, playerA, BLACK_KNIGHT);
        sleight(playerA, CRUSADE, "white", "black");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPowerToughness(playerA, WHITE_KNIGHT, 2, 2);
        assertPowerToughness(playerA, BLACK_KNIGHT, 3, 3);
        Permanent crusade = getPermanent(CRUSADE, playerA);
        Assert.assertTrue(crusade.getRules(currentGame).toString(), crusade.getRules(currentGame).toString().contains("Black creatures get +1/+1"));
        // the note the web client marks the card with
        Assert.assertTrue(crusade.getRules(currentGame).contains("Text changed: \"white\" is now \"black\"."));
        Assert.assertFalse(getPermanent(BLACK_KNIGHT, playerA).getRules(currentGame).toString().contains("Text changed"));
    }

    @Test
    public void onlyTheTargetedCopyChanges() {
        addCard(Zone.BATTLEFIELD, playerA, CRUSADE, 2);
        addCard(Zone.BATTLEFIELD, playerA, WHITE_KNIGHT);
        addCard(Zone.BATTLEFIELD, playerA, BLACK_KNIGHT);
        sleight(playerA, CRUSADE, "white", "black");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPowerToughness(playerA, WHITE_KNIGHT, 3, 3);
        assertPowerToughness(playerA, BLACK_KNIGHT, 3, 3);
    }

    @Test
    public void protectionChangesColor() {
        addCard(Zone.BATTLEFIELD, playerA, BLACK_KNIGHT);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.HAND, playerA, "Pyroclasm"); // 2 damage to each creature
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        sleight(playerA, BLACK_KNIGHT, "white", "red");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Pyroclasm");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerA, BLACK_KNIGHT, 1);
        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void aSpellOnTheStackLosesItsTarget() {
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.HAND, playerA, "Terror"); // destroy target nonartifact, nonblack creature
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Terror", BEARS);
        addCard(Zone.HAND, playerB, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, CARD, "Terror", "Terror");
        setChoice(playerB, "black");
        setChoice(playerB, "green");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerB, BEARS, 1);
        assertGraveyardCount(playerA, "Terror", 1);
    }

    @Test
    public void theChangeEndsWhenThePermanentLeaves() {
        addCard(Zone.BATTLEFIELD, playerA, CRUSADE);
        addCard(Zone.BATTLEFIELD, playerA, BLACK_KNIGHT);
        addCard(Zone.HAND, playerA, "Boomerang"); // return target permanent to its owner's hand
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        sleight(playerA, CRUSADE, "white", "black");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Boomerang", CRUSADE);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, CRUSADE);

        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerA, CRUSADE, 1);
        assertPowerToughness(playerA, BLACK_KNIGHT, 2, 2);
    }

    @Test
    public void aTriggerWatchesTheNewColor() {
        addCard(Zone.BATTLEFIELD, playerA, "Angel's Feather"); // whenever a player casts a white spell, you may gain 1 life
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        sleight(playerA, "Angel's Feather", "white", "red");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, true); // gain 1 life

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerA, 21);
        assertLife(playerB, 17);
    }

    @Test
    public void aPermanentSpellKeepsTheChangeOnTheBattlefield() {
        addCard(Zone.BATTLEFIELD, playerA, WHITE_KNIGHT);
        addCard(Zone.BATTLEFIELD, playerA, BLACK_KNIGHT);
        addCard(Zone.HAND, playerA, CRUSADE);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CRUSADE);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, CRUSADE, CRUSADE);
        setChoice(playerA, "white");
        setChoice(playerA, "black");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertPermanentCount(playerA, CRUSADE, 1);
        assertPowerToughness(playerA, WHITE_KNIGHT, 2, 2);
        assertPowerToughness(playerA, BLACK_KNIGHT, 3, 3);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEA:78] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEA", info.getSetCode());
            Assert.assertEquals("78", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
