package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GlavaFiveAdventsMageTest extends CardTestPlayerBase {
    private static final String CARD = "Glava, Five-Advents Mage";
    private static final String ENDLESS = "Endless One"; // {X}, enters with X +1/+1 counters
    private static final String PINNACLE = "Helix Pinnacle"; // {X}: put X tower counters

    @Test public void permanentSpellXBecomesFive() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        addCard(Zone.HAND, playerA, ENDLESS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, ENDLESS);
        setChoice(playerA, "X=1");
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, ENDLESS, CounterType.P1P1, 5);
    }

    @Test public void declineKeepsX() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        addCard(Zone.HAND, playerA, ENDLESS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, ENDLESS);
        setChoice(playerA, "X=1");
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, ENDLESS, CounterType.P1P1, 1);
    }

    @Test public void activatedAbilityXBecomesFive() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, PINNACLE);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}: Put X tower counters");
        setChoice(playerA, "X=1");
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, PINNACLE, CounterType.TOWER, 5);
    }

    @Test public void onlyOnceEachTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, PINNACLE);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, ENDLESS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, ENDLESS);
        setChoice(playerA, "X=1");
        setChoice(playerA, true);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{X}: Put X tower counters");
        setChoice(playerA, "X=1");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertCounterCount(playerA, ENDLESS, CounterType.P1P1, 5);
        assertCounterCount(playerA, PINNACLE, CounterType.TOWER, 1);
    }

    @Test public void nonpermanentSpellDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Blaze"); // {X}{R}: X damage to any target
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Blaze", playerB);
        setChoice(playerA, "X=1");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 19);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:29] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("29", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
