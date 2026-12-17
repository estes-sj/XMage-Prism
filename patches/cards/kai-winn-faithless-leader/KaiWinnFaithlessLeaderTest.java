package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KaiWinnFaithlessLeaderTest extends CardTestPlayerBase {
    private static final String CARD = "Kai Winn, Faithless Leader";

    private void kai() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Lightning Bolt");
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.HAND, playerB, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
    }

    @Test public void castingTheNamedSpellCostsThreeLife() {
        kai();
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 17);
        assertLife(playerA, 17);
    }

    @Test public void otherSpellsAreFine() {
        kai();
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Shock", playerA);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertLife(playerA, 18);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:118] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("118", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
