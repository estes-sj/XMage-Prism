package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class NegativeZonePortalTest extends CardTestPlayerBase {
    private static final String CARD = "Negative Zone Portal";
    private static final String ABILITY = "{2}, {T}: Exile target card from an opponent's graveyard";

    private void setup(int bears) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.GRAVEYARD, playerB, "Grizzly Bears", bears);
    }

    private void exileOn(int turn) {
        activateAbility(turn, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, "Grizzly Bears");
        waitStackResolved(turn, PhaseStep.PRECOMBAT_MAIN);
    }

    @Test public void exilesCreatureAndDraws() {
        setup(1);
        exileOn(1);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerB, "Grizzly Bears", 1);
        assertGraveyardCount(playerB, "Grizzly Bears", 0);
        assertHandCount(playerA, 1);
    }

    @Test public void exilesNoncreatureWithoutDrawing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.GRAVEYARD, playerB, "Lightning Bolt");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, "Lightning Bolt");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerB, "Lightning Bolt", 1);
        assertHandCount(playerA, 0);
    }

    @Test public void loseTheFlipSacrificesAndReturnsACard() {
        setup(4);
        exileOn(1);
        exileOn(3);
        exileOn(5);
        exileOn(7);
        setFlipCoinResult(playerA, false);
        setStopAt(9, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertHandCount(playerB, "Grizzly Bears", 1);
        assertExileCount(playerB, "Grizzly Bears", 3);
    }

    @Test public void winTheFlipKeepsEverything() {
        setup(4);
        exileOn(1);
        exileOn(3);
        exileOn(5);
        exileOn(7);
        setFlipCoinResult(playerA, true);
        setStopAt(9, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertExileCount(playerB, "Grizzly Bears", 4);
        assertHandCount(playerB, "Grizzly Bears", 0);
    }

    @Test public void threeCreatureCardsDoNotTriggerTheFlip() {
        setup(3);
        exileOn(1);
        exileOn(3);
        exileOn(5);
        // no flip result is set: a flip in strict mode would fail the test
        setStopAt(7, PhaseStep.PRECOMBAT_MAIN);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertExileCount(playerB, "Grizzly Bears", 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:111] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("111", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
