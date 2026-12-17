package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GrayAndAdiraForeverJoinedTest extends CardTestPlayerBase {
    private static final String CARD = "Gray and Adira, Forever Joined";

    @Test public void aNoncreatureSpellEarnsATemporaryCopy() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        addTarget(playerA, "Grizzly Bears");
        checkPermanentCount("copy exists", 1, PhaseStep.DECLARE_ATTACKERS, playerA, "Grizzly Bears", 2);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void noSpellNoCopy() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void aCreatureSpellDoesNotCount() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.HAND, playerA, "Memnite");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Memnite");
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:238] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("238", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
