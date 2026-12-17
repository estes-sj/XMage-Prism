package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SevenOfNineTest extends CardTestPlayerBase {
    private static final String CARD = "Seven of Nine";

    private void castAbrade(int turn, TestPlayer player, String target) {
        castSpell(turn, PhaseStep.PRECOMBAT_MAIN, player, "Abrade", target);
        setModeChoice(player, "1");
    }

    @Test public void dilemmaDrawsACard() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 1);
    }

    @Test public void triggerResolvesEvenIfTheSpellIsCountered() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Island", 2);
        addCard(Zone.HAND, playerB, "Counterspell");
        castAbrade(1, playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, "Counterspell", "Abrade", "Abrade", StackClause.WHILE_ON_STACK);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Abrade", 1);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertHandCount(playerA, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:252] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("252", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
