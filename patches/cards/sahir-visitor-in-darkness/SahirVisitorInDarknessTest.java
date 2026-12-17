package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestCommanderDuelBase;

public class SahirVisitorInDarknessTest extends CardTestCommanderDuelBase {
    private static final String CARD = "Sahir, Visitor in Darkness";
    private static final String PINGER = "Prodigal Sorcerer"; // {T}: 1 damage to any target

    private void library() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 5);
    }

    @Test public void upkeepDamageFromTheBattlefieldGivesACounter() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerA, 40 - 1);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertHandCount(playerA, 0); // only the first resolution
    }

    @Test public void eminenceDamagesYouFromTheCommandZoneWithoutACounter() {
        library();
        addCard(Zone.COMMAND, playerA, CARD);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerA, 40 - 1);
        assertCommandZoneCount(playerA, CARD, 1);
    }

    @Test public void secondResolutionThisTurnDrawsACard() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, PINGER);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}:", playerA);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerA, 40 - 2);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
        assertHandCount(playerA, 1);
    }

    @Test public void losingExactlyOneLifeToYourOwnAbilityCountsOnceAndDamageDoesNotCountTwice() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        // At the beginning of your upkeep, you draw a card and you lose 1 life.
        addCard(Zone.BATTLEFIELD, playerA, "Phyrexian Arena");
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerA, 40 - 2);
        // Sahir's own damage and Arena's life loss: two counters, not three or four
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
        assertHandCount(playerA, 2); // Arena's card and Sahir's second resolution
    }

    @Test public void damageFromAnOpponentsSourceDoesNothing() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, PINGER);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerB, "{T}:", playerA);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerA, 40 - 2);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1); // only the upkeep damage
        assertHandCount(playerA, 0);
    }

    @Test public void damageOtherThanExactlyOneDoesNothing() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerA);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerA, 40 - 1 - 3);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
    }

    @Test public void oneLifeLostAfterDamageThatDidNotCountStillCounts() {
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Arid Mesa"); // {T}, Pay 1 life, Sacrifice: search for a Mountain or Plains
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerA);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}, Pay 1 life");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerA, 40 - 1 - 3 - 1);
        // the upkeep damage and the life paid count, the 3 damage does not
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void payingOneLifeCountsAsLosingIt() {
        // CR 119.4: paying life is losing life, and the cost belongs to an ability you control
        library();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Arid Mesa");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}, Pay 1 life");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerA, 40 - 1 - 1);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
        assertHandCount(playerA, 1); // the second resolution this turn draws
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:18] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("18", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
