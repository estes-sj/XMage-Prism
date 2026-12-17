package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TashaYarOutOfTimeTest extends CardTestPlayerBase {
    private static final String CARD = "Tasha Yar, Out of Time";

    @Test public void diesAndYouMayPlayTheExiledCard() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Mountain", 10);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", CARD);
        playLand(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Mountain");
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertPermanentCount(playerA, "Mountain", 1);
    }

    @Test public void returnsFromTheGraveyardForOneTurn() {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}{R}, Exile");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkPermanentCount("token is out", 1, PhaseStep.BEGIN_COMBAT, playerA, CARD, 1);
        checkAbility("token has haste", 1, PhaseStep.BEGIN_COMBAT, playerA, CARD, HasteAbility.class, true);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, CARD, 0);
        assertExileCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:176] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("176", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
