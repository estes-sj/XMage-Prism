package org.mage.test.cards.single.prism;

import mage.abilities.keyword.IndestructibleAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KlawMasterOfSoundTest extends CardTestPlayerBase {
    private static final String CARD = "Klaw, Master of Sound";
    private static final String BEARS = "Grizzly Bears";

    @Test public void exilesTopCardAndAnyManaCastsItGivingIndestructible() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.LIBRARY, playerB, BEARS);
        skipInitShuffling();
        attack(1, playerA, CARD);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 3);
        assertPermanentCount(playerA, BEARS, 1);
        assertAbility(playerA, CARD, IndestructibleAbility.getInstance(), true);
    }

    @Test public void indestructibleEndsWithTheTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.LIBRARY, playerB, BEARS);
        skipInitShuffling();
        attack(1, playerA, CARD);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BEARS);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        setStrictChooseMode(true);
        execute();
        assertAbility(playerA, CARD, IndestructibleAbility.getInstance(), false);
    }

    @Test public void cardStaysFaceDownInExileUntilPlayed() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.LIBRARY, playerB, BEARS);
        skipInitShuffling();
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerB, BEARS, 1);
        assertAbility(playerA, CARD, IndestructibleAbility.getInstance(), false);
    }

    @Test public void noDamageMeansNoExile() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        addCard(Zone.LIBRARY, playerB, BEARS);
        skipInitShuffling();
        attack(1, playerA, CARD);
        block(1, playerB, "Silvercoat Lion", CARD);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerB, BEARS, 0);
        assertLife(playerB, 20);
    }

    @Test public void playingFromHandDoesNotGiveIndestructible() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BEARS);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, BEARS, 1);
        assertAbility(playerA, CARD, IndestructibleAbility.getInstance(), false);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:46] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("46", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
