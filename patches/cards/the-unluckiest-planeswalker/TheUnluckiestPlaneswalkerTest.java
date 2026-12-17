package org.mage.test.cards.single.prism;

import mage.cards.decks.Deck;
import mage.cards.repository.CardRepository;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.game.permanent.Permanent;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheUnluckiestPlaneswalkerTest extends CardTestPlayerBase {
    private static final String CARD = "The Unluckiest Planeswalker";
    private static final String CURSE = "Curse of the Pierced Heart"; // {1}{R} Aura, enchant player

    @Test public void plusOneManaCastingAnAuraMakesAGremlin() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 1);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.HAND, playerA, "Pacifism"); // {1}{W}
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "+1: Add one mana of any color");
        setChoice(playerA, "White");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Pacifism", "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Pacifism", 1);
        assertPermanentCount(playerA, "Gremlin Token", 1);
        assertPowerToughness(playerA, "Gremlin Token", 1, 1);
        assertCounterCount(playerA, CARD, mage.counters.CounterType.LOYALTY, 5);
    }

    @Test public void plusOneManaSpentOnANonAuraMakesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        addCard(Zone.HAND, playerA, "Grizzly Bears"); // {1}{G}
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "+1: Add one mana of any color");
        setChoice(playerA, "Green");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Gremlin Token", 0);
    }

    @Test public void minusThreeDiscardsDrawsTwiceTheAurasAndMovesCursesToAnOpponent() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Plains", 10);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        addCard(Zone.HAND, playerA, "Holy Strength"); // {W} Aura on a creature: counts as an Aura, stays put
        addCard(Zone.HAND, playerA, CURSE);
        addCard(Zone.HAND, playerA, "Silvercoat Lion", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Holy Strength", "Grizzly Bears");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CURSE, playerA);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "-3: Discard your hand");
        addTarget(playerA, playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        // the hand (2 Lions) went to the graveyard, then twice the Auras A controls: Curse + Holy Strength = 4 cards
        assertGraveyardCount(playerA, "Silvercoat Lion", 2);
        assertHandCount(playerA, 4);
        assertCounterCount(playerA, CARD, mage.counters.CounterType.LOYALTY, 1);
        Permanent curse = getPermanent(CURSE, playerA);
        Assert.assertNotNull(curse);
        Assert.assertTrue("the Curse is attached to the opponent", curse.isAttachedTo(playerB.getId()));
        Assert.assertFalse("and no longer to its controller", curse.isAttachedTo(playerA.getId()));
        assertPermanentCount(playerA, "Holy Strength", 1);
    }

    @Test public void minusThreeLeavesACurseOnYouWhenNoOpponentCanHaveIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, CURSE);
        addCard(Zone.BATTLEFIELD, playerB, "Plains", 3);
        addCard(Zone.HAND, playerB, "Teferi's Protection"); // protection from everything until their next turn
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Teferi's Protection");
        castSpell(3, PhaseStep.PRECOMBAT_MAIN, playerA, CURSE, playerA);
        waitStackResolved(3, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(3, PhaseStep.PRECOMBAT_MAIN, playerA, "-3: Discard your hand");
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        Permanent curse = getPermanent(CURSE, playerA);
        Assert.assertNotNull(curse);
        Assert.assertTrue("the Curse stays on its controller", curse.isAttachedTo(playerA.getId()));
    }

    @Test public void minusThreeWithNoAurasDrawsNothing() {
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Plains", 10);
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Silvercoat Lion", 2);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "-3: Discard your hand");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Silvercoat Lion", 2);
        assertHandCount(playerA, 0);
    }

    private boolean commanderDeckIsLegal(String lastCard) {
        Deck deck = new Deck();
        add(deck, "Mountain", 90, false);
        add(deck, "Forest", 4, false); // off-color basic lands
        for (String aura : new String[]{"Pacifism", "Claustrophobia", "Rancor", "Arrest"}) { // off-color Auras
            add(deck, aura, 1, false);
        }
        add(deck, lastCard, 1, false);
        add(deck, CARD, 1, true);
        return new mage.deck.Commander().validate(deck);
    }

    private void add(Deck deck, String name, int amount, boolean sideboard) {
        for (int i = 0; i < amount; i++) {
            mage.cards.Card card = CardRepository.instance.findCard(name).createCard();
            (sideboard ? deck.getSideboard() : deck.getCards()).add(card);
        }
    }

    @Test public void rulebreakerAllowsOffColorAurasAndBasicLands() {
        Assert.assertTrue("off-color Auras and basic lands are legal", commanderDeckIsLegal("Faith's Fetters"));
    }

    @Test public void rulebreakerDoesNotAllowAnOffColorNonAura() {
        Assert.assertFalse("an off-color non-Aura is not legal", commanderDeckIsLegal("Llanowar Elves"));
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:26] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("26", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
