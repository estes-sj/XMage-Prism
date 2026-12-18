package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class NorthStarTest extends CardTestPlayerBase {
    private static final String CARD = "North Star";
    private static final String ABILITY = "{4}, {T}: For one spell";
    private static final String BOLT = "Lightning Bolt";

    private void setup(int forests) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", forests);
        addCard(Zone.HAND, playerA, BOLT, 2);
    }

    @Test
    public void greenManaPaysForARedSpell() {
        setup(5);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 17);
        assertGraveyardCount(playerA, BOLT, 1);
    }

    @Test
    public void withoutTheAbilityTheColorIsStillNeeded() {
        setup(5);
        checkPlayableAbility("no red mana", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + BOLT, false);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 20);
    }

    @Test
    public void onlyForOneSpell() {
        setup(6);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        checkPlayableAbility("second spell needs red", 1, PhaseStep.BEGIN_COMBAT, playerA, "Cast " + BOLT, false);

        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 17);
        assertHandCount(playerA, BOLT, 1);
    }

    @Test
    public void lastsOnlyThisTurn() {
        setup(5);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        checkPlayableAbility("this turn", 1, PhaseStep.BEGIN_COMBAT, playerA, "Cast " + BOLT, true);
        checkPlayableAbility("next turn", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + BOLT, false);

        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertHandCount(playerA, BOLT, 2);
    }

    @Test
    public void onlyThePlayerWhoActivatedGetsIt() {
        setup(5);
        addCard(Zone.BATTLEFIELD, playerB, "Forest", 1);
        addCard(Zone.HAND, playerB, BOLT);
        activateAbility(1, PhaseStep.UPKEEP, playerA, ABILITY);
        checkPlayableAbility("opponent", 1, PhaseStep.UPKEEP, playerB, "Cast " + BOLT, false);

        setStopAt(1, PhaseStep.DRAW);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEG:288] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEG", info.getSetCode());
            Assert.assertEquals("288", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
