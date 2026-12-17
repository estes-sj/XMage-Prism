package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class PowerPackTest extends CardTestPlayerBase {
    private static final String CARD = "Power Pack";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        attack(1, playerA, CARD);
        setStrictChooseMode(true);
    }

    @Test public void exilesThenCastsFreeAtNextUpkeepAndExilesAfterwards() {
        setup();
        setChoice(playerA, true); // cast Lightning Bolt?
        addTarget(playerA, playerB);
        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        // 4 combat damage + 3 from the free Lightning Bolt
        assertLife(playerB, 20 - 4 - 3);
        assertExileCount(playerA, "Lightning Bolt", 1);
        assertGraveyardCount(playerA, "Lightning Bolt", 0);
    }

    @Test public void declinedCastLeavesTheCardInExile() {
        setup();
        setChoice(playerA, false);
        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerB, 16);
        assertExileCount(playerA, "Lightning Bolt", 1);
    }

    @Test public void onlyInstantsAndSorceriesAreChosen() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, "Grizzly Bears");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertExileCount(playerA, 0);
    }

    @Test public void cardIsChosenAtRandomWithoutAsking() {
        setup();
        addCard(Zone.GRAVEYARD, playerA, "Shock");
        // strict mode with no pick: the exiled card is chosen at random, not by the player
        setChoice(playerA, false); // don't cast it
        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertExileCount(playerA, 1);
        assertGraveyardCount(playerA, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:90] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("90", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
