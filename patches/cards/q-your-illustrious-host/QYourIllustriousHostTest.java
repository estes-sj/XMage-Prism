package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class QYourIllustriousHostTest extends CardTestPlayerBase {
    private static final String CARD = "Q, Your Illustrious Host";

    @Test public void tapThreeFaeriesToCastTheTopNonlandFree() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Faerie Miscreant", 3);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 5);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Tap three untapped Faeries");
        setChoice(playerA, "Faerie Miscreant^Faerie Miscreant^Faerie Miscreant");
        setChoice(playerA, true);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertTapped("Faerie Miscreant", true);
    }

    @Test public void needsThreeFaeries() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Faerie Miscreant", 2);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Tap three untapped Faeries");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        try {
            execute();
            Assert.fail("two Faeries are not enough");
        } catch (Throwable e) {
            Assert.assertTrue(e.getMessage(), e.getMessage().contains("Can't find ability to activate command"));
        }
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:187] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("187", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
