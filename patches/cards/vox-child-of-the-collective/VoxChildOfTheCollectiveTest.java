package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class VoxChildOfTheCollectiveTest extends CardTestPlayerBase {
    private static final String CARD = "Vox, Child of the Collective";

    @Test public void firstMainPhaseGivesTheNextArtifactCreatureUndaunted() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 1);
        addCard(Zone.HAND, playerA, "Cybernetic Specialist", 2);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cybernetic Specialist");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        // the second one has no undaunted: one Island is not enough any more (nor would two be)
        checkPlayableAbility("second costs full", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Cybernetic Specialist", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Cybernetic Specialist", 1);
    }

    @Test public void entersAndGivesTheNextSpacecraftUndaunted() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Class-F Shuttlecraft");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 7);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN, playerA);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Class-F Shuttlecraft");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Class-F Shuttlecraft", 1);
        assertTappedCount("Island", true, 7);
    }

    @Test public void withoutVoxNoReduction() {
        addCard(Zone.BATTLEFIELD, playerA, "Island", 1);
        addCard(Zone.HAND, playerA, "Cybernetic Specialist");
        checkPlayableAbility("full cost", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Cybernetic Specialist", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:54] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("54", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
