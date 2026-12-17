package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SpockVoiceOfReasonTest extends CardTestPlayerBase {
    private static final String CARD = "Spock, Voice of Reason";

    @Test public void drawsForEachNontokenPermanentThatEnteredThisTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Memnite");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Memnite");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "{2}, {T}: Draw a card");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, 2);
    }

    @Test public void aPermanentThatLeftIsNotCounted() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Memnite");
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Memnite");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", "Memnite");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "{2}, {T}: Draw a card");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, "Memnite", 1);
        assertHandCount(playerA, 1);
    }

    @Test public void aTokenIsNotCounted() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.HAND, playerA, "Raise the Alarm");
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Raise the Alarm");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "{2}, {T}: Draw a card");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Soldier Token", 2);
        assertHandCount(playerA, 0);
    }

    @Test public void nothingEnteredNothingDrawn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}: Draw a card");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:181] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("181", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
