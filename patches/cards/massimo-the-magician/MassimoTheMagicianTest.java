package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MassimoTheMagicianTest extends CardTestPlayerBase {
    private static final String CARD = "Massimo, the Magician";

    @Test public void anotherCreatureExilesTheCardAndCastsACopyOnCombatDamage() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        addTarget(playerA, "Lightning Bolt");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(3, playerA, "Grizzly Bears");
        setChoice(playerA, true);
        addTarget(playerA, playerB);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertExileCount(playerA, "Lightning Bolt", 1);
        assertGraveyardCount(playerA, "Lightning Bolt", 0);
        assertLife(playerB, 20 - 2 - 3);
    }

    @Test public void cardWithOtherManaValueIsNotExiled() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        addCard(Zone.GRAVEYARD, playerA, "Counterspell");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        attack(3, playerA, "Grizzly Bears");
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Counterspell", 1);
        assertExileCount(playerA, 0);
        assertLife(playerB, 20 - 2);
    }

    @Test public void massimoItselfCanGainTheAbility() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.GRAVEYARD, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Lightning Bolt");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(3, playerA, CARD);
        setChoice(playerA, true);
        addTarget(playerA, playerB);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertExileCount(playerA, "Lightning Bolt", 1);
        assertLife(playerB, 20 - 3 - 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:45] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("45", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
