package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class OgreEnforcerTest extends CardTestPlayerBase {
    private static final String CARD = "Ogre Enforcer";
    private static final String BOLT = "Lightning Bolt";

    @Test
    public void twoSourcesTogetherDoNotKillIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, BOLT, 2);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, CARD);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, CARD);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerB, BOLT, 2);
        assertPermanentCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
    }

    @Test
    public void oneLethalSourceKillsIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Blaze");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 5);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Blaze", CARD);
        setChoice(playerB, "X=4");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void lessThanLethalFromOneSourceAndMoreFromAnotherStillSurvives() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.HAND, playerB, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, CARD);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Shock", CARD);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test
    public void twoBlockersCannotTeamUp() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        attack(1, playerA, CARD);
        block(1, playerB, "Grizzly Bears", CARD);
        block(1, playerB, "Runeclaw Bear", CARD);

        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
        assertGraveyardCount(playerB, "Runeclaw Bear", 1);
    }

    @Test
    public void deathtouchDamageIsLethalFromOneSource() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Typhoid Rats");
        attack(2, playerB, "Typhoid Rats");
        block(2, playerA, CARD, "Typhoid Rats");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void zeroToughnessStillDies() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Dismember");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp", 3);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Dismember", CARD);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void destroyEffectsStillWork() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Terror");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp", 2);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Terror", CARD);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [VIS:89] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("VIS", info.getSetCode());
            Assert.assertEquals("89", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
