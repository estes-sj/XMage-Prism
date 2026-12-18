package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class WinterCynicalOpportunistTest extends CardTestPlayerBase {
    private static final String CARD = "Winter, Cynical Opportunist";
    private static final String BEARS = "Grizzly Bears"; // creature
    private static final String BOLT = "Lightning Bolt"; // instant
    private static final String SOL = "Sol Ring"; // artifact
    private static final String PACIFISM = "Pacifism"; // enchantment

    private void fillGraveyard() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, BOLT);
        addCard(Zone.GRAVEYARD, playerA, "Forest");
        addCard(Zone.GRAVEYARD, playerA, SOL);
        addCard(Zone.GRAVEYARD, playerA, PACIFISM);
    }

    @Test
    public void attackMillsThree() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);

        attack(1, playerA, CARD);
        setChoice(playerA, false); // do not use the end step ability
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertGraveyardCount(playerA, 3);
        assertAbility(playerA, CARD, mage.abilities.keyword.DeathtouchAbility.getInstance(), true);
    }

    @Test
    public void fourTypesExilesAndReturnsWithFinality() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        fillGraveyard();

        setChoice(playerA, true);
        setChoice(playerA, BEARS + "^" + BOLT + "^Forest^" + SOL);
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setChoice(playerA, BEARS);
        setStopAt(1, PhaseStep.CLEANUP);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, BEARS, 1);
        assertCounterCount(playerA, BEARS, CounterType.FINALITY, 1);
        assertExileCount(playerA, BOLT, 1);
        assertExileCount(playerA, "Forest", 1);
        assertExileCount(playerA, SOL, 1);
        assertGraveyardCount(playerA, PACIFISM, 1);
        assertGraveyardCount(playerA, 1);
    }

    @Test
    public void fewerThanFourTypesDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        fillGraveyard();

        setChoice(playerA, true);
        setChoice(playerA, BEARS + "^" + BOLT + "^Forest"); // creature, instant, land
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setStopAt(1, PhaseStep.CLEANUP);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, BEARS, 0);
        assertGraveyardCount(playerA, 5);
        assertExileCount(playerA, 0);
    }

    @Test
    public void noDeliriumDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, BOLT);

        setChoice(playerA, true);
        setChoice(playerA, BEARS + "^" + BOLT);
        setStopAt(1, PhaseStep.CLEANUP);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, BEARS, 0);
        assertGraveyardCount(playerA, 2);
        assertExileCount(playerA, 0);
    }

    @Test
    public void returnedPermanentIsExiledWhenItDies() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, BOLT);
        fillGraveyard();

        setChoice(playerA, true);
        setChoice(playerA, BEARS + "^" + BOLT + "^Forest^" + SOL);
        setChoice(playerA, TestPlayer.CHOICE_SKIP);
        setChoice(playerA, BEARS);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, BEARS);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, BEARS, 0);
        assertGraveyardCount(playerA, BEARS, 0);
        assertExileCount(playerA, BEARS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [DSC:7] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("DSC", info.getSetCode());
            Assert.assertEquals("7", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
