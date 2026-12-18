package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SilhouetteTest extends CardTestPlayerBase {
    private static final String CARD = "Silhouette";
    private static final String BEARS = "Grizzly Bears"; // 2/2
    private static final String GIANT = "Hill Giant"; // 3/3
    private static final String BOLT = "Lightning Bolt";
    private static final String SORCERER = "Prodigal Sorcerer"; // {T}: 1 damage to any target

    private void protectBears() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, BEARS);
    }

    @Test
    public void preventsDamageFromASpellThatTargetsIt() {
        protectBears();
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerB, BOLT, BEARS);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerB, BOLT, 1);
        assertPermanentCount(playerA, BEARS, 1);
        Assert.assertEquals(0, getPermanent(BEARS).getDamage());
    }

    @Test
    public void withoutItTheSameBoltKills() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerB, BOLT, BEARS);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void preventsDamageFromAnAbilityThatTargetsIt() {
        protectBears();
        addCard(Zone.BATTLEFIELD, playerB, SORCERER);
        activateAbility(1, PhaseStep.BEGIN_COMBAT, playerB, "{T}: ", BEARS);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertTapped(SORCERER, true);
        Assert.assertEquals(0, getPermanent(BEARS).getDamage());
    }

    @Test
    public void theSameAbilityDamagesAnUnprotectedCreature() {
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, SORCERER);
        activateAbility(1, PhaseStep.BEGIN_COMBAT, playerB, "{T}: ", BEARS);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        Assert.assertEquals(1, getPermanent(BEARS).getDamage());
    }

    @Test
    public void doesNotStopDamageFromASpellThatDoesNotTargetIt() {
        protectBears();
        addCard(Zone.HAND, playerA, "Pyroclasm"); // 2 damage to each creature, no target
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Pyroclasm");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void onlyTheChosenCreatureIsProtected() {
        protectBears();
        addCard(Zone.BATTLEFIELD, playerA, GIANT);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerB, BOLT, GIANT);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, GIANT, 1);
        assertPermanentCount(playerA, BEARS, 1);
    }

    @Test
    public void doesNotStopCombatDamage() {
        protectBears();
        addCard(Zone.BATTLEFIELD, playerB, GIANT);
        attack(1, playerA, BEARS);
        block(1, playerB, GIANT, BEARS);

        setStopAt(1, PhaseStep.END_COMBAT);
        execute();

        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void endsAtEndOfTurn() {
        protectBears();
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);

        setStopAt(2, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEG:77] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEG", info.getSetCode());
            Assert.assertEquals("77", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
