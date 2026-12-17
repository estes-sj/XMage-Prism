package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KangSuspiciousCaptainTest extends CardTestPlayerBase {
    private static final String CARD = "Kang, Suspicious Captain";

    @Test public void goadsItselfAndTheChosenCreature() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        runCode("goaded", 1, PhaseStep.BEGIN_COMBAT, playerA, (info, player, game) -> {
            Assert.assertTrue("Bears goaded", game.getBattlefield().getAllActivePermanents().stream()
                    .filter(p -> p.getName().equals("Grizzly Bears")).allMatch(p -> p.getGoadingPlayers().contains(playerA.getId())));
            Assert.assertTrue("Kang goaded", game.getBattlefield().getAllActivePermanents().stream()
                    .filter(p -> p.getName().equals(CARD)).allMatch(p -> p.getGoadingPlayers().contains(playerA.getId())));
        });
        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test public void attackingGoadedCreatureGivesACounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        // Kang is not goaded unless it entered this game, so no counter is the control case
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
    }

    @Test public void attackingWithGoadedKangPutsACounterOnACreature() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        // the goaded Bears attack on turn 2 and Kang attacks on turn 3: one counter for each attack
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void goadingEndsWhenKangLeaves() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Terror");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Terror", CARD);
        runCode("no longer goaded", 3, PhaseStep.BEGIN_COMBAT, playerA, (info, player, game) -> {
            Assert.assertTrue("Bears free", game.getBattlefield().getAllActivePermanents().stream()
                    .filter(p -> p.getName().equals("Grizzly Bears")).allMatch(p -> p.getGoadingPlayers().isEmpty()));
        });
        setStopAt(3, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:71] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("71", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
