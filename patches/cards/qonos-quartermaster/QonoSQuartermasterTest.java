package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class QonoSQuartermasterTest extends CardTestPlayerBase {
    private static final String CARD = "Qo'noS Quartermaster";

    @Test public void manaSurvivesIntoTheSecondMainPhase() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Llanowar Elves");
        attack(1, playerA, CARD);
        setChoice(playerA, "Green");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Llanowar Elves");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerA, "Llanowar Elves", 1);
    }

    @Test public void hasMenace() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertAbility(playerA, CARD, new MenaceAbility(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:74] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("74", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
