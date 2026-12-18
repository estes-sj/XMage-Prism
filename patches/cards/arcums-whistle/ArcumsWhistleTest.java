package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ArcumsWhistleTest extends CardTestPlayerBase {
    private static final String CARD = "Arcum's Whistle";
    private static final String ABILITY = "{3}, {T}: Choose";
    private static final String LION = "Silvercoat Lion"; // mana value 2

    private void setup(int plainsForOpponent) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 5);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        if (plainsForOpponent > 0) {
            addCard(Zone.BATTLEFIELD, playerB, "Plains", plainsForOpponent);
        }
    }

    @Test
    public void unpaidTheCreatureAttacks() {
        setup(0);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, LION);

        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerA, 18);
        assertPermanentCount(playerB, LION, 1); // it attacked, so it is not destroyed
    }

    @Test
    public void paidTheCreatureDoesNotHaveTo() {
        setup(2);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, LION);
        setChoice(playerB, true);

        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerA, 20);
        assertPermanentCount(playerB, LION, 1);
        assertTappedCount("Plains", true, 2); // the opponent paid {2}
    }

    @Test
    public void declinedToPayTheCreatureAttacks() {
        setup(2);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, LION);
        setChoice(playerB, false);

        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerA, 18);
        assertPermanentCount(playerB, LION, 1);
    }

    @Test
    public void unpaidAndPreventedFromAttackingIsDestroyed() {
        setup(0);
        addCard(Zone.HAND, playerA, "Pressure Point"); // {1}{W}: tap target creature, draw a card
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, LION);
        castSpell(2, PhaseStep.BEGIN_COMBAT, playerA, "Pressure Point", LION);

        setStopAt(3, PhaseStep.UPKEEP);
        execute();
        assertLife(playerA, 20);
        assertGraveyardCount(playerB, LION, 1);
    }

    @Test
    public void aWallCannotBeChosen() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Wall of Wood");
        checkPlayableAbility("only a Wall", 2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, false);

        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test
    public void onlyBeforeAttackersAreDeclared() {
        setup(0);
        attack(2, playerB, LION);
        checkPlayableAbility("before", 2, PhaseStep.BEGIN_COMBAT, playerA, ABILITY, true);
        checkPlayableAbility("after", 2, PhaseStep.DECLARE_ATTACKERS, playerA, ABILITY, false);

        setStopAt(2, PhaseStep.DECLARE_ATTACKERS);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:311] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("311", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
