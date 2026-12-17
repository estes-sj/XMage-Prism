package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class QuantumReductionTest extends CardTestPlayerBase {
    private static final String CARD = "Quantum Reduction";
    private static final String ANGEL = "Serra Angel"; // 4/4 flying, vigilance
    private static final String BEARS = "Grizzly Bears";

    @Test
    public void sorcerySpeedWithoutTeamwork() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, ANGEL);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, ANGEL);
        setChoice(playerA, false); // don't pay teamwork
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, CARD, 1);
        assertTapped(BEARS, false);
        assertPowerToughness(playerB, ANGEL, -1, 4);
        assertAbility(playerB, ANGEL, FlyingAbility.getInstance(), false);
    }

    @Test
    public void flashWhenCastUsingTeamwork() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, ANGEL);

        attack(2, playerB, ANGEL);
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD, ANGEL);
        setChoice(playerA, true); // pay teamwork 2
        setChoice(playerA, BEARS);
        setStopAt(2, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, CARD, 1);
        assertTapped(BEARS, true);
        assertPowerToughness(playerB, ANGEL, -1, 4);
        assertLife(playerA, 20);
    }

    @Test
    public void noFlashWithoutTeamwork() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, ANGEL);

        attack(2, playerB, ANGEL);
        castSpell(2, PhaseStep.DECLARE_ATTACKERS, playerA, CARD, ANGEL);
        setChoice(playerA, false); // don't pay teamwork, so the cast is illegal at this time
        setStopAt(2, PhaseStep.END_COMBAT);
        try {
            execute();
            Assert.fail("the cast should be refused at instant speed without teamwork");
        } catch (AssertionError e) {
            if (!e.getMessage().contains("Can't find ability to activate command: Cast " + CARD)) {
                throw e;
            }
        }

        assertHandCount(playerA, CARD, 1);
        assertPowerToughness(playerB, ANGEL, 4, 4);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:635] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("635", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
