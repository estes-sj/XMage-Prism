package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BackdraftTest extends CardTestPlayerBase {
    private static final String CARD = "Backdraft";
    private static final String BLAZE = "Blaze"; // sorcery, {X}{R}: X damage to any target
    private static final String AXE = "Lava Axe"; // sorcery, {4}{R}: 5 damage to target player
    private static final String BOLT = "Lightning Bolt";

    private void backdraftAfter(int x) {
        addCard(Zone.HAND, playerA, BLAZE);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", x + 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BLAZE, playerB);
        setChoice(playerA, "X=" + x);
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerA, CARD);
    }

    @Test
    public void dealsHalfTheDamageToTheCaster() {
        backdraftAfter(4);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 16);
        assertLife(playerA, 18);
    }

    @Test
    public void roundsDown() {
        backdraftAfter(5);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 15);
        assertLife(playerA, 18);
    }

    @Test
    public void oneDamageIsHalfARoundedDownToNothing() {
        backdraftAfter(1);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 19);
        assertLife(playerA, 20);
    }

    @Test
    public void anInstantIsNotASorcery() {
        addCard(Zone.HAND, playerA, BOLT);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerA, CARD);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 17);
        assertLife(playerA, 20);
    }

    @Test
    public void noSorceryCastMeansNoDamage() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerA, CARD);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerA, CARD, 1);
        assertLife(playerA, 20);
        assertLife(playerB, 20);
    }

    @Test
    public void youChooseWhichOfSeveralSorceries() {
        addCard(Zone.HAND, playerA, BLAZE);
        addCard(Zone.HAND, playerA, AXE);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 10);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BLAZE, playerB);
        setChoice(playerA, "X=2");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, AXE, playerB);
        castSpell(1, PhaseStep.END_TURN, playerA, CARD);
        setChoice(playerA, AXE);

        setStopAt(2, PhaseStep.UPKEEP);
        execute();

        assertLife(playerB, 13);
        assertLife(playerA, 18); // half of Lava Axe's 5
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEG:132] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEG", info.getSetCode());
            Assert.assertEquals("132", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
