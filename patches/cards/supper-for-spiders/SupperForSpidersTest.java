package org.mage.test.cards.single.prism;

import mage.constants.CardType;
import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SupperForSpidersTest extends CardTestPlayerBase {
    private static final String CARD = "Supper for Spiders";
    private static final String BOLT = "Lightning Bolt";
    private static final String BEARS = "Grizzly Bears";
    private static final String FOOD_ABILITY = "{2}, {T}, Sacrifice";

    private void base() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, BOLT);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
    }

    @Test public void opponentCreatureThatDiedThisTurnReturnsAsFood() {
        base();
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, BEARS);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, BEARS, 1);
        assertPermanentCount(playerB, BEARS, 0);
        assertType(BEARS, CardType.ARTIFACT, SubType.FOOD);
        assertNotType(BEARS, CardType.CREATURE);
        assertNotSubtype(BEARS, SubType.BEAR);
    }

    @Test public void returnedCardsEnterAsFoodNotCreatures() {
        // ruling: they are only Food artifacts; Soul Warden must not see a creature enter, legendary stays
        base();
        addCard(Zone.BATTLEFIELD, playerA, "Soul Warden");
        addCard(Zone.BATTLEFIELD, playerB, "Isamaru, Hound of Konda");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, "Isamaru, Hound of Konda");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerA, 20);
        assertType("Isamaru, Hound of Konda", CardType.ARTIFACT, SubType.FOOD);
        assertNotType("Isamaru, Hound of Konda", CardType.CREATURE);
        Assert.assertTrue(getPermanent("Isamaru, Hound of Konda", playerA).isLegendary(currentGame));
    }

    @Test public void foodCanBeSacrificedToGainThreeLife() {
        base();
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, BEARS);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, FOOD_ABILITY);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BEARS, 1);
        assertPermanentCount(playerA, BEARS, 0);
        assertLife(playerA, 23);
    }

    @Test public void ownCreatureAndNonBattlefieldCardsStay() {
        base();
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        addCard(Zone.GRAVEYARD, playerB, "Hill Giant"); // never died this turn: put there without the battlefield
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, "Hill Giant");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, "Hill Giant", 1);
        assertGraveyardCount(playerB, "Hill Giant", 1);
        assertPermanentCount(playerA, "Hill Giant", 0);
    }

    @Test public void creatureFromAnEarlierTurnStays() {
        base();
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, BEARS);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BEARS, 1);
        assertPermanentCount(playerA, BEARS, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:86] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("86", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
