package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheCaretakerTest extends CardTestPlayerBase {
    private static final String CARD = "The Caretaker";

    private void castAbrade(int turn, TestPlayer player, String target) {
        castSpell(turn, PhaseStep.PRECOMBAT_MAIN, player, "Abrade", target);
        setModeChoice(player, "1");
    }

    @Test public void afterADilemmaCastsTheirNonlandCard() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerB, "Hill Giant");
        addCard(Zone.LIBRARY, playerB, "Forest"); // on top
        castAbrade(1, playerA, "Grizzly Bears");
        addTarget(playerA, playerB); // end step trigger
        setChoice(playerA, true); // cast Hill Giant free
        setStrictChooseMode(true);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, "Hill Giant", 1);
        assertExileCount(playerB, "Forest", 1);
    }

    @Test public void noDilemmaNoTrigger() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.LIBRARY, playerB, "Hill Giant");
        setStrictChooseMode(true);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertExileCount(playerB, 0);
    }

    @Test public void triggersInTheOpponentsEndStepToo() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerB, "Hill Giant");
        addCard(Zone.LIBRARY, playerB, "Forest"); // drawn on turn 2
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, "Abrade", "Grizzly Bears");
        setModeChoice(playerA, "1");
        addTarget(playerA, playerB);
        setChoice(playerA, false); // decline the cast
        setStrictChooseMode(true);
        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertExileCount(playerB, "Hill Giant", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:47] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("47", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
