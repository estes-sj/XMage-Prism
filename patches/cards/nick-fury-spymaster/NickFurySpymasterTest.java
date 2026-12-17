package org.mage.test.cards.single.prism;

import mage.abilities.keyword.IndestructibleAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class NickFurySpymasterTest extends CardTestPlayerBase {
    private static final String CARD = "Nick Fury, Spymaster";
    private static final String BEARS = "Grizzly Bears";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.LIBRARY, playerA, "Plains", 3);
        setStrictChooseMode(true);
    }

    @Test public void drawsThenPutsCreatureInTappedAttackingAndIndestructible() {
        setup();
        addCard(Zone.HAND, playerA, BEARS);
        attack(1, playerA, CARD);
        setChoice(playerA, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, 1); // drew a Plains, Bears left the hand
        assertPermanentCount(playerA, BEARS, 1);
        assertTapped(BEARS, true);
        assertAbility(playerA, BEARS, IndestructibleAbility.getInstance(), true);
        assertLife(playerB, 20 - 4 - 2); // Nick Fury and the attacking Bears
    }

    @Test public void indestructibleEndsAtEndOfTurn() {
        setup();
        addCard(Zone.HAND, playerA, BEARS);
        attack(1, playerA, CARD);
        setChoice(playerA, BEARS);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertAbility(playerA, BEARS, IndestructibleAbility.getInstance(), false);
    }

    @Test public void mayDeclineTheCreature() {
        setup();
        addCard(Zone.HAND, playerA, BEARS);
        attack(1, playerA, CARD);
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, BEARS, 0);
        assertHandCount(playerA, BEARS, 1);
        assertHandCount(playerA, 2);
    }

    @Test public void cardWithManaValueFourOrMoreCannotBePut() {
        setup();
        addCard(Zone.HAND, playerA, "Serra Angel"); // mana value 5, and nothing else to choose
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Serra Angel", 0);
        assertHandCount(playerA, "Serra Angel", 1);
        assertLife(playerB, 20 - 4);
    }

    @Test public void doesNotTriggerWhenAttackingWithTwoCreatures() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.HAND, playerA, "Silvercoat Lion");
        attack(1, playerA, CARD);
        attack(1, playerA, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, "Silvercoat Lion", 1);
        assertHandCount(playerA, 1);
    }

    @Test public void triggersWhenAnotherCreatureAttacksAlone() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.HAND, playerA, "Silvercoat Lion");
        attack(1, playerA, BEARS);
        setChoice(playerA, "Silvercoat Lion");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Silvercoat Lion", 1);
        assertTapped("Silvercoat Lion", true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:603] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("603", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
