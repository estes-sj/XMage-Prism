package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class EquinoxTest extends CardTestPlayerBase {
    private static final String CARD = "Equinox";
    private static final String ABILITY = "{T}: Counter target spell if it would destroy a land you control";

    /** Player A enchants a Forest with Equinox on turn 1; the Forest stays untapped for turn 2. */
    private void equinoxOnForest() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Swamp");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Forest");
    }

    private void counter(String spell) {
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, spell, spell, StackClause.WHILE_ON_STACK);
    }

    @Test
    public void countersASpellThatDestroysMyLand() {
        equinoxOnForest();
        addCard(Zone.HAND, playerB, "Stone Rain");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 3);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Stone Rain", "Swamp");
        counter("Stone Rain");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Swamp", 1);
        assertGraveyardCount(playerB, "Stone Rain", 1);
        assertTapped("Forest", true);
    }

    @Test
    public void doesNotCounterASpellThatDestroysAnotherPlayersLand() {
        equinoxOnForest();
        addCard(Zone.HAND, playerB, "Stone Rain");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Island");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Stone Rain", "Island");
        counter("Stone Rain");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerB, "Island", 0); // it resolved: the ability can target it but does nothing
        assertTapped("Forest", true);
    }

    @Test
    public void doesNotCounterASpellThatDestroysACreature() {
        equinoxOnForest();
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.HAND, playerB, "Terror");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp", 2);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Terror", "Grizzly Bears");
        counter("Terror");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
    }

    @Test
    public void countersADestroyAllThatTakesMyLand() {
        equinoxOnForest();
        addCard(Zone.HAND, playerB, "Armageddon");
        addCard(Zone.BATTLEFIELD, playerB, "Plains", 4);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Armageddon");
        counter("Armageddon");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Swamp", 1);
        assertPermanentCount(playerB, "Plains", 4);
        assertGraveyardCount(playerB, "Armageddon", 1);
    }

    @Test
    public void doesNotCounterADestroyAllThatMissesMyLands() {
        equinoxOnForest();
        addCard(Zone.HAND, playerB, "Wrath of God");
        addCard(Zone.BATTLEFIELD, playerB, "Plains", 4);
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Wrath of God");
        counter("Wrath of God");

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertGraveyardCount(playerB, "Hill Giant", 1);
        assertPermanentCount(playerA, "Swamp", 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEG:13] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEG", info.getSetCode());
            Assert.assertEquals("13", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
