package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ExtractionIntegrantTest extends CardTestPlayerBase {
    private static final String CARD = "Extraction Integrant";

    @Test public void artifactCreaturesGetMenace() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Ornithopter");
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertAbility(playerA, CARD, new MenaceAbility(false), true);
        assertAbility(playerA, "Ornithopter", new MenaceAbility(false), true);
        assertAbility(playerA, "Grizzly Bears", new MenaceAbility(false), false);
    }

    @Test public void blockersShrink() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Pillarfield Ox");
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        attack(1, playerA, CARD);
        block(1, playerB, "Pillarfield Ox", CARD);
        block(1, playerB, "Hill Giant", CARD);
        checkPT("ox shrinks", 1, PhaseStep.END_COMBAT, playerB, "Pillarfield Ox", 1, 3);
        checkPT("giant shrinks", 1, PhaseStep.END_COMBAT, playerB, "Hill Giant", 2, 2);
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:59] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("59", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
