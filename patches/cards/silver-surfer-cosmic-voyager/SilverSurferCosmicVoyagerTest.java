package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SilverSurferCosmicVoyagerTest extends CardTestPlayerBase {
    private static final String CARD = "Silver Surfer, Cosmic Voyager";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 6);
    }

    @Test public void exiledPermanentsAreGoneUntilTheEndStep() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Grizzly Bears", 0);
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test public void returnAtEndStepLandsTapped() {
        setup();
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Grizzly Bears^Forest");
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(2, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertTapped("Grizzly Bears", false);
        assertPermanentCount(playerA, "Forest", 1);
        assertTapped("Forest", true);
        assertExileCount(playerA, "Grizzly Bears", 0);
    }

    @Test public void targetsAreOptionalAndNeverItself() {
        setup();
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertExileCount(playerA, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:639] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("639", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
