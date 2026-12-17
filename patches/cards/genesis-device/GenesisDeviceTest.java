package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GenesisDeviceTest extends CardTestPlayerBase {
    private static final String CARD = "Genesis Device";

    @Test public void fetchesABasicLand() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        addCard(Zone.LIBRARY, playerA, "Plains");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Plains");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Plains", 1);
        assertTapped("Plains", true);
    }

    @Test public void fetchesAPlanet() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        addCard(Zone.LIBRARY, playerA, "Uthros, Titanic Godcore");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Uthros, Titanic Godcore");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Uthros, Titanic Godcore", 1);
    }

    @Test public void tradesLandsForLands() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 5);
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.LIBRARY, playerA, "Mountain");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{3}{G}{G}, {T}, Sacrifice");
        setChoice(playerA, "Plains");
        addTarget(playerA, "Mountain");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, "Plains", 1);
        assertPermanentCount(playerA, "Mountain", 1);
        assertTapped("Mountain", true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:200] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("200", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
