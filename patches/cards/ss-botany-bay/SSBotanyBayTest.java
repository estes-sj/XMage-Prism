package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SSBotanyBayTest extends CardTestPlayerBase {
    private static final String SHIP = "S.S. Botany Bay";
    private static final String MINE = "Grizzly Bears";
    private static final String THEIRS = "Hill Giant";

    private void ship(int counters) {
        addCard(Zone.BATTLEFIELD, playerA, SHIP);
        if (counters > 0) addCounters(1, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, counters);
    }

    @Test public void tapExilesFromEachGraveyard() {
        ship(0);
        addCard(Zone.GRAVEYARD, playerA, MINE);
        addCard(Zone.GRAVEYARD, playerB, THEIRS);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each opponent");
        setChoice(playerB, THEIRS);
        setChoice(playerA, MINE);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertExileCount(playerA, MINE, 1);
        assertExileCount(playerB, THEIRS, 1);
    }

    @Test public void ownExileIsOptional() {
        ship(0);
        addCard(Zone.GRAVEYARD, playerA, MINE);
        addCard(Zone.GRAVEYARD, playerB, THEIRS);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each opponent");
        setChoice(playerB, THEIRS);
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, MINE, 1);
        assertExileCount(playerB, THEIRS, 1);
    }

    @Test public void belowThreshold() {
        ship(7);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertType(SHIP, CardType.CREATURE, false);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), false);
    }

    @Test public void hitReturnsOnlyOwnCreatures() {
        ship(8);
        addCard(Zone.GRAVEYARD, playerA, MINE);
        addCard(Zone.GRAVEYARD, playerB, THEIRS);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each opponent");
        setChoice(playerB, THEIRS);
        setChoice(playerA, MINE);
        attack(3, playerA, SHIP);
        setStopAt(3, PhaseStep.END_TURN);
        execute();
        assertPowerToughness(playerA, SHIP, 3, 5);
        assertAbility(playerA, SHIP, FlyingAbility.getInstance(), true);
        assertLife(playerB, 17);
        assertPermanentCount(playerA, MINE, 1);
        assertPermanentCount(playerA, THEIRS, 0);
        assertExileCount(playerB, THEIRS, 1);
    }

    @Test public void blinkForgetsExiledCards() {
        ship(8);
        addCard(Zone.GRAVEYARD, playerA, MINE);
        addCard(Zone.GRAVEYARD, playerB, THEIRS);
        addCard(Zone.HAND, playerA, "Cloudshift");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Each opponent");
        setChoice(playerB, THEIRS);
        setChoice(playerA, MINE);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cloudshift", SHIP);
        addCounters(3, PhaseStep.UPKEEP, playerA, SHIP, CounterType.CHARGE, 8);
        attack(3, playerA, SHIP);
        setStopAt(3, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 17);
        assertExileCount(playerA, MINE, 1);
        assertPermanentCount(playerA, MINE, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:120] " + SHIP + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            org.junit.Assert.assertEquals(SHIP, info.getCardName());
            org.junit.Assert.assertEquals("TRC", info.getSetCode());
            org.junit.Assert.assertEquals("120", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
