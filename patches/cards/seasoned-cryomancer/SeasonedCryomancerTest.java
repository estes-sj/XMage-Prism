package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SeasonedCryomancerTest extends CardTestPlayerBase {
    private static final String CARD = "Seasoned Cryomancer";
    private static final String BEARS = "Grizzly Bears";
    private static final String GIANT = "Hill Giant";
    private static final String LION = "Silvercoat Lion";

    private void cast(String... topTwo) {
        skipInitShuffling();
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        for (String name : topTwo) {
            addCard(Zone.LIBRARY, playerA, name);
        }
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
    }

    @Test public void twoLandDiscardsGiveNoTrigger() {
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        cast("Island", "Forest");
        // the hand holds only the two drawn cards, so both are discarded without a choice
        execute();
        assertGraveyardCount(playerA, 2);
        assertCounterCount(playerB, GIANT, CounterType.STUN, 0);
        assertTapped(GIANT, false);
    }

    @Test public void oneNonlandCardAllowsOnlyOneTarget() {
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        cast(BEARS, "Island");
        // the hand holds only the two drawn cards, so both are discarded without a choice
        addTarget(playerA, GIANT + "^" + LION);
        execute();
        assertCounterCount(playerB, GIANT, CounterType.STUN, 1);
        assertTapped(GIANT, true);
        assertCounterCount(playerB, LION, CounterType.STUN, 0);
        assertTapped(LION, false);
    }

    @Test public void anAlreadyTappedTargetStillGetsTheCounter() {
        addCard(Zone.BATTLEFIELD, playerB, GIANT, 1, true);
        cast(BEARS, "Island");
        // the hand holds only the two drawn cards, so both are discarded without a choice
        addTarget(playerA, GIANT);
        execute();
        assertCounterCount(playerB, GIANT, CounterType.STUN, 1);
        assertTapped(GIANT, true);
    }

    @Test public void twoNonlandCardsAllowTwoTargets() {
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        cast(BEARS, "Shock");
        // the hand holds only the two drawn cards, so both are discarded without a choice
        addTarget(playerA, GIANT + "^" + LION);
        execute();
        assertCounterCount(playerB, GIANT, CounterType.STUN, 1);
        assertCounterCount(playerB, LION, CounterType.STUN, 1);
        assertTapped(GIANT, true);
        assertTapped(LION, true);
    }

    @Test public void graveyardAbilityDrawsTwoAndExilesIt() {
        skipInitShuffling();
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{3}{U}{U}");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertHandCount(playerA, 2);
        assertExileCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [FRA:38] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("FRA", info.getSetCode());
            Assert.assertEquals("38", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
