package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheMeasureOfAManTest extends CardTestPlayerBase {
    private static final String CARD = "The Measure of a Man";

    @Test public void exilesThenReturnsTheCardAndGainsLife() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Island", 10);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        checkExileCount("bears exiled", 1, PhaseStep.BEGIN_COMBAT, playerB, "Grizzly Bears", 1);
        setStopAt(5, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertExileCount(playerB, "Grizzly Bears", 0);
        assertPermanentCount(playerA, "Clue Token", 1);
        assertLife(playerA, 22);
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void chapterOneTargetIsOptionalAndSkipsTokens() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Island", 10);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Memnite");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Memnite");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerB, "Memnite", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:23] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("23", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
