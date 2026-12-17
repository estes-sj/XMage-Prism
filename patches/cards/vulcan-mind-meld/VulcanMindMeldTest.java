package org.mage.test.cards.single.prism;

import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class VulcanMindMeldTest extends CardTestPlayerBase {
    private static final String CARD = "Vulcan Mind-Meld";

    private void setup() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.LIBRARY, playerA, "Mountain"); // top of A's library
        addCard(Zone.LIBRARY, playerB, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerB, "Forest"); // top of B's library
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, playerB);
    }

    @Test public void exilesOneOfYoursAndTwoOfTheirs() {
        setup();
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerA, "Mountain", 1);
        assertExileCount(playerB, "Forest", 1);
        assertExileCount(playerB, "Grizzly Bears", 1);
    }

    @Test public void youPlayTheirLand() {
        setup();
        playLand(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Forest");
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Forest", 1);
    }

    @Test public void anyManaPaysForTheirSpell() {
        setup();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Grizzly Bears"); // {1}{G} with Islands
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Island", 3);
    }

    @Test public void opponentPlaysYourLandOnTheirTurn() {
        setup();
        playLand(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Mountain");
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerB, "Mountain", 1);
        assertPermanentCount(playerA, "Mountain", 0);
    }

    @Test public void opponentCannotPlayCardsYouExiled() {
        setup();
        checkPlayableAbility("their cards are yours", 2, PhaseStep.PRECOMBAT_MAIN, playerB, "Play Forest", false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:88] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("88", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
