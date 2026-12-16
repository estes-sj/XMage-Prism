package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class USSFarragutBoldExplorerTest extends CardTestPlayerBase {
    private static final String SHIP = "U.S.S. Farragut, Bold Explorer";
    private static final String BEAR = "Grizzly Bears";

    @Test public void landfallHasteThenBottomAndDraw() {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.HAND, playerA, BEAR);
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        setChoice(playerA, BEAR);
        attack(1, playerA, BEAR);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerA, BEAR, 0);
        assertHandCount(playerA, 1);
        assertLibraryCount(playerA, BEAR, 1);
    }

    @Test public void decline() {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.HAND, playerA, BEAR);
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertHandCount(playerA, BEAR, 1);
        assertHandCount(playerA, 1);
    }

    @Test public void noDrawIfCreatureLeft() {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.HAND, playerA, BEAR);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        playLand(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Forest");
        setChoice(playerA, BEAR);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerB, "Lightning Bolt", BEAR);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertGraveyardCount(playerA, BEAR, 1);
        assertHandCount(playerA, 0);
    }

    @Test public void stationLevels() {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCounters(1, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, 6);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertType(SHIP, CardType.CREATURE, false);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), false);
    }

    @Test public void flyingAtSeven() {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        addCounters(1, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, 7);
        setStopAt(1, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertPowerToughness(playerA, SHIP, 4, 4);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:127] " + SHIP + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            org.junit.Assert.assertEquals(SHIP, info.getCardName());
            org.junit.Assert.assertEquals("TRC", info.getSetCode());
            org.junit.Assert.assertEquals("127", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
