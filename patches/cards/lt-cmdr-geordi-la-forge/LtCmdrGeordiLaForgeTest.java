package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LtCmdrGeordiLaForgeTest extends CardTestPlayerBase {
    private static final String CARD = "Lt. Cmdr. Geordi La Forge";

    private void tapRelic() {
        addCard(Zone.BATTLEFIELD, playerA, "Aether Vial");
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
    }

    @Test public void doublesChargeCountersOnYourArtifacts() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        tapRelic();
        execute();
        assertCounterCount(playerA, "Aether Vial", CounterType.CHARGE, 2);
    }

    @Test public void withoutHimOneCounter() {
        tapRelic();
        execute();
        assertCounterCount(playerA, "Aether Vial", CounterType.CHARGE, 1);
    }

    @Test public void opponentsArtifactsAreNotDoubled() {
        addCard(Zone.BATTLEFIELD, playerB, CARD);
        tapRelic();
        execute();
        assertCounterCount(playerA, "Aether Vial", CounterType.CHARGE, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:70] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("70", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
