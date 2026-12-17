package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TellMeWhatYouSeeTest extends CardTestPlayerBase {
    private static final String CARD = "Tell Me What You See";

    private void castAbrade(int turn, TestPlayer player, String target) {
        castSpell(turn, PhaseStep.PRECOMBAT_MAIN, player, "Abrade", target);
        setModeChoice(player, "1");
    }

    @Test public void opponentLetsYouDraw() {
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.HAND, playerA, CARD);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, playerB);
        setChoice(playerB, true); // have them draw
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 1);
        assertLife(playerB, 20);
    }

    @Test public void opponentRefusesAndLosesFour() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.LIBRARY, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, playerB);
        setChoice(playerB, false);
        addTarget(playerA, "Forest"); // surveil to graveyard
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 0);
        assertLife(playerB, 16);
        assertGraveyardCount(playerA, "Forest", 1);
    }

    @Test public void dilemmaMayReturnIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setChoice(playerA, true);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, CARD, 1);
    }

    @Test public void dilemmaReturnIsOptional() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setChoice(playerA, false);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:132] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("132", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
