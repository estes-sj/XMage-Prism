package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class CmdrTroiOutgoingEmpathTest extends CardTestPlayerBase {
    private static final String CARD = "Cmdr. Troi, Outgoing Empath";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerB, "Forest", 5);
        addCard(Zone.HAND, playerB, "Divination");
    }

    @Test public void theCastSpellIsCopied() {
        setup();
        activateAbility(2, PhaseStep.UPKEEP, playerA, "{T}:", playerB);
        setChoice(playerB, true);
        setChoice(playerB, "Divination");
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertHandCount(playerA, "Forest", 2);
        assertGraveyardCount(playerB, "Divination", 1);
    }

    @Test public void decliningLetsYouDrawInstead() {
        setup();
        activateAbility(2, PhaseStep.UPKEEP, playerA, "{T}:", playerB);
        setChoice(playerB, false);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertHandCount(playerA, "Forest", 1);
        assertHandCount(playerB, "Divination", 1);
    }

    @Test public void onlyOnTheirTurn() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}:", playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        try {
            execute();
            Assert.fail("the ability needs an opponent whose turn it is");
        } catch (Throwable e) {
            Assert.assertTrue(e.getMessage(), e.getMessage().contains("Can't find ability"));
        }
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:89] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("89", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
