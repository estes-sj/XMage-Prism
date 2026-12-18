package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class BarbarianGuidesTest extends CardTestPlayerBase {
    private static final String CARD = "Barbarian Guides";
    private static final String ABILITY = "{2}{R}, {T}: Choose a land type";
    private static final String BEARS = "Grizzly Bears";
    private static final String LION = "Silvercoat Lion";

    private void attackWith(String landType, String defenderLand) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerB, LION);
        addCard(Zone.BATTLEFIELD, playerB, defenderLand);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, BEARS);
        setChoice(playerA, landType);
        attack(1, playerA, BEARS);
        block(1, playerB, LION, BEARS);

        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
    }

    @Test
    public void snowLandOfTheChosenTypeMakesItUnblockable() {
        attackWith("Forest", "Snow-Covered Forest");
        assertLife(playerB, 18);
        assertPermanentCount(playerA, BEARS, 1);
        assertPermanentCount(playerB, LION, 1);
    }

    @Test
    public void snowLandOfAnotherTypeDoesNotCount() {
        attackWith("Island", "Snow-Covered Forest");
        assertLife(playerB, 20);
        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void aLandThatIsNotSnowDoesNotCount() {
        attackWith("Forest", "Forest");
        assertLife(playerB, 20);
        assertGraveyardCount(playerA, BEARS, 1);
    }

    @Test
    public void returnsToHandOnceTheEndStepBegins() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, BEARS);
        setChoice(playerA, "Forest");

        setStopAt(2, PhaseStep.UPKEEP);
        execute();
        assertHandCount(playerA, BEARS, 1);
        assertPermanentCount(playerA, BEARS, 0);
        assertPermanentCount(playerA, CARD, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:174] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("174", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
