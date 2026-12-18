package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ShamansTranceTest extends CardTestPlayerBase {
    private static final String CARD = "Shaman's Trance";

    @Test
    public void flashbackFromAnOpponentsGraveyard() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerB, "Think Twice"); // Draw a card. Flashback {2}{U}

        checkPlayableAbility("not before", 1, PhaseStep.UPKEEP, playerA, "Flashback", false);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Flashback");

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertHandCount(playerA, 1);
        assertExileCount(playerB, "Think Twice", 1);
    }

    @Test
    public void ownerCantCastFromTheirGraveyard() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 3);
        addCard(Zone.GRAVEYARD, playerB, "Think Twice");

        checkPlayableAbility("owner can before", 1, PhaseStep.UPKEEP, playerB, "Flashback", true);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPlayableAbility("owner can't after", 1, PhaseStep.POSTCOMBAT_MAIN, playerB, "Flashback", false);

        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void givesNoPermissionByItself() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.GRAVEYARD, playerB, "Lightning Bolt");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        checkPlayableAbility("no Yawgmoth's Will", 1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Cast Lightning Bolt", false);

        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void withYawgmothsWillCastsAnOpponentsSpell() {
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", 3);
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.HAND, playerA, "Yawgmoth's Will");
        addCard(Zone.GRAVEYARD, playerB, "Lightning Bolt");
        addCard(Zone.GRAVEYARD, playerB, "Mountain");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Yawgmoth's Will");
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        playLand(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Mountain");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Lightning Bolt", playerB);

        setStopAt(1, PhaseStep.END_TURN);
        execute();

        assertLife(playerB, 17);
        assertPermanentCount(playerA, "Mountain", 5);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [JUD:98] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("JUD", info.getSetCode());
            Assert.assertEquals("98", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
