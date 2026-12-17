package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class UncoverTheMoonLettersTest extends CardTestPlayerBase {
    private static final String CARD = "Uncover the Moon-Letters";
    private static final String BOLT = "Lightning Bolt";

    private void setup() {
        skipInitShuffling();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.LIBRARY, playerA, "Plains", 5);
    }

    @Test public void drawsXThenDiscardsTwo() {
        setup();
        addCard(Zone.HAND, playerA, BOLT);
        addCard(Zone.HAND, playerA, "Plains");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        setChoice(playerA, true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        // one mana spent: draw 1 (hand of two Plains), discard both
        assertHandCount(playerA, 0);
        assertGraveyardCount(playerA, "Plains", 2);
        assertGraveyardCount(playerA, BOLT, 1);
        assertLife(playerB, 17);
    }

    @Test public void drawsAsManyAsManaSpent() {
        setup();
        addCard(Zone.HAND, playerA, "Divination"); // {2}{U}, draw two cards
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Divination");
        setChoice(playerA, true);
        setChoice(playerA, "Plains");
        setChoice(playerA, "Plains");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        // trigger resolves first: draw 3, discard 2 (hand of three Plains, picks needed), then Divination draws 2
        assertHandCount(playerA, 3);
        assertGraveyardCount(playerA, "Plains", 2);
    }

    @Test public void decliningDoesNothing() {
        setup();
        addCard(Zone.HAND, playerA, BOLT);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertHandCount(playerA, 0);
        assertGraveyardCount(playerA, "Plains", 0);
    }

    @Test public void creatureSpellDoesNotTrigger() {
        setup();
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertHandCount(playerA, 0);
        assertGraveyardCount(playerA, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [HOB:57] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("HOB", info.getSetCode());
            Assert.assertEquals("57", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
