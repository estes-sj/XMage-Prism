package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class NullSummonerTest extends CardTestPlayerBase {
    private static final String CARD = "Null Summoner";
    private static final String BOLT = "Lightning Bolt";

    private void cast(int graveyardLands) {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.GRAVEYARD, playerA, "Forest", graveyardLands);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.HAND, playerB, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, playerB);
        setChoice(playerA, BOLT);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
    }

    @Test public void exilesANonlandCardAndCantCastItBelowThreshold() {
        cast(6);
        checkPlayableAbility("below", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + BOLT, false);
        execute();
        assertExileCount(playerB, BOLT, 1);
        assertHandCount(playerB, "Mountain", 1);
        assertLife(playerB, 20);
    }

    @Test public void castsItAtThresholdWithOffColorMana() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 1);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 1);
        addCard(Zone.GRAVEYARD, playerA, "Forest", 7);
        addCard(Zone.HAND, playerB, BOLT);
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {U}.");
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {B}.");
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {B}.");
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {B}.");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, playerB);
        setChoice(playerA, BOLT);
        // white mana in the pool pays for the red spell (same pattern as upstream's Hostage Taker test)
        activateManaAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "{T}: Add {W}.");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BOLT, playerB);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertGraveyardCount(playerB, BOLT, 1);
        assertLife(playerB, 17);
    }

    @Test public void cantCastItAfterNullSummonerLeaves() {
        cast(7);
        addCard(Zone.HAND, playerB, "Shock");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        checkPlayableAbility("before", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast " + BOLT, true);
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Shock", CARD);
        checkPlayableAbility("after", 3, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + BOLT, false);
        setStopAt(3, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
        assertExileCount(playerB, BOLT, 1);
    }

    @Test public void noTriggerWhenItEntersWithoutBeingCast() {
        addCard(Zone.GRAVEYARD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 4);
        addCard(Zone.HAND, playerA, "Zombify"); // return target creature card from your graveyard to the battlefield
        addCard(Zone.HAND, playerB, BOLT);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Zombify", CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertExileCount(playerB, BOLT, 0);
        assertHandCount(playerB, BOLT, 1);
    }

    @Test public void aHandOfOnlyLandsExilesNothing() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 2);
        addCard(Zone.HAND, playerB, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        addTarget(playerA, playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertHandCount(playerB, "Mountain", 1);
        assertExileCount(playerB, 0);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [FRA:142] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("FRA", info.getSetCode());
            Assert.assertEquals("142", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
