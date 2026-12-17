package org.mage.test.cards.single.prism;

import mage.abilities.keyword.MenaceAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MirrorUniverseIntrusionTest extends CardTestPlayerBase {
    private static final String CARD = "Mirror Universe Intrusion";

    private void mana(int islands, int swamps) {
        addCard(Zone.BATTLEFIELD, playerA, "Island", islands);
        addCard(Zone.BATTLEFIELD, playerA, "Swamp", swamps);
    }

    @Test
    public void copiesOneOpposingCreatureWithMenace() {
        addCard(Zone.HAND, playerA, CARD);
        mana(1, 2);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertAbility(playerA, "Grizzly Bears", new MenaceAbility(), true);
        // the original does not gain menace and stays with its controller
        assertPermanentCount(playerB, "Grizzly Bears", 1);
        assertAbility(playerB, "Grizzly Bears", new MenaceAbility(), false);
    }

    @Test
    public void cannotTargetYourOwnCreature() {
        addCard(Zone.HAND, playerA, CARD);
        mana(1, 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        checkPlayableAbility("no opposing creature", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test
    public void kickedCopiesEveryCreatureOfTargetOpponent() {
        addCard(Zone.HAND, playerA, CARD);
        mana(4, 5);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        addCard(Zone.BATTLEFIELD, playerB, "Sol Ring");
        addCard(Zone.BATTLEFIELD, playerA, "Serra Angel");
        setChoice(playerA, true); // pay kicker
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, playerB);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Runeclaw Bear", 1);
        assertPermanentCount(playerA, "Sol Ring", 0);
        assertPermanentCount(playerA, "Serra Angel", 1); // own creature is not copied
        assertAbility(playerA, "Grizzly Bears", new MenaceAbility(), true);
        assertAbility(playerA, "Runeclaw Bear", new MenaceAbility(), true);
        assertPermanentCount(playerB, "Grizzly Bears", 1);
    }

    @Test
    public void notKickedWithEnoughManaStillTargetsACreature() {
        addCard(Zone.HAND, playerA, CARD);
        mana(4, 5);
        addCard(Zone.BATTLEFIELD, playerB, "Runeclaw Bear");
        setChoice(playerA, false); // do not pay kicker
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, "Runeclaw Bear");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Runeclaw Bear", 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:248] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("248", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
