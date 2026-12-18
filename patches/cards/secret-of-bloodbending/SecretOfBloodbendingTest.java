package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

/**
 * Secret of Bloodbending: control the opponent during their next combat phase, or their whole next turn if the
 * waterbend {10} was paid. The test framework can't act for a controlled player, so the tests check who controls whom.
 */
public class SecretOfBloodbendingTest extends CardTestPlayerBase {

    private static final String CARD = "Secret of Bloodbending";

    private void checkControl(String info, int turn, PhaseStep step, boolean controlled) {
        runCode(info, turn, step, playerA, (info1, player, game) -> {
            Assert.assertEquals(info, controlled, playerA.getPlayersUnderYourControl().contains(playerB.getId()));
            Assert.assertEquals(info, controlled ? playerA.getId() : playerB.getId(), playerB.getTurnControlledBy());
            Assert.assertEquals(info, !controlled, playerB.isGameUnderControl());
        });
    }

    // without the waterbend: only the combat phase of the opponent's next turn
    @Test
    public void controlsNextCombatPhaseOnly() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, playerB);
        setChoice(playerA, false); // no waterbend
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        checkExileCount("exiled", 1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, 1);

        checkControl("turn 1", 1, PhaseStep.END_TURN, false);
        checkControl("turn 2 main 1", 2, PhaseStep.PRECOMBAT_MAIN, false);
        checkControl("turn 2 begin combat", 2, PhaseStep.BEGIN_COMBAT, true);
        checkControl("turn 2 end of combat", 2, PhaseStep.END_COMBAT, true);
        checkControl("turn 2 main 2", 2, PhaseStep.POSTCOMBAT_MAIN, false);
        checkControl("turn 4 begin combat", 4, PhaseStep.BEGIN_COMBAT, false);

        setStrictChooseMode(true);
        setStopAt(4, PhaseStep.END_TURN);
        execute();
    }

    // with the waterbend {10} paid: the opponent's whole next turn
    @Test
    public void waterbendControlsNextTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 14);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, playerB);
        setChoice(playerA, true); // waterbend {10}
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);

        checkControl("turn 2 main 1", 2, PhaseStep.PRECOMBAT_MAIN, true);
        checkControl("turn 2 main 2", 2, PhaseStep.POSTCOMBAT_MAIN, true);
        checkControl("turn 3", 3, PhaseStep.PRECOMBAT_MAIN, false);

        setStrictChooseMode(true);
        setStopAt(3, PhaseStep.END_TURN);
        execute();

        assertExileCount(playerA, CARD, 1);
    }

    // a skipped combat phase doesn't count: the control waits for the next combat phase the opponent takes
    @Test
    public void skippedCombatWaits() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "False Peace"); // target player skips all combat phases of their next turn
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 1);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "False Peace", playerB);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, playerB);
        setChoice(playerA, false); // no waterbend
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);

        checkControl("turn 2 main 2", 2, PhaseStep.POSTCOMBAT_MAIN, false);
        checkControl("turn 4 main 1", 4, PhaseStep.PRECOMBAT_MAIN, false);
        checkControl("turn 4 begin combat", 4, PhaseStep.BEGIN_COMBAT, true);
        checkControl("turn 4 main 2", 4, PhaseStep.POSTCOMBAT_MAIN, false);

        setStrictChooseMode(true);
        setStopAt(4, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TLA:69] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TLA", info.getSetCode());
            Assert.assertEquals("69", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
