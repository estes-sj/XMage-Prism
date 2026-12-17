package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ItazuraLingeringWickTest extends CardTestPlayerBase {
    private static final String CARD = "Itazura, Lingering Wick";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Grizzly Bears");
        addCard(Zone.LIBRARY, playerA, "Lightning Bolt");
        addCard(Zone.LIBRARY, playerA, "Mountain");
    }

    @Test public void damageThenFreeCastThenCardToHand() {
        setup();
        setChoice(playerB, "X=2");
        setChoice(playerB, "Grizzly Bears");
        setChoice(playerB, true);
        setChoice(playerA, "Lightning Bolt");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertHandCount(playerA, "Lightning Bolt", 1);
        assertExileCount(playerA, "Mountain", 1);
        assertLibraryCount(playerA, 0);
    }

    @Test public void choosingZeroDealsNoDamageButStillCasts() {
        setup();
        setChoice(playerB, "X=0");
        setChoice(playerB, "Grizzly Bears");
        setChoice(playerB, true);
        setChoice(playerA, "Mountain");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertHandCount(playerA, "Mountain", 1);
        assertExileCount(playerA, "Lightning Bolt", 1);
    }

    @Test public void decliningTheCastLeavesAllButOneInExile() {
        setup();
        setChoice(playerB, "X=1");
        setChoice(playerB, "Grizzly Bears");
        setChoice(playerB, false);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertLife(playerB, 19);
        assertPermanentCount(playerB, "Grizzly Bears", 0);
        assertHandCount(playerA, "Grizzly Bears", 1);
        assertExileCount(playerA, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:41] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("41", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
