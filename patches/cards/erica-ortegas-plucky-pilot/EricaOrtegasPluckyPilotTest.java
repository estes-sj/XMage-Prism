package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class EricaOrtegasPluckyPilotTest extends CardTestPlayerBase {
    private static final String CARD = "Erica Ortegas, Plucky Pilot";

    @Test public void tappingPutsALandInThenReturnsOneAtEndOfTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Forest");
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Forest");
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertPermanentCount(playerA, "Forest", 1);
        assertHandCount(playerA, 0);
    }

    @Test public void theLandGoesBackToHandAtTheEndStep() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Forest");
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Forest");
        addTarget(playerA, "Forest");
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertHandCount(playerA, "Forest", 1);
        assertPermanentCount(playerA, "Mountain", 1);
    }

    @Test public void mayDeclineAndHasHaste() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Forest");
        attack(1, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, "Forest", 1);
        assertAbility(playerA, CARD, HasteAbility.getInstance(), true);
        assertLife(playerB, 17);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:149] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("149", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
