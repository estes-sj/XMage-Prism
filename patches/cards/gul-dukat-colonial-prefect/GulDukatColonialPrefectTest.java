package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GulDukatColonialPrefectTest extends CardTestPlayerBase {
    private static final String CARD = "Gul Dukat, Colonial Prefect";

    @Test public void drainsWhatEachOpponentLostThisTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 14);
        assertLife(playerA, 23);
    }

    @Test public void triggersOnEveryEndStep() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerB);
        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 14);
        assertLife(playerA, 23);
    }

    @Test public void nothingLostNothingHappens() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 20);
        assertLife(playerA, 20);
        assertAbility(playerA, CARD, new MenaceAbility(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:113] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("113", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
