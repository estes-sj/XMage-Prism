package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SuluSpaceSwashbucklerTest extends CardTestPlayerBase {
    private static final String CARD = "Sulu, Space Swashbuckler";

    @Test public void tappingAfterAnEquipmentEnteredDrawsACard() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 10);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Bonesplitter");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Bonesplitter");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertHandCount(playerA, "Forest", 1);
        assertAbility(playerA, CARD, FirstStrikeAbility.getInstance(), true);
    }

    @Test public void noEquipmentNoCard() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 10);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertHandCount(playerA, 0);
    }

    @Test public void anEquipmentThatEnteredForTheOpponentDoesNotCount() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 10);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Bonesplitter");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.DECLARE_BLOCKERS);
        execute();
        assertHandCount(playerA, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:37] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("37", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
