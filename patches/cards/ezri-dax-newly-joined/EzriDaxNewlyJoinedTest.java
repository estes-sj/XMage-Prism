package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class EzriDaxNewlyJoinedTest extends CardTestPlayerBase {
    private static final String CARD = "Ezri Dax, Newly Joined";

    @Test public void copiesACreatureThatDiedThisTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", "Grizzly Bears");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Grizzly Bears");
        runCode("legendary", 1, PhaseStep.END_TURN, playerA, (info, player, game) ->
            Assert.assertTrue(game.getBattlefield().getAllActivePermanents().stream()
                    .filter(p -> p.getName().equals("Ezri Dax, Newly Joined")).allMatch(p -> p.isLegendary(game))));
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Ezri Dax, Newly Joined", 1);
        assertPowerToughness(playerA, "Ezri Dax, Newly Joined", 2, 2);
        assertSubtype("Ezri Dax, Newly Joined", mage.constants.SubType.TRILL);
        assertSubtype("Ezri Dax, Newly Joined", mage.constants.SubType.BEAR);
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
    }


    @Test public void aCreatureFromAnEarlierTurnIsNotAChoice() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", "Grizzly Bears");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Ezri Dax, Newly Joined", 1);
        assertSubtype("Ezri Dax, Newly Joined", mage.constants.SubType.TRILL);
    }


    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:16] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("16", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
