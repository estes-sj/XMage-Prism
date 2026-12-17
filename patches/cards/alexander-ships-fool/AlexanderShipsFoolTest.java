package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class AlexanderShipsFoolTest extends CardTestPlayerBase {
    private static final String CARD = "Alexander, Ship's Fool";

    @Test public void damagesTheOpponentByTheGreatestRevealedManaValue() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears", 3);
        addCard(Zone.LIBRARY, playerB, "Hill Giant", 3);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each player reveals");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 16);
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertHandCount(playerB, "Hill Giant", 1);
    }

    @Test public void landsOnlyMeansNoDamage() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Forest", 3);
        addCard(Zone.LIBRARY, playerB, "Forest", 3);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each player reveals");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertAbility(playerA, CARD, VigilanceAbility.getInstance(), true);
        assertAbility(playerA, CARD, HasteAbility.getInstance(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:81] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("81", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
