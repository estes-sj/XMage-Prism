package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

/**
 * Cryptic Spires: the two colors are circled as the game begins, for each copy in the library.
 */
public class CrypticSpiresTest extends CardTestPlayerBase {

    private static final String CARD = "Cryptic Spires";

    // the colors are asked before turn 1, for the copy in the library; it then makes either color, and only those
    @Test
    public void circledColorsMakeMana() {
        skipInitShuffling();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Wastes", 10);
        addCard(Zone.LIBRARY, playerA, CARD); // on top
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.HAND, playerA, "Giant Growth");
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        setChoice(playerA, "Red");
        setChoice(playerA, "Green");

        playLand(3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPermanentTapped("enters tapped", 3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, true, 1);

        castSpell(5, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, "Red");
        waitStackResolved(5, PhaseStep.PRECOMBAT_MAIN);
        castSpell(7, PhaseStep.PRECOMBAT_MAIN, playerA, "Giant Growth", "Grizzly Bears");
        setChoice(playerA, "Green");

        setStrictChooseMode(true);
        setStopAt(7, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 20 - 3);
        assertGraveyardCount(playerA, "Giant Growth", 1);
        assertPowerToughness(playerA, "Grizzly Bears", 5, 5);
    }

    // a color that was not circled can't be made
    @Test
    public void otherColorsCannotBeMade() {
        skipInitShuffling();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Wastes", 10);
        addCard(Zone.LIBRARY, playerA, CARD); // on top
        addCard(Zone.HAND, playerA, "Dark Ritual");
        setChoice(playerA, "Red");
        setChoice(playerA, "Green");

        playLand(3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPlayableAbility("no black", 5, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Dark Ritual", false);

        setStrictChooseMode(true);
        setStopAt(5, PhaseStep.END_TURN);
        execute();
    }

    // each player circles colors for their own copy
    @Test
    public void eachCopyHasItsOwnColors() {
        skipInitShuffling();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Wastes", 10);
        addCard(Zone.LIBRARY, playerA, CARD); // on top
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerB, "Wastes", 10);
        addCard(Zone.LIBRARY, playerB, CARD); // on top
        addCard(Zone.HAND, playerB, "Dark Ritual");
        setChoice(playerA, "Red");
        setChoice(playerA, "Green");
        setChoice(playerB, "Black");
        setChoice(playerB, "Blue");

        playLand(2, PhaseStep.PRECOMBAT_MAIN, playerB, CARD);
        castSpell(4, PhaseStep.PRECOMBAT_MAIN, playerB, "Dark Ritual");
        setChoice(playerB, "Black");

        setStrictChooseMode(true);
        setStopAt(4, PhaseStep.END_TURN);
        execute();

        assertGraveyardCount(playerB, "Dark Ritual", 1);
    }

    // the circled colors are copiable: a land that becomes a copy of Cryptic Spires makes the same colors
    @Test
    public void copyMakesTheCircledColors() {
        skipInitShuffling();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Wastes", 10);
        addCard(Zone.LIBRARY, playerA, CARD); // on top
        addCard(Zone.BATTLEFIELD, playerA, "Thespian's Stage"); // {2}, {T}: becomes a copy of target land
        addCard(Zone.BATTLEFIELD, playerA, "Wastes", 2);
        addCard(Zone.HAND, playerA, "Lightning Bolt", 2);
        setChoice(playerA, "Red");
        setChoice(playerA, "Green");

        playLand(3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        activateAbility(3, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}", CARD);
        waitStackResolved(3, PhaseStep.PRECOMBAT_MAIN);
        checkPermanentCount("stage is a copy", 3, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, 2);

        // only the two Spires make red
        castSpell(5, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, "Red");
        waitStackResolved(5, PhaseStep.PRECOMBAT_MAIN);
        castSpell(5, PhaseStep.PRECOMBAT_MAIN, playerA, "Lightning Bolt", playerB);
        setChoice(playerA, "Red");

        setStrictChooseMode(true);
        setStopAt(5, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 20 - 3 - 3);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [2X2:332] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("2X2", info.getSetCode());
            Assert.assertEquals("332", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
