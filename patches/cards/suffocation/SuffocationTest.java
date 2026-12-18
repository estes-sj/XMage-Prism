package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SuffocationTest extends CardTestPlayerBase {
    private static final String CARD = "Suffocation";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
    }

    @Test
    public void redInstantDamageAllowsItAndHitsItsController() {
        setup();
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, CARD);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 17);
        assertLife(playerB, 16);
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void cannotCastBeforeAnyRedSpellDamagedYou() {
        setup();
        checkPlayableAbility("no damage yet", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void redSorceryCounts() {
        setup();
        addCard(Zone.HAND, playerB, "Fireball"); // red sorcery, {X}{R}
        addCard(Zone.BATTLEFIELD, playerB, "Mountain", 2);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Fireball", playerA);
        setChoice(playerB, "X=2");
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, CARD);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 18);
        assertLife(playerB, 16);
    }

    @Test
    public void nonRedSorceryDoesNotCount() {
        // Syphon Soul is a black sorcery: it damages each other player, but is not red
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.HAND, playerB, "Syphon Soul");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp", 3);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Syphon Soul");
        checkPlayableAbility("black sorcery", 2, PhaseStep.BEGIN_COMBAT, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 18);
    }

    @Test
    public void combatDamageDoesNotCount() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerB, "Raging Goblin");
        attack(2, playerB, "Raging Goblin");
        checkPlayableAbility("creature damage", 2, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 19);
    }

    @Test
    public void redSpellThatDamagedSomeoneElseDoesNotCount() {
        setup();
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerB);
        checkPlayableAbility("only B was hit", 2, PhaseStep.BEGIN_COMBAT, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 20);
    }

    @Test
    public void lastRedSpellDecidesWhoIsHit() {
        // B bolts A, then A bolts herself: the last red spell that damaged A was A's own
        setup();
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, "Lightning Bolt", playerA);
        castSpell(2, PhaseStep.POSTCOMBAT_MAIN, playerA, CARD);
        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertLife(playerA, 20 - 3 - 3 - 4);
        assertLife(playerB, 20);
    }

    @Test
    public void drawsAtTheNextUpkeep() {
        setup();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Plains", 5);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, CARD);
        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertHandCount(playerA, "Plains", 2); // upkeep draw plus the normal draw step
    }

    @Test
    public void damageDoesNotCarryToTheNextTurn() {
        setup();
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        checkPlayableAbility("next turn", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(3, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ALL:38] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ALL", info.getSetCode());
            Assert.assertEquals("38", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
