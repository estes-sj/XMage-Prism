package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MaroonedTest extends CardTestPlayerBase {
    private static final String CARD = "Marooned";

    @Test public void paidTapsAndKeepsItTapped() {
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Grizzly Bears");
        setChoice(playerA, true); // pay {3}
        setStrictChooseMode(true);
        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertTapped("Grizzly Bears", true);
    }

    @Test public void unpaidLeavesItUntapped() {
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Grizzly Bears");
        setChoice(playerA, false);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertTapped("Grizzly Bears", false);
    }

    @Test public void enchantedCreatureCannotPayBeamMeUp() {
        // Energize has beam me up {3}{U}; Grizzly Bears is the only creature to return, and Marooned enchants it
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.GRAVEYARD, playerA, "Energize");
        checkPlayableAbility("before", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Beam me up", true);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Grizzly Bears");
        setChoice(playerA, false);
        checkPlayableAbility("after", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Beam me up", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:72] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("72", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
