package org.mage.test.cards.single.prism;

import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.keyword.CumulativeUpkeepAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BalduvianShamanTest extends CardTestPlayerBase {
    private static final String CARD = "Balduvian Shaman";

    @Test
    public void changesAWhiteEnchantmentAndGivesItCumulativeUpkeep() {
        addCard(Zone.BATTLEFIELD, playerA, "Crusade"); // White creatures get +1/+1.
        addCard(Zone.BATTLEFIELD, playerA, "White Knight");
        addCard(Zone.BATTLEFIELD, playerA, "Black Knight");
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        activateAbility(2, PhaseStep.UPKEEP, playerA, "{T}: Change", "Crusade"); // any time it could cast an instant
        setChoice(playerA, "white");
        setChoice(playerA, "black");

        setStopAt(2, PhaseStep.END_TURN);
        execute();

        assertPowerToughness(playerA, "White Knight", 2, 2);
        assertPowerToughness(playerA, "Black Knight", 3, 3);
        assertAbility(playerA, "Crusade", new CumulativeUpkeepAbility(new ManaCostsImpl<>("{1}")), true);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:59] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("59", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
