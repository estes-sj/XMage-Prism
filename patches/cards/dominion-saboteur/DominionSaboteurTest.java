package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class DominionSaboteurTest extends CardTestPlayerBase {
    private static final String CARD = "Dominion Saboteur";

    @Test
    public void copiesCreatureWithItsCounters() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        addCounters(1, PhaseStep.UPKEEP, playerB, "Runeclaw Bear", CounterType.P1P1, 2);
        addCounters(1, PhaseStep.UPKEEP, playerB, "Runeclaw Bear", CounterType.SHIELD, 1);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Runeclaw Bear");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Runeclaw Bear", 1);
        assertPermanentCount(playerA, CARD, 0);
        // 2/2 copy with two +1/+1 counters
        assertPowerToughness(playerA, "Runeclaw Bear", 4, 4);
        assertCounterCount(playerA, "Runeclaw Bear", CounterType.P1P1, 2);
        assertCounterCount(playerA, "Runeclaw Bear", CounterType.SHIELD, 1);
        // the original keeps its counters
        assertCounterCount(playerB, "Runeclaw Bear", CounterType.P1P1, 2);
    }

    @Test
    public void copyIsNotLegendary() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Isamaru, Hound of Konda");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Isamaru, Hound of Konda");
        runCode("copy is not legendary", 1, PhaseStep.BEGIN_COMBAT, playerA, (info, player, game) -> {
            Assert.assertTrue(game.getBattlefield().getAllActivePermanents(player.getId()).stream()
                    .anyMatch(p -> p.getName().equals("Isamaru, Hound of Konda") && !p.isLegendary(game)));
        });
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Isamaru, Hound of Konda", 1);
        assertPermanentCount(playerB, "Isamaru, Hound of Konda", 1);
    }

    @Test
    public void canCopyAnArtifact() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Sol Ring");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Sol Ring");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Sol Ring", 1);
    }

    @Test
    public void mayDecline() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPowerToughness(playerA, CARD, 3, 3);
    }

    @Test
    public void copiesNoCountersWhenNoneOnTarget() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, true);
        setChoice(playerA, "Runeclaw Bear");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPowerToughness(playerA, "Runeclaw Bear", 2, 2);
        assertCounterCount(playerA, "Runeclaw Bear", CounterType.P1P1, 0);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:54] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("54", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
