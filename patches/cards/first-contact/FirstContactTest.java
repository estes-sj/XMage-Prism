package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class FirstContactTest extends CardTestPlayerBase {
    private static final String CARD = "First Contact";

    private void library() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerA, "Swamp", 3);
    }

    @Test public void firstSpellTakesAPermanentAndGainsLife() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        library();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertGraveyardCount(playerA, CARD, 1);
        assertLife(playerA, 22);
    }

    @Test public void laterSpellDoesNotGainLife() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Llanowar Elves");
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        library();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Llanowar Elves");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertLife(playerA, 20);
    }

    @Test public void takingTheCardIsOptional() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        library();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 0);
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertLife(playerA, 22);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:199] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("199", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
