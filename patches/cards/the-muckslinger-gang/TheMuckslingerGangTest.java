package org.mage.test.cards.single.prism;

import mage.cards.Card;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.game.Game;
import mage.game.stack.Spell;
import mage.players.Player;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheMuckslingerGangTest extends CardTestPlayerBase {
    private static final String CARD = "The Muckslinger Gang";
    private static final String BEARS = "Grizzly Bears";

    private static void assertCardPT(Game game, Player owner, Zone zone, String name, int power, int toughness) {
        Card card = (zone == Zone.HAND ? owner.getHand().getCards(game) : owner.getGraveyard().getCards(game))
                .stream().filter(c -> c.getName().equals(name)).findFirst().orElse(null);
        Assert.assertNotNull(name + " in " + zone, card);
        Assert.assertEquals(name + " power in " + zone, power, card.getPower().getValue());
        Assert.assertEquals(name + " toughness in " + zone, toughness, card.getToughness().getValue());
    }

    @Test public void cardsInHandAndGraveyardGetThePlusAndItNeverStacks() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, "Hill Giant");
        runCode("boosted on turn 1", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) -> {
            assertCardPT(game, player, Zone.HAND, BEARS, 5, 5);
            assertCardPT(game, player, Zone.GRAVEYARD, "Hill Giant", 6, 6);
        });
        runCode("still the same on turn 3", 3, PhaseStep.POSTCOMBAT_MAIN, playerA, (info, player, game) -> {
            assertCardPT(game, player, Zone.HAND, BEARS, 5, 5);
            assertCardPT(game, player, Zone.GRAVEYARD, "Hill Giant", 6, 6);
        });
        setStopAt(3, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void theBoostEndsWhenItLeaves() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", CARD);
        runCode("back to normal", 2, PhaseStep.POSTCOMBAT_MAIN, playerA, (info, player, game) ->
                assertCardPT(game, player, Zone.HAND, BEARS, 2, 2));
        setStopAt(2, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test public void creatureSpellOnTheStackGetsThePlus() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, BEARS);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BEARS);
        runCode("spell is 5/5", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) -> {
            Spell spell = game.getStack().getSpell(game.getStack().getFirst().getId());
            Assert.assertEquals(5, spell.getPower().getValue());
            Assert.assertEquals(5, spell.getToughness().getValue());
        });
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        // on the battlefield the first ability applies instead
        assertPowerToughness(playerA, BEARS, 5, 5);
    }

    @Test public void opponentsCardsAreUnaffected() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, BEARS);
        runCode("opponent's card is 2/2", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) ->
                assertCardPT(game, game.getPlayer(playerB.getId()), Zone.HAND, BEARS, 2, 2));
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void characteristicDefiningPowerAddsUp() {
        // Tarmogoyf counts card types in all graveyards: only a creature card, so 1/2
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Tarmogoyf");
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        runCode("Tarmogoyf is 4/5", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) ->
                assertCardPT(game, player, Zone.HAND, "Tarmogoyf", 4, 5));
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void withoutItCardsInHandKeepTheirValues() {
        addCard(Zone.HAND, playerA, "Tarmogoyf");
        addCard(Zone.HAND, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        runCode("unchanged", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) -> {
            assertCardPT(game, player, Zone.HAND, "Tarmogoyf", 1, 2);
            assertCardPT(game, player, Zone.HAND, BEARS, 2, 2);
        });
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test public void otherCreaturesGetThePlusOnlyWhenNotAttacking() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Hill Giant");
        attack(1, playerA, BEARS);
        runCode("attacker loses the plus", 1, PhaseStep.DECLARE_BLOCKERS, playerA, (info, player, game) -> {
            Assert.assertEquals(2, getPermanent(BEARS, playerA).getPower().getValue());
            Assert.assertEquals(6, getPermanent("Hill Giant", playerA).getPower().getValue());
            Assert.assertEquals(3, getPermanent(CARD, playerA).getPower().getValue());
        });
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 18);
        assertPowerToughness(playerA, BEARS, 5, 5);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:46] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("46", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
