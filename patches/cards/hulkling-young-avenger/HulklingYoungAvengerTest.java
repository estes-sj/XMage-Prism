package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.VigilanceAbility;
import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class HulklingYoungAvengerTest extends CardTestPlayerBase {
    private static final String CARD = "Hulkling, Young Avenger";
    private static final String KNIGHT = "Knight of Meadowgrain"; // 2/2 first strike, lifelink Kithkin Knight
    private static final String BEARS = "Grizzly Bears";

    @Test
    public void becomesACopyWithItsExceptions() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, KNIGHT);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        addTarget(playerA, KNIGHT);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, CARD, 1);
        assertPowerToughness(playerA, CARD, 4, 4);
        assertSubtype(CARD, SubType.KNIGHT);
        assertAbility(playerA, CARD, FlyingAbility.getInstance(), true);
        assertAbility(playerA, CARD, mage.abilities.keyword.LifelinkAbility.getInstance(), true);
        assertLife(playerB, 18);
    }

    @Test
    public void keepsThisAbilityForTheNextSpell() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Shock", 2);
        addCard(Zone.BATTLEFIELD, playerB, KNIGHT);
        addCard(Zone.BATTLEFIELD, playerB, "Serra Angel");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        addTarget(playerA, KNIGHT);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        addTarget(playerA, "Serra Angel");
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, CARD, 1);
        assertPowerToughness(playerA, CARD, 4, 4);
        assertSubtype(CARD, SubType.ANGEL);
        assertAbility(playerA, CARD, VigilanceAbility.getInstance(), true);
        assertLife(playerB, 16);
    }

    @Test
    public void copyEndsAtEndOfTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, KNIGHT);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        addTarget(playerA, KNIGHT);
        setStopAt(2, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();

        assertSubtype(CARD, SubType.SKRULL);
        assertAbility(playerA, CARD, mage.abilities.keyword.LifelinkAbility.getInstance(), false);
    }

    @Test
    public void upToOneTargetCanBeSkipped() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerA, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, KNIGHT);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Shock", playerB);
        addTarget(playerA, TestPlayer.TARGET_SKIP);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertSubtype(CARD, SubType.KREE);
        assertAbility(playerA, CARD, mage.abilities.keyword.LifelinkAbility.getInstance(), false);
    }

    @Test
    public void creatureSpellDoesNotTrigger() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, KNIGHT);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BEARS);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertSubtype(CARD, SubType.KREE);
        assertPermanentCount(playerA, BEARS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:689] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("689", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
