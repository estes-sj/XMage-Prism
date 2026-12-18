package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MagneticWebTest extends CardTestPlayerBase {
    private static final String CARD = "Magnetic Web";
    private static final String ABILITY = "{1}, {T}: Put a magnet counter on target creature";
    private static final String BEARS = "Grizzly Bears";
    private static final String RUNECLAW = "Runeclaw Bear";
    private static final String GIANT = "Hill Giant";
    private static final String LION = "Silvercoat Lion";

    /** Two Webs so that two creatures get a counter in turn 1; the Webs' abilities are redundant, not additive. */
    private void twoCountersOnTurnOne(String first, String second) {
        addCard(Zone.BATTLEFIELD, playerA, CARD, 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, first);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, second);
    }

    @Test
    public void putsAMagnetCounter() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, BEARS);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, BEARS, "magnet", 1);
    }

    @Test
    public void everyCreatureWithACounterAttacks() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, RUNECLAW);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        twoCountersOnTurnOne(BEARS, RUNECLAW);
        attack(3, playerA, BEARS);
        attack(3, playerA, RUNECLAW);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 16);
        assertTapped(GIANT, false); // no counter: not forced, and not attacking
    }

    @Test
    public void attackingWithOnlyOneOfThemIsNotAllowed() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, RUNECLAW);
        twoCountersOnTurnOne(BEARS, RUNECLAW);
        attack(3, playerA, BEARS);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20); // the attack was rejected, the test player does not retry
    }

    @Test
    public void aCreatureThatCannotAttackDoesNotHaveTo() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Wall of Wood"); // defender
        twoCountersOnTurnOne(BEARS, "Wall of Wood");
        attack(3, playerA, BEARS);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 18);
    }

    @Test
    public void aCreatureWithoutACounterMayAttackAlone() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, RUNECLAW);
        twoCountersOnTurnOne(BEARS, RUNECLAW);
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        attack(3, playerA, GIANT);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 17);
    }

    @Test
    public void creaturesWithCountersMustBlockTheAttacker() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        twoCountersOnTurnOne(BEARS, LION);
        attack(3, playerA, BEARS);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertGraveyardCount(playerB, LION, 1); // forced to block, 2/2 against 2/2
        assertGraveyardCount(playerA, BEARS, 1);
        assertPermanentCount(playerB, GIANT, 1);
    }

    @Test
    public void aCreatureWithoutACounterIsNotForcedToBlock() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, BEARS);
        attack(3, playerA, BEARS);

        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerB, LION, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TMP:295] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TMP", info.getSetCode());
            Assert.assertEquals("295", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
