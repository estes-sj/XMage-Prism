package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class DragonManReformedRobotTest extends CardTestPlayerBase {
    private static final String CARD = "Dragon Man, Reformed Robot";

    @Test public void powerIsGreatestNoncreaturePermanentManaValue() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Sword of Fire and Ice"); // 3
        addCard(Zone.BATTLEFIELD, playerA, "Wayfarer's Bauble");     // 1
        addCard(Zone.BATTLEFIELD, playerA, "Craw Wurm");             // creature, 6, ignored
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPowerToughness(playerA, CARD, 3, 5);
    }

    @Test public void powerCountsNoncreatureCardsInGraveyard() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, "Divination");   // 3
        addCard(Zone.GRAVEYARD, playerA, "Craw Wurm");    // creature, ignored
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPowerToughness(playerA, CARD, 3, 5);
    }

    @Test public void opponentsCardsAreIgnoredAndEmptyIsZero() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Sword of Fire and Ice");
        addCard(Zone.GRAVEYARD, playerB, "Divination");
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPowerToughness(playerA, CARD, 0, 5);
    }

    @Test public void castFromGraveyardByDiscarding() {
        setStrictChooseMode(true);
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Island");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
        assertGraveyardCount(playerA, "Island", 1);
        assertHandCount(playerA, 0);
    }

    @Test public void cantCastFromGraveyardWithoutACardToDiscard() {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        checkPlayableAbility("no discard", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void normalCastFromHandStillWorks() {
        setStrictChooseMode(true);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:82] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("82", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
