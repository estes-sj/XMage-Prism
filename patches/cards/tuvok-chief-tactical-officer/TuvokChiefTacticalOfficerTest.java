package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TuvokChiefTacticalOfficerTest extends CardTestPlayerBase {
    private static final String CARD = "Tuvok, Chief Tactical Officer";

    @Test public void reselectsAnAttackerOntoAPlaneswalker() {
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Jace Beleren");
        attack(1, playerA, "Grizzly Bears", playerB);
        castSpell(1, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        addTarget(playerA, "Grizzly Bears");
        addTarget(playerA, "Jace Beleren");
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerB, 20);
        assertCounterCount(playerB, "Jace Beleren", CounterType.LOYALTY, 1);
    }

    @Test public void reselectsUpToTwoAttackers() {
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Jace Beleren");
        attack(1, playerA, "Grizzly Bears", playerB);
        attack(1, playerA, "Hill Giant", playerB);
        castSpell(1, PhaseStep.DECLARE_ATTACKERS, playerA, CARD);
        addTarget(playerA, "Grizzly Bears^Hill Giant");
        addTarget(playerA, "Jace Beleren");
        addTarget(playerA, "Jace Beleren");
        setStopAt(1, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerB, 20);
        assertGraveyardCount(playerB, "Jace Beleren", 1);
    }

    @Test public void noTriggerOutsideTheDeclareAttackersStep() {
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, CARD);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertAbility(playerA, CARD, FlashAbility.getInstance(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:53] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("53", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
