package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BrazenBluffTest extends CardTestPlayerBase {
    private static final String CARD = "Brazen Bluff";

    private void boltOnTurnTwo() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Shock"); // the noncreature spell cast for free
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", playerA);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Lightning Bolt", "Lightning Bolt");
    }

    @Test public void opponentExilesItsSpell() {
        boltOnTurnTwo();
        setChoice(playerB, true);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerB, "Lightning Bolt", 1);
        assertLife(playerA, 20);
        assertHandCount(playerA, "Shock", 1);
    }

    @Test public void opponentDeclinesAndYouCastForFree() {
        boltOnTurnTwo();
        setChoice(playerB, false);
        setChoice(playerA, true);   // cast a spell this way
        addTarget(playerA, playerB);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
        assertLife(playerA, 17);
        assertLife(playerB, 18);
        assertGraveyardCount(playerA, "Shock", 1);
    }

    @Test public void youMayDeclineTheFreeSpell() {
        boltOnTurnTwo();
        setChoice(playerB, false);
        setChoice(playerA, false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertHandCount(playerA, "Shock", 1);
    }

    @Test public void cannotTargetCreatureSpell() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Forest", 2);
        addCard(Zone.HAND, playerB, "Grizzly Bears");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Grizzly Bears");
        checkPlayableAbility("creature spell", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void cannotTargetYourOwnSpell() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        checkPlayableAbility("own spell", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:140] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("140", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
