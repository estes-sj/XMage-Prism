package org.mage.test.cards.single.prism;

import mage.abilities.keyword.MenaceAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class KurokiThiefOfTalentsTest extends CardTestPlayerBase {
    private static final String CARD = "Kuroki, Thief of Talents";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        addCard(Zone.LIBRARY, playerB, "Mountain", 4); // the four cards drawn are known
    }

    @Test
    public void hasMenace() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertAbility(playerA, CARD, new MenaceAbility(false), true);
    }

    @Test
    public void opponentDrawsAndYouCastFromTheirHandForFree() {
        setup();
        setChoice(playerB, true); // draw four
        setChoice(playerA, true); // cast the Bolt
        addTarget(playerA, playerB); // Lightning Bolt target
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
        assertLife(playerB, 17);
        assertHandCount(playerB, 4);
        assertPowerToughness(playerA, CARD, 4, 4);
    }

    @Test
    public void youMayDeclineToCast() {
        setup();
        setChoice(playerB, true);
        setChoice(playerA, false);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertHandCount(playerB, "Lightning Bolt", 1);
        assertHandCount(playerB, 5);
        assertLife(playerB, 20);
        assertPowerToughness(playerA, CARD, 4, 4);
    }

    @Test
    public void opponentDeclinesAndKurokiGrows() {
        setup();
        setChoice(playerB, false);
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertHandCount(playerB, 1); // nothing was drawn
        assertLife(playerB, 20);
        assertPowerToughness(playerA, CARD, 6, 6);
        assertCounterCount(playerA, CARD, mage.counters.CounterType.P1P1, 2);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:15] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("15", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
