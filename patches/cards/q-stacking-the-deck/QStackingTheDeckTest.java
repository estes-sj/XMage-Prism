package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class QStackingTheDeckTest extends CardTestPlayerBase {
    private static final String CARD = "Q, Stacking the Deck";
    private static final String GOBLIN = "Raging Goblin";
    private static final String ABILITY = "Exile a card from your hand";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 5);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, GOBLIN, 5);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
    }

    @Test public void exiledCardGainsAnAbilityToCopyAndCastIt() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        setChoice(playerA, "Mountain"); // card exiled from hand
        setChoice(playerA, true); // cast the copy
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertExileCount(playerA, GOBLIN, 1); // the original stays exiled
        assertExileCount(playerA, "Mountain", 1);
        assertPermanentCount(playerA, GOBLIN, 1);
    }

    @Test public void canBeUsedAgainEachTurnWhileExiled() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        setChoice(playerA, "Mountain");
        setChoice(playerA, true);
        addCard(Zone.HAND, playerA, "Plains");
        activateAbility(3, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY);
        setChoice(playerA, "Plains");
        setChoice(playerA, true);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, GOBLIN, 2);
    }

    @Test public void notDuringAnOpponentsTurn() {
        setup();
        checkPlayableAbility("not on their turn", 2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void onlyLandsInLibraryExilesThemAllAndGrantsNothing() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerA, "Forest", 2);
        assertLibraryCount(playerA, 0);
    }

    @Test public void landsAboveTheNonlandAreExiledToo() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Forest", 2);
        addCard(Zone.LIBRARY, playerA, GOBLIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        // shuffled: the Goblin and the Forests above it are exiled, the Forests below it stay
        assertExileCount(playerA, GOBLIN, 1);
        Assert.assertEquals(2, currentGame.getExile().getAllCards(currentGame).stream()
                .filter(c -> c.getName().equals("Forest")).count()
                + currentGame.getPlayer(playerA.getId()).getLibrary().size());
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:165] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("165", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
