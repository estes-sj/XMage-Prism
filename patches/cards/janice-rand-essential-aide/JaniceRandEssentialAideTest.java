package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestCommanderDuelBase;

public class JaniceRandEssentialAideTest extends CardTestCommanderDuelBase {
    private static final String CARD = "Janice Rand, Essential Aide";

    @Test public void commanderEntersWithCounterAndALand() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.COMMAND, playerA, "Silvercoat Lion");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Silvercoat Lion");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Silvercoat Lion", CounterType.P1P1, 1);
        assertPermanentCount(playerA, "Forest", 1);
        assertTapped("Forest", true);
    }

    @Test public void revealedNonlandsGoToTheBottom() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.COMMAND, playerA, "Silvercoat Lion");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Silvercoat Lion");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLibraryCount(playerA, "Grizzly Bears", 2);
    }

    @Test public void aCommanderAttackingGetsAnotherCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.COMMAND, playerA, "Silvercoat Lion");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Silvercoat Lion");
        attack(3, playerA, "Silvercoat Lion");
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertCounterCount(playerA, "Silvercoat Lion", CounterType.P1P1, 2);
        assertPermanentCount(playerA, "Forest", 2);
    }

    @Test public void otherCreaturesDoNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Grizzly Bears", CounterType.P1P1, 0);
        assertLibraryCount(playerA, 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:79] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("79", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
