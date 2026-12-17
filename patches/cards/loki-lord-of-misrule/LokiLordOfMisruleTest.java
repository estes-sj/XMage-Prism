package org.mage.test.cards.single.prism;

import mage.abilities.keyword.FlyingAbility;
import mage.constants.PhaseStep;
import mage.constants.SubType;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LokiLordOfMisruleTest extends CardTestPlayerBase {
    private static final String CARD = "Loki, Lord of Misrule";
    private static final String ABILITY = "{U}, {T}: Choose";
    private static final String ANGEL = "Serra Angel";
    private static final String BEARS = "Grizzly Bears";
    private static final String ISAMARU = "Isamaru, Hound of Konda";

    @Test
    public void eachOtherCreatureYouControlBecomesACopy() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, ANGEL);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, ANGEL);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, ANGEL, 3); // Loki and the bears became Serra Angels
        assertPermanentCount(playerA, BEARS, 0);
        assertPermanentCount(playerA, CARD, 0);
        assertPermanentCount(playerB, "Silvercoat Lion", 1);
        assertPowerToughness(playerB, "Silvercoat Lion", 2, 2);
    }

    @Test
    public void copiesAreNotLegendary() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, ISAMARU);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, ISAMARU);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();

        // the legend rule doesn't apply, so all three stay
        assertPermanentCount(playerA, ISAMARU, 3);
        assertGraveyardCount(playerA, 0);
    }

    @Test
    public void copiesEndAtEndOfTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, ANGEL);
        addCard(Zone.BATTLEFIELD, playerA, BEARS);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, ANGEL);
        setStopAt(2, PhaseStep.UPKEEP);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, ANGEL, 1);
        assertPermanentCount(playerA, BEARS, 1);
        assertPermanentCount(playerA, CARD, 1);
        assertSubtype(BEARS, SubType.BEAR);
        assertAbility(playerA, BEARS, FlyingAbility.getInstance(), false);
    }

    @Test
    public void activateOnlyAsASorcery() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        addCard(Zone.BATTLEFIELD, playerA, ANGEL);

        checkPlayableAbility("main", 1, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, true);
        checkPlayableAbility("combat", 1, PhaseStep.BEGIN_COMBAT, playerA, ABILITY, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:628] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("628", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
