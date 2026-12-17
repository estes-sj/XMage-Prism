package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheGuardianOfForeverTest extends CardTestPlayerBase {
    private static final String CARD = "The Guardian of Forever";

    @Test public void sacrificedCreatureComesBackAtTheNextEndStep() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 4);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{4}, Sacrifice");
        setChoice(playerA, "Grizzly Bears");
        checkGraveyardCount("in the graveyard first", 1, PhaseStep.BEGIN_COMBAT, playerA, "Grizzly Bears", 1);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertGraveyardCount(playerA, "Grizzly Bears", 0);
        assertAbility(playerA, CARD, DefenderAbility.getInstance(), true);
    }

    @Test public void cannotSacrificeItself() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 4);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{4}, Sacrifice");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        try {
            execute();
        } catch (Throwable e) {
            Assert.assertTrue(e.getMessage(), e.getMessage().contains("Can't find ability to activate command"));
        }
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:112] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("112", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
