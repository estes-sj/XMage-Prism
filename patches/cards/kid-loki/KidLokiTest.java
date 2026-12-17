package org.mage.test.cards.single.prism;

import mage.abilities.keyword.HexproofAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KidLokiTest extends CardTestPlayerBase {
    private static final String CARD = "Kid Loki";
    private static final String BEARS = "Grizzly Bears";
    private static final String GROWTH = "Battlegrowth"; // {G} instant: put a +1/+1 counter on target creature

    @Test
    public void secondCardDrawnPutsCounterAndGivesHexproof() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, "Divination"); // draw two cards

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Divination");
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertPowerToughness(playerA, CARD, 2, 2);
        assertAbility(playerA, CARD, HexproofAbility.getInstance(), true);
    }

    @Test
    public void firstCardDrawnDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.HAND, playerA, "Think Twice"); // draw a card

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Think Twice");
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
        assertAbility(playerA, CARD, HexproofAbility.getInstance(), false);
    }

    @Test
    public void counterOnOtherCreatureGivesItHexproofThisTurnOnly() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, GROWTH);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, GROWTH, BEARS);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        checkAbility("bears hexproof", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, BEARS, HexproofAbility.class, true);
        checkAbility("loki not", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, CARD, HexproofAbility.class, false);
        setStopAt(2, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, BEARS, CounterType.P1P1, 1);
        assertAbility(playerA, BEARS, HexproofAbility.getInstance(), false);
    }

    @Test
    public void counterPutByOpponentDoesNotCount() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, "Forest");
        addCard(Zone.HAND, playerB, GROWTH);

        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, GROWTH, BEARS);
        setStopAt(2, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, BEARS, CounterType.P1P1, 1);
        assertAbility(playerA, BEARS, HexproofAbility.getInstance(), false);
    }

    @Test
    public void opponentsCreatureDoesNotGetHexproof() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, GROWTH);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, GROWTH, BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerB, BEARS, CounterType.P1P1, 1);
        assertAbility(playerB, BEARS, HexproofAbility.getInstance(), false);
    }

    @Test
    public void entersWithCountersCounts() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Wastes", 2);
        addCard(Zone.HAND, playerA, "Walking Ballista");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Walking Ballista");
        setChoice(playerA, "X=1");
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, "Walking Ballista", CounterType.P1P1, 1);
        assertAbility(playerA, "Walking Ballista", HexproofAbility.getInstance(), true);
    }

    @Test
    public void newObjectAfterFlickerLosesHexproof() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.HAND, playerA, GROWTH);
        addCard(Zone.HAND, playerA, "Cloudshift");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, GROWTH, BEARS);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cloudshift", BEARS);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertCounterCount(playerA, BEARS, CounterType.P1P1, 0);
        assertAbility(playerA, BEARS, HexproofAbility.getInstance(), false);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSH:63] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSH", info.getSetCode());
            Assert.assertEquals("63", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
