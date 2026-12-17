package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class RoadsGoEverEverOnTest extends CardTestPlayerBase {
    private static final String CARD = "Roads Go Ever, Ever On";
    private static final String BEARS = "Grizzly Bears";

    private void setup() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.LIBRARY, playerA, "Plains", 3);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, "Plains^Plains"); // chapter I: two basic Plains
        setStrictChooseMode(true);
    }

    @Test public void chapterOneExilesTwoPlainsAndGainsLife() {
        setup();
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertExileCount(playerA, "Plains", 2);
        assertLife(playerA, 22);
    }

    @Test public void chaptersTwoAndThreeReturnTheExiledCardsOneByOne() {
        setup();
        setChoice(playerA, "Plains"); // chapter II picks one of two
        checkExileCount("after I", 1, PhaseStep.END_TURN, playerA, "Plains", 2);
        checkExileCount("after II", 3, PhaseStep.POSTCOMBAT_MAIN, playerA, "Plains", 1);
        checkExileCount("after III", 5, PhaseStep.POSTCOMBAT_MAIN, playerA, "Plains", 0);
        setStopAt(5, PhaseStep.END_TURN);
        execute();
    }

    @Test public void chapterFourBoostsOnEveryAttackByPlainsYouControl() {
        setup();
        setChoice(playerA, "Plains"); // chapter II
        addTarget(playerA, BEARS); // chapter IV, chosen when the attack trigger goes on the stack
        attack(7, playerA, BEARS);
        setStopAt(7, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertPowerToughness(playerA, BEARS, 5, 5); // three Plains, the exiled ones don't count
        assertLife(playerB, 15);
    }

    @Test public void noBoostWithoutAnAttack() {
        setup();
        setChoice(playerA, "Plains"); // chapter II
        setStopAt(7, PhaseStep.END_COMBAT);
        execute();
        assertPowerToughness(playerA, BEARS, 2, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:25] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("25", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
