package org.mage.test.cards.single.prism;

import mage.abilities.keyword.HexproofAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;
import org.mage.test.player.TestPlayer;

public class OldFatSpiderCantSeeMeTest extends CardTestPlayerBase {
    private static final String CARD = "Old Fat Spider Can't See Me";
    private static final String BEARS = "Grizzly Bears";
    private static final String LION = "Silvercoat Lion";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, BEARS); // chapter I
        addTarget(playerA, LION); // chapter II
        setStrictChooseMode(true);
    }

    @Test public void hexproofLastsUntilTheSagaIsSacrificed() {
        setup();
        checkAbility("hexproof after I", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, BEARS, HexproofAbility.class, true);
        checkAbility("hexproof after III", 5, PhaseStep.POSTCOMBAT_MAIN, playerA, BEARS, HexproofAbility.class, true);
        setStopAt(8, PhaseStep.UPKEEP);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertAbility(playerA, BEARS, HexproofAbility.getInstance(), false);
    }

    @Test public void damageIsPreventedUntilTheSagaIsSacrificed() {
        setup();
        attack(4, playerB, LION);
        attack(6, playerB, LION);
        attack(8, playerB, LION);
        checkLife("prevented", 6, PhaseStep.END_COMBAT, playerA, 20);
        setStopAt(8, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerA, 18); // saga gone after chapter IV on turn 7
    }

    @Test public void drawsOnChaptersThreeAndFour() {
        setup();
        setStopAt(7, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 5); // draw steps of turns 3, 5, 7 plus chapters III and IV
    }

    @Test public void chapterTwoTargetIsOptional() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, BEARS);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        attack(4, playerB, LION);
        setStrictChooseMode(true);
        setStopAt(4, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerA, 18);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:50] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("50", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
