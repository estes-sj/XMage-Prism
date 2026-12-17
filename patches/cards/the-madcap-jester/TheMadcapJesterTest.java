package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheMadcapJesterTest extends CardTestPlayerBase {
    private static final String CARD = "The Madcap Jester";

    private void setup() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp"); // Lightning Bolt needs {R}: any mana type
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerB, "Mountain", 5);
        addCard(Zone.LIBRARY, playerB, "Lightning Bolt"); // last added is on top
    }

    @Test public void attackExilesAndLetsYouPlayWithAnyMana() {
        setup();
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 14); // 3 combat + 3 from the exiled Bolt, paid with a Swamp
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
        assertExileCount(playerB, 0);
    }

    @Test public void stillPlayableOnYourNextTurn() {
        setup();
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 14);
        assertGraveyardCount(playerB, "Lightning Bolt", 1);
    }

    @Test public void decliningLeavesTheCardsUnplayable() {
        setup();
        attack(1, playerA, CARD);
        setChoice(playerA, false);
        checkPlayableAbility("no permission", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Lightning Bolt", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertExileCount(playerB, "Lightning Bolt", 1);
        assertLife(playerB, 17);
    }

    @Test public void notPlayableAfterYourNextTurnEnds() {
        setup();
        attack(1, playerA, CARD);
        setChoice(playerA, true);
        checkPlayableAbility("expired", 5, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Lightning Bolt", false);
        setStopAt(5, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerB, "Lightning Bolt", 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:44] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("44", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
