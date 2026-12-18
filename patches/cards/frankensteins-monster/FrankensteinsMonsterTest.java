package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class FrankensteinsMonsterTest extends CardTestPlayerBase {
    private static final String CARD = "Frankenstein's Monster";
    private static final String BEARS = "Grizzly Bears";
    private static final String GIANT = "Hill Giant";
    private static final String BOLT = "Lightning Bolt";

    private void cast(int x) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2 + x);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "X=" + x);
    }

    @Test
    public void exilesXCreatureCardsAndGetsACounterForEach() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, GIANT);
        cast(2);
        addTarget(playerA, BEARS + "^" + GIANT);
        setChoice(playerA, "+2/+0");
        setChoice(playerA, "+0/+2");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertExileCount(playerA, BEARS, 1);
        assertExileCount(playerA, GIANT, 1);
        assertPermanentCount(playerA, CARD, 1);
        assertCounterCount(playerA, CARD, "+2/+0", 1);
        assertCounterCount(playerA, CARD, "+0/+2", 1);
        assertPowerToughness(playerA, CARD, 2, 3);
    }

    @Test
    public void thePlusOnePlusOneCounterCanBeChosen() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        cast(1);
        addTarget(playerA, BEARS);
        setChoice(playerA, "+1/+1");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertCounterCount(playerA, CARD, "+1/+1", 1);
        assertPowerToughness(playerA, CARD, 1, 2);
    }

    @Test
    public void sameCounterTwiceStacks() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, GIANT);
        cast(2);
        addTarget(playerA, BEARS + "^" + GIANT);
        setChoice(playerA, "+2/+0");
        setChoice(playerA, "+2/+0");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertCounterCount(playerA, CARD, "+2/+0", 2);
        assertPowerToughness(playerA, CARD, 4, 1);
    }

    @Test
    public void xZeroEntersAsABareZeroOne() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        cast(0);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, BEARS, 1);
        assertPowerToughness(playerA, CARD, 0, 1);
    }

    @Test
    public void tooFewCreatureCardsPutsItIntoTheGraveyardAndExilesNothing() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, GIANT);
        cast(3);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerA, CARD, 0);
        assertGraveyardCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, BEARS, 1);
        assertGraveyardCount(playerA, GIANT, 1);
        assertExileCount(playerA, 0);
    }

    @Test
    public void onlyCreatureCardsCount() {
        addCard(Zone.GRAVEYARD, playerA, BEARS);
        addCard(Zone.GRAVEYARD, playerA, BOLT);
        cast(2);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerA, CARD, 0);
        assertGraveyardCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, BOLT, 1);
    }

    @Test
    public void onlyYourOwnGraveyardCounts() {
        addCard(Zone.GRAVEYARD, playerB, BEARS);
        cast(1);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerA, CARD, 0);
        assertGraveyardCount(playerB, BEARS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [DRK:45] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("DRK", info.getSetCode());
            Assert.assertEquals("45", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
