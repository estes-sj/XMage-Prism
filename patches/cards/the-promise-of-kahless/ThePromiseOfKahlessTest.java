package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ThePromiseOfKahlessTest extends CardTestPlayerBase {
    private static final String CARD = "The Promise of Kahless";

    private void board() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 5);
        addCard(Zone.GRAVEYARD, playerA, "Zurgo Bellstriker");
        addCard(Zone.GRAVEYARD, playerA, "Mardu Roughrider");
        addCard(Zone.GRAVEYARD, playerA, "Grizzly Bears");
    }

    @Test public void sacrificeBringsBackTheOthers() {
        board();
        addCard(Zone.BATTLEFIELD, playerA, "Mardu Hordechief");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Mardu Hordechief");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Zurgo Bellstriker", 1);
        assertPermanentCount(playerA, "Mardu Roughrider", 1);
        assertGraveyardCount(playerA, "Mardu Hordechief", 1);
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void declineLeavesTheGraveyard() {
        board();
        addCard(Zone.BATTLEFIELD, playerA, "Mardu Hordechief");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Mardu Hordechief", 1);
        assertGraveyardCount(playerA, "Zurgo Bellstriker", 1);
        assertGraveyardCount(playerA, "Mardu Roughrider", 1);
    }

    @Test public void nothingToSacrificeDoesNothing() {
        board();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Zurgo Bellstriker", 1);
        assertGraveyardCount(playerA, "Mardu Roughrider", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:61] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("61", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
