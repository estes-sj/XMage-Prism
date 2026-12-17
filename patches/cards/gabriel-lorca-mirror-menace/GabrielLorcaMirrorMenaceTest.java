package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GabrielLorcaMirrorMenaceTest extends CardTestPlayerBase {
    private static final String CARD = "Gabriel Lorca, Mirror Menace";

    private void castAbrade(int turn, TestPlayer player, String target) {
        castSpell(turn, PhaseStep.PRECOMBAT_MAIN, player, "Abrade", target);
        setModeChoice(player, "1");
    }

    @Test public void returnsFromGraveyardWhenPaid() {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2); // one pays Abrade's {1}
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setChoice(playerA, true); // pay {B}
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
    }

    @Test public void staysWhenNotPaid() {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2); // one pays Abrade's {1}
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setChoice(playerA, false);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void doesNotTriggerOnTheBattlefield() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2); // one pays Abrade's {1}
        addCard(Zone.HAND, playerA, "Abrade");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castAbrade(1, playerA, "Grizzly Bears");
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertTappedCount("Swamp", false, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:108] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("108", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
