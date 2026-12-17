package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SilvanRevelerTest extends CardTestPlayerBase {
    private static final String CARD = "Silvan Reveler";

    private void cast(String top) {
        skipInitShuffling();
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.LIBRARY, playerA, top);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
    }

    @Test public void discardedLandComesBackTapped() {
        cast("Swamp");
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertPermanentCount(playerA, "Swamp", 1);
        assertTapped("Swamp", true);
        assertGraveyardCount(playerA, "Swamp", 0);
        assertHandCount(playerA, 0);
    }

    @Test public void discardedNonlandStaysInGraveyard() {
        cast("Grizzly Bears");
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Grizzly Bears", 0);
    }

    private void landfall(boolean pay) {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Plains");
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Plains");
        setChoice(playerA, pay);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void landfallFromGraveyardReturnsItWhenPaid() {
        landfall(true);
        assertHandCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
        assertTappedCount("Forest", true, 1);
        assertTappedCount("Island", true, 1);
    }

    @Test public void landfallFromGraveyardDoesNothingWhenDeclined() {
        landfall(false);
        assertGraveyardCount(playerA, CARD, 1);
        assertHandCount(playerA, CARD, 0);
    }

    @Test public void noLandfallReturnOnBattlefield() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Plains");
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Plains");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertTappedCount("Forest", true, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:163] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("163", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
