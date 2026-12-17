package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class StrategicInterventionTest extends CardTestPlayerBase {
    private static final String CARD = "Strategic Intervention";
    private static final String BEARS = "Grizzly Bears";
    private static final String LION = "Silvercoat Lion";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        setStrictChooseMode(true);
    }

    @Test public void aloneAttackerGrowsAndTargetIsTapped() {
        setup();
        addCard(Zone.BATTLEFIELD, playerB, LION);
        attack(1, playerA, BEARS);
        addTarget(playerA, LION);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertTapped(LION, true);
        assertPowerToughness(playerA, BEARS, 3, 3);
        assertLife(playerB, 20 - 3);
    }

    @Test public void tappedTargetCannotBlock() {
        setup();
        addCard(Zone.BATTLEFIELD, playerB, LION);
        attack(1, playerA, BEARS);
        addTarget(playerA, LION);
        block(1, playerB, LION, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 20 - 3);
        assertGraveyardCount(playerB, LION, 0);
    }

    @Test public void targetIsOptional() {
        setup();
        addCard(Zone.BATTLEFIELD, playerB, LION);
        attack(1, playerA, BEARS);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertTapped(LION, false);
        assertPowerToughness(playerA, BEARS, 3, 3);
    }

    @Test public void worksWithNoCreatureToTap() {
        setup();
        attack(1, playerA, BEARS);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPowerToughness(playerA, BEARS, 3, 3);
        assertLife(playerB, 20 - 3);
    }

    @Test public void yourOwnCreatureCannotBeTheTarget() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, LION);
        addCard(Zone.BATTLEFIELD, playerB, "Elite Vanguard");
        attack(1, playerA, BEARS);
        addTarget(playerA, "Elite Vanguard"); // the only legal choice, own Lion is not offered
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertTapped(LION, false);
        assertTapped("Elite Vanguard", true);
    }

    @Test public void noTriggerWhenTwoCreaturesAttack() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, LION);
        addCard(Zone.BATTLEFIELD, playerB, "Elite Vanguard");
        attack(1, playerA, BEARS);
        attack(1, playerA, LION);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertTapped("Elite Vanguard", false);
        assertPowerToughness(playerA, BEARS, 2, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:609] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("609", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
