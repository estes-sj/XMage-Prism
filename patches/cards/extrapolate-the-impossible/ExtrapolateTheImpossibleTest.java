package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ExtrapolateTheImpossibleTest extends CardTestPlayerBase {
    private static final String CARD = "Extrapolate the Impossible";

    private void addToSideboard(TestPlayer player, String name) {
        mage.cards.Card card = mage.cards.repository.CardRepository.instance.findCards(name).get(0).createCard();
        currentGame.loadCards(java.util.Collections.singleton(card), player.getId());
        currentGame.setZone(card.getId(), Zone.OUTSIDE);
        player.getSideboard().add(card);
    }

    private void cast() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
    }

    @Test public void opponentPicksAndTheOtherStaysOutsideTheGame() {
        addToSideboard(playerA, "Grizzly Bears");
        addToSideboard(playerA, "Llanowar Elves");
        cast();
        setChoice(playerA, true);
        setChoice(playerA, "Grizzly Bears");
        setChoice(playerA, "Llanowar Elves");
        setChoice(playerB, "Llanowar Elves");
        execute();
        assertHandCount(playerA, "Llanowar Elves", 1);
        assertHandCount(playerA, "Grizzly Bears", 0);
        Assert.assertEquals(1, playerA.getSideboard().size());
        Assert.assertEquals("Grizzly Bears", playerA.getSideboard().getCards(currentGame).iterator().next().getName());
    }

    @Test public void onlyOneDistinctNameDoesNothing() {
        addToSideboard(playerA, "Grizzly Bears");
        addToSideboard(playerA, "Grizzly Bears");
        cast();
        execute();
        assertHandCount(playerA, 0);
        Assert.assertEquals(2, playerA.getSideboard().size());
    }

    @Test public void decliningDoesNothing() {
        addToSideboard(playerA, "Grizzly Bears");
        addToSideboard(playerA, "Llanowar Elves");
        cast();
        setChoice(playerA, false);
        execute();
        assertHandCount(playerA, 0);
        Assert.assertEquals(2, playerA.getSideboard().size());
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [FRA:55] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("FRA", info.getSetCode());
            Assert.assertEquals("55", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
