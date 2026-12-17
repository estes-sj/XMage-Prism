package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ScottyMiracleWorkerTest extends CardTestPlayerBase {
    private static final String CARD = "Scotty, Miracle Worker";

    @Test public void castsAnInstantFromTheGraveyardByReturningAnotherCreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Beam me up", playerB);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 17);
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertExileCount(playerA, "Lightning Bolt", 1);
    }

    @Test public void scottyCannotBeReturnedForIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        checkPlayableAbility("only Scotty to return", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Beam me up", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void onlyDuringYourMainPhase() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        checkPlayableAbility("main phase", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Beam me up", true);
        checkPlayableAbility("combat", 1, PhaseStep.DECLARE_ATTACKERS, playerA, "Beam me up", false);
        checkPlayableAbility("opponent's main phase", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Beam me up", false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:79] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("79", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
