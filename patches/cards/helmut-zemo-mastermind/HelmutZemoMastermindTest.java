package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class HelmutZemoMastermindTest extends CardTestPlayerBase {
    private static final String CARD = "Helmut Zemo, Mastermind";
    private static final String BOLT = "Lightning Bolt";

    private void attackWith(String spellName, int lands) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, spellName);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", lands);
        addCard(Zone.BATTLEFIELD, playerA, "Island", lands);
        attack(1, playerA, CARD);
    }

    @Test public void castsSpellFromGraveyardExilesItAndGrowsHelmut() {
        attackWith(BOLT, 1);
        addTarget(playerA, BOLT);
        setChoice(playerA, true);
        addTarget(playerA, playerB);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 3 - 3); // bolt + 3 power attack after the counter
        assertExileCount(playerA, BOLT, 1);
        assertGraveyardCount(playerA, BOLT, 0);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 1);
        assertPowerToughness(playerA, CARD, 3, 3);
    }

    @Test public void mayDecline() {
        attackWith(BOLT, 1);
        addTarget(playerA, BOLT);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, BOLT, 1);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 0);
        assertLife(playerB, 20 - 2);
    }

    @Test public void manaValueAboveHisPowerCantBeTargeted() {
        attackWith("Divination", 2); // mana value 3 > power 2: no target, no trigger
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, "Divination", 1);
        assertLife(playerB, 20 - 2);
    }

    @Test public void biggerPowerAllowsBiggerSpell() {
        attackWith("Divination", 2);
        addCounters(1, PhaseStep.UPKEEP, playerA, CARD, CounterType.P1P1, 1);
        addTarget(playerA, "Divination");
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertExileCount(playerA, "Divination", 1);
        assertHandCount(playerA, 2);
        assertCounterCount(playerA, CARD, CounterType.P1P1, 2);
    }

    @Test public void creatureCardsAndOpponentsGraveyardAreNotTargets() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, "Memnite");
        addCard(Zone.GRAVEYARD, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        attack(1, playerA, CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BOLT, 1);
        assertGraveyardCount(playerA, "Memnite", 1);
        assertLife(playerB, 20 - 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:32] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("32", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
