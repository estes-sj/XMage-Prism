package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LockjawSlobberingTeleporterTest extends CardTestPlayerBase {
    private static final String CARD = "Lockjaw, Slobbering Teleporter";
    private static final String BEARS = "Grizzly Bears";

    private void board() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerB, "Memnite");
        addCard(Zone.BATTLEFIELD, playerB, "Wall of Omens");
        attack(1, playerA, CARD);
        attack(1, playerA, BEARS);
        block(1, playerB, "Memnite", CARD);
        block(1, playerB, "Wall of Omens", BEARS);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
    }

    @Test public void counterThenBothCantBeBlocked() {
        board();
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        addTarget(playerA, BEARS);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertLife(playerB, 20 - 3 - 2 - 2);
        assertGraveyardCount(playerB, "Memnite", 0);
    }

    @Test public void upToOneOtherTargetMayBeSkipped() {
        board();
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        execute();
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertLife(playerB, 20 - 3 - 2); // Lockjaw unblocked, the Bears were blocked
    }

    @Test public void noNoncreatureSpellNoTrigger() {
        board();
        execute();
        assertGraveyardCount(playerA, CARD, 1); // no counter, so the 1/1 trades with Memnite
        assertLife(playerB, 20);
        assertGraveyardCount(playerB, "Memnite", 1);
    }

    @Test public void creatureSpellDoesNotCount() {
        board();
        addCard(Zone.HAND, playerA, "Memnite");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Memnite");
        execute();
        assertGraveyardCount(playerA, CARD, 1); // no counter, so the 1/1 trades with Memnite
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:36] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("36", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
