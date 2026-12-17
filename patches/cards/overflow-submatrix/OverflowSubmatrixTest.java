package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class OverflowSubmatrixTest extends CardTestPlayerBase {
    private static final String CARD = "Overflow Submatrix";

    @Test public void castFromGraveyardGetsFinalityCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.GRAVEYARD, playerA, "Myr Retriever");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Myr Retriever");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Myr Retriever", 1);
        assertCounterCount(playerA, "Myr Retriever", CounterType.FINALITY, 1);
    }

    @Test public void finalityExilesItWhenItDies() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.GRAVEYARD, playerA, "Myr Retriever");
        addCard(Zone.HAND, playerA, "Disfigure"); // all Swamps, so paying Myr Retriever can't use up its mana
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Myr Retriever");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Disfigure", "Myr Retriever");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Myr Retriever", 0);
        assertGraveyardCount(playerA, "Myr Retriever", 0);
        assertExileCount(playerA, "Myr Retriever", 1);
    }

    @Test public void castFromHandGetsNoCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.HAND, playerA, "Myr Retriever");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Myr Retriever");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Myr Retriever", 1);
        assertCounterCount(playerA, "Myr Retriever", CounterType.FINALITY, 0);
    }

    @Test public void onlyOncePerTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 6);
        addCard(Zone.GRAVEYARD, playerA, "Myr Retriever");
        addCard(Zone.GRAVEYARD, playerA, "Juggernaut");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Myr Retriever");
        checkPlayableAbility("second one", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Juggernaut", false);
        checkPlayableAbility("next turn", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Juggernaut", true);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void onlyArtifactCreatureSpells() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 6);
        addCard(Zone.GRAVEYARD, playerA, "Grizzly Bears");
        addCard(Zone.GRAVEYARD, playerA, "Sol Ring");
        checkPlayableAbility("creature", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Grizzly Bears", false);
        checkPlayableAbility("artifact", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Sol Ring", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void notFromOpponentsGraveyard() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 6);
        addCard(Zone.GRAVEYARD, playerB, "Myr Retriever");
        checkPlayableAbility("their graveyard", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Myr Retriever", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void notOnOpponentsTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 6);
        addCard(Zone.GRAVEYARD, playerA, "Myr Retriever");
        checkPlayableAbility("opponent turn", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Myr Retriever", false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:122] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("122", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
