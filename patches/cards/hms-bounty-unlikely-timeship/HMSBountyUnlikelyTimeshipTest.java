package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class HMSBountyUnlikelyTimeshipTest extends CardTestPlayerBase {
    private static final String SHIP = "H.M.S. Bounty, Unlikely Timeship";
    private static final String WHALE = "Humpback Whales";

    private void station(int n) {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCounters(1, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, n);
    }

    @Test public void belowThreshold() {
        station(7);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertType(SHIP, CardType.CREATURE, false);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), false);
    }

    @Test public void drawWithoutWhale() {
        station(8);
        attack(1, playerA, SHIP);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertActivePlayer(playerB);
        assertHandCount(playerA, 1);
        assertPowerToughness(playerA, SHIP, 3, 4);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), true);
    }

    @Test public void onlyFirstTurn() {
        station(8);
        addCard(Zone.BATTLEFIELD, playerA, WHALE);
        attack(1, playerA, SHIP);
        attack(2, playerA, SHIP);
        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 14);
        assertActivePlayer(playerB);
    }

    @Test public void search() {
        addCard(Zone.LIBRARY, playerA, WHALE);
        addCard(Zone.HAND, playerA, SHIP);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SHIP);
        setChoice(playerA, true);
        addTarget(playerA, WHALE);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, WHALE, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:63] " + SHIP + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            org.junit.Assert.assertEquals(SHIP, info.getCardName());
            org.junit.Assert.assertEquals("TRK", info.getSetCode());
            org.junit.Assert.assertEquals("63", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }

    @Test public void decline() {
        addCard(Zone.LIBRARY, playerA, WHALE);
        addCard(Zone.HAND, playerA, SHIP);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SHIP);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertHandCount(playerA, WHALE, 0);
    }

    @Test public void skippedTurnDoesNotCount() {
        station(8);
        addCard(Zone.BATTLEFIELD, playerA, WHALE);
        addCard(Zone.HAND, playerA, "Meditate");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Meditate");
        attack(1, playerA, SHIP);
        attack(3, playerA, SHIP);
        setStopAt(4, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 14);
        assertActivePlayer(playerA);
    }

    @Test public void historySurvivesBlink() {
        station(8);
        addCard(Zone.BATTLEFIELD, playerA, WHALE);
        addCard(Zone.HAND, playerA, "Cloudshift");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        attack(1, playerA, SHIP);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cloudshift", SHIP);
        setChoice(playerA, false);
        addCounters(4, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, 8);
        attack(4, playerA, SHIP);
        setStopAt(5, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 14);
        assertActivePlayer(playerB);
    }
}
