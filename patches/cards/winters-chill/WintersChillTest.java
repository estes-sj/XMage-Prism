package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WintersChillTest extends CardTestPlayerBase {
    private static final String CARD = "Winter's Chill";

    private static final String BEARS = "Grizzly Bears";   // 2/2
    private static final String GIANT = "Hill Giant";      // 3/3

    // A has three snow Islands, B attacks with both creatures on turn 2; B has 'lands' Plains
    private void setup(int lands) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Island", 3);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        if (lands > 0) {
            addCard(Zone.BATTLEFIELD, playerB, "Plains", lands);
        }
        attack(2, playerB, BEARS);
        attack(2, playerB, GIANT);
    }

    private void chill(String targets, int x) {
        // targets are chosen after X sets how many
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        setChoice(playerA, "X=" + x);
        addTarget(playerA, targets);
    }

    @Test
    public void payingNothingDestroysTheCreatureAtEndOfCombat() {
        setup(0);
        chill(BEARS, 1);
        setChoice(playerB, false); // not {2}
        setChoice(playerB, false); // not {1}
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        // it still dealt its damage, and is destroyed at the end of combat
        assertLife(playerA, 20 - 5);
        assertGraveyardCount(playerB, BEARS, 1);
        assertPermanentCount(playerB, GIANT, 1);
    }

    @Test
    public void payingTwoLetsTheCreatureActNormally() {
        setup(2);
        chill(BEARS, 1);
        setChoice(playerB, true); // pay {2}
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerB, BEARS, 1);
        assertLife(playerA, 20 - 5);
        assertTappedCount("Plains", true, 2);
    }

    @Test
    public void payingOnlyOnePreventsCombatDamageAndSavesIt() {
        setup(2);
        chill(GIANT, 1);
        setChoice(playerB, false); // not {2}
        setChoice(playerB, true);  // pay {1}
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerB, GIANT, 1);
        assertLife(playerA, 20 - 2); // only the Bears hit
        assertTappedCount("Plains", true, 1);
    }

    @Test
    public void payingOnlyOneAlsoPreventsDamageDealtToIt() {
        // with {1} paid, a creature that blocks it deals and takes no combat damage
        setup(1);
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        chill(BEARS, 1);
        setChoice(playerB, false); // not {2}
        setChoice(playerB, true); // pay {1}
        block(2, playerA, "Hill Giant", BEARS);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerB, BEARS, 1);
        assertDamageReceived(playerB, BEARS, 0);
        assertDamageReceived(playerA, "Hill Giant", 0);
    }

    @Test
    public void eachCreatureControllerAnswersSeparately() {
        setup(1);
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        // the only two attackers are both chosen without asking, in no fixed order; the same answers for each,
        // but the one Plains pays {1} for the first only
        setChoice(playerA, "X=2");
        setChoice(playerB, false); // first: not {2}
        setChoice(playerB, true); // first: pay {1}
        setChoice(playerB, false); // second: not {2}
        setChoice(playerB, true); // second: tries {1} with no mana left, so it is destroyed
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        long survivors = currentGame.getBattlefield().getAllActivePermanents().stream()
                .filter(p -> p.isCreature(currentGame) && p.isControlledBy(playerB.getId())).count();
        Assert.assertEquals("one creature paid and one was destroyed", 1L, survivors);
        Assert.assertEquals(1, playerB.getGraveyard().size());
    }

    @Test
    public void xOfOneIsAllowedWithOneSnowLand() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Island", 1);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        attack(2, playerB, BEARS);
        attack(2, playerB, GIANT);
        // one snow land: X=2 is not allowed, so X=1 is the largest that can be announced
        checkPlayableAbility("X up to the snow lands", 2, PhaseStep.DECLARE_ATTACKERS, playerA, "Cast " + CARD, true);
        chill(BEARS, 1);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerB, BEARS, 1);
    }

    @Test
    public void cannotBeCastBeforeCombat() {
        setup(0);
        checkPlayableAbility("main phase", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void cannotBeCastAfterBlockersAreDeclared() {
        setup(0);
        checkPlayableAbility("after blockers", 2, PhaseStep.DECLARE_BLOCKERS, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_COMBAT);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:107] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("107", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
