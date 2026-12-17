package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheWrathOfKhanTest extends CardTestPlayerBase {
    private static final String CARD = "The Wrath of Khan";

    @Test public void damagesThenStealsAtCombat() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Wall of Stone");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPermanentCount("not yet stolen", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Wall of Stone", 0);
        checkPermanentCount("stolen at combat", 1, PhaseStep.DECLARE_ATTACKERS, playerA, "Wall of Stone", 1);
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
        assertDamageReceived(playerA, "Wall of Stone", 4);
    }

    @Test public void aCreatureThatDiesIsNotStolen() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerB, "Grizzly Bears", 1);
    }

    @Test public void theStolenCreatureGoesBackAtEndOfTurnAndChapterThreeSacrifices() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Wall of Stone");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPermanentCount("stolen", 1, PhaseStep.DECLARE_ATTACKERS, playerA, "Wall of Stone", 1);
        setChoice(playerA, true);
        setChoice(playerA, "Forest");
        setStopAt(5, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerB, "Wall of Stone", 1);
        assertGraveyardCount(playerA, CARD, 1);
        assertExileCount(playerA, "Forest", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:181] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("181", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
