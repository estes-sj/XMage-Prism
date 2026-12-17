package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class NyotaUhuraCommunicationsTest extends CardTestPlayerBase {
    private static final String CARD = "Nyota Uhura, Communications";

    private void uhura(String number) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, number);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerB);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
    }

    @Test public void drawsWhenTheNumberMatches() {
        uhura("X=1");
        execute();
        assertHandCount(playerA, "Forest", 1);
    }

    @Test public void showsTheChosenNumber() {
        uhura("X=3");
        execute();
        Assert.assertTrue(getPermanent(CARD, playerA).getRules(currentGame).stream().anyMatch(r -> r.contains("Chosen number: 3")));
    }

    @Test public void noDrawWhenItDoesNot() {
        uhura("X=3");
        execute();
        assertHandCount(playerA, "Forest", 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:75] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("75", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
