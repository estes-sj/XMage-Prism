package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class VirtualAssistantTest extends CardTestPlayerBase {
    private static final String CARD = "Virtual Assistant";
    private static final String TOKEN = "Robot Hero Token";
    private static final String REDUCTION = "Quantum Reduction"; // Teamwork 2 aura
    private static final String BEARS = "Grizzly Bears";

    @Test
    public void spellCastUsingTeamworkMakesARobot() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, REDUCTION);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, REDUCTION, BEARS);
        setChoice(playerA, true); // pay teamwork 2
        setChoice(playerA, CARD); // tap Virtual Assistant (power 3)
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertTapped(CARD, true);
        assertPermanentCount(playerA, TOKEN, 1);
        assertPowerToughness(playerA, TOKEN, 1, 1);
    }

    @Test
    public void sameSpellWithoutTeamworkDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, REDUCTION);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, REDUCTION, BEARS);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, REDUCTION, 1);
        assertPermanentCount(playerA, TOKEN, 0);
    }

    @Test
    public void spellWithoutTeamworkDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Shock");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertLife(playerB, 18);
        assertPermanentCount(playerA, TOKEN, 0);
    }

    @Test
    public void opponentsTeamworkSpellDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, REDUCTION);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerB, BEARS);

        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, REDUCTION, CARD);
        setChoice(playerB, true);
        setChoice(playerB, BEARS);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerB, REDUCTION, 1);
        assertPermanentCount(playerA, TOKEN, 0);
        assertPermanentCount(playerB, TOKEN, 0);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:643] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("643", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
