package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ImpossibleManTest extends CardTestPlayerBase {
    private static final String CARD = "Impossible Man";
    private static final String ABILITY = "{2}{U}: ";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, "Grizzly Bears");
        setStrictChooseMode(true);
    }

    @Test public void becomesCopyKeepingItsName() {
        setup();
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertPowerToughness(playerA, CARD, 2, 2);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), false);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
    }

    @Test public void revertsAtEndOfTurn() {
        setup();
        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertPowerToughness(playerA, CARD, 1, 4);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:625] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("625", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
