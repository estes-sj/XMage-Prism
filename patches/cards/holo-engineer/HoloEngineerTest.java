package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class HoloEngineerTest extends CardTestPlayerBase {
    private static final String CARD = "Holo-Engineer";

    @Test public void makesAnIllusionWhenItEnters() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 4);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertTokenCount(playerA, "Illusion Token", 1);
        assertPowerToughness(playerA, "Illusion Token", 3, 3);
    }

    @Test public void replacesYourTokens() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Raise the Alarm");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Raise the Alarm");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertTokenCount(playerA, "Soldier Token", 0);
        assertTokenCount(playerA, "Illusion Token", 2);
    }

    @Test public void leavesOpposingTokensAlone() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Raise the Alarm");
        addCard(Zone.BATTLEFIELD, playerB, "Plains", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, "Raise the Alarm");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertTokenCount(playerB, "Soldier Token", 2);
        assertTokenCount(playerB, "Illusion Token", 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:201] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("201", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
