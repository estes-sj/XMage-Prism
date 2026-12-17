package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class HeroicSacrificeTest extends CardTestPlayerBase {
    private static final String CARD = "Heroic Sacrifice";
    private static final String GIANT = "Hill Giant"; // 3/3
    private static final String BEARS = "Grizzly Bears"; // 2/2
    private static final String LION = "Silvercoat Lion"; // 2/2
    private static final String BOLT = "Lightning Bolt";

    private void setUpCast() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
    }

    @Test
    public void damageToYouIsDealtToTheChosenCreature() {
        setUpCast();
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, GIANT);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, playerA);
        // the giant dies; nothing else to put its (zero) counters on but the bears
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertLife(playerA, 20);
        assertGraveyardCount(playerA, GIANT, 1);
        assertHandCount(playerA, 1); // drew a card when the giant died
    }

    @Test
    public void damageToAnotherCreatureMovesItsCountersAndDraws() {
        setUpCast();
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, LION);
        addCounters(1, PhaseStep.UPKEEP, playerA, BEARS, CounterType.P1P1, 1);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, BEARS);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, LION);
        addTarget(playerA, LION);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertGraveyardCount(playerA, BEARS, 1);
        assertPermanentCount(playerA, LION, 1);
        assertDamageReceived(playerA, LION, 0);
        assertCounterCount(playerA, LION, CounterType.P1P1, 1);
        assertHandCount(playerA, 1);
    }

    @Test
    public void damageToTheChosenCreatureIsDealtNormally() {
        setUpCast();
        addCard(Zone.BATTLEFIELD, playerA, GIANT);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, GIANT);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, GIANT);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertGraveyardCount(playerA, GIANT, 1);
        assertHandCount(playerA, 1);
    }

    @Test
    public void opponentsCreaturesAreNotProtected() {
        setUpCast();
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.BATTLEFIELD, playerB, LION);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, GIANT);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, LION);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertGraveyardCount(playerB, LION, 1);
        assertDamageReceived(playerA, GIANT, 0);
    }

    @Test
    public void redirectEndsAtEndOfTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, GIANT);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, playerA);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertLife(playerA, 17);
        assertPermanentCount(playerA, GIANT, 1);
    }

    @Test
    public void combatDamageIsRedirected() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);

        attack(2, playerB, BEARS);
        castSpell(2, PhaseStep.DECLARE_BLOCKERS, playerA, CARD, GIANT);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertLife(playerA, 20);
        assertDamageReceived(playerA, GIANT, 2);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:18] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("18", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
