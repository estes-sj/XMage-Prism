package org.mage.test.cards.single.prism;

import mage.constants.EmptyNames;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SashAndWaistcoatUnmenTest extends CardTestPlayerBase {
    private static final String CARD = "Sash and Waistcoat, Unmen";

    @Test
    public void manifestsOnYourOwnSorcery() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{3}: Manifest");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, EmptyNames.FACE_DOWN_CREATURE.getTestCommand(), 1);
        assertTappedCount("Plains", true, 3);
    }

    @Test
    public void opponentMayManifestOnTheirOwnTurn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Plains", 3);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerB, "{3}: Manifest");
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerB, EmptyNames.FACE_DOWN_CREATURE.getTestCommand(), 1); // manifested from their own library
        assertPermanentCount(playerA, EmptyNames.FACE_DOWN_CREATURE.getTestCommand(), 0);
        assertTappedCount("Plains", true, 3);
    }

    @Test
    public void notAtInstantSpeed() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        checkPlayableAbility("not at instant speed", 1, PhaseStep.BEGIN_COMBAT, playerA, "{3}: Manifest", false);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertPermanentCount(playerA, EmptyNames.FACE_DOWN_CREATURE.getTestCommand(), 0);
    }

    @Test
    public void faceDownAttackerConnects() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        // turn 1: manifest; turn 3: it is no longer summoning sick
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{3}: Manifest");
        attack(3, playerA, EmptyNames.FACE_DOWN_CREATURE.getTestCommand());
        // block() can not name a face-down attacker (its name is empty), so ask the Lion directly
        runCode("lion can't block it", 3, PhaseStep.DECLARE_BLOCKERS, playerA, (info, player, game) -> {
            java.util.UUID attackerId = game.getCombat().getAttackers().iterator().next();
            org.junit.Assert.assertFalse(getPermanent("Silvercoat Lion", playerB).canBlock(attackerId, game));
        });
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 18);
        assertPermanentCount(playerB, "Silvercoat Lion", 1);
    }

    @Test
    public void withoutSashTheFaceDownAttackerCanBeBlocked() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.HAND, playerB, "Lightning Bolt");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{3}: Manifest");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Lightning Bolt", CARD);
        attack(3, playerA, EmptyNames.FACE_DOWN_CREATURE.getTestCommand());
        runCode("lion can block it", 3, PhaseStep.DECLARE_BLOCKERS, playerA, (info, player, game) -> {
            java.util.UUID attackerId = game.getCombat().getAttackers().iterator().next();
            org.junit.Assert.assertTrue(getPermanent("Silvercoat Lion", playerB).canBlock(attackerId, game));
        });
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void faceUpAttackerCanBeBlocked() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Silvercoat Lion");
        attack(1, playerA, CARD);
        block(1, playerB, "Silvercoat Lion", CARD);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20);
        assertGraveyardCount(playerA, CARD, 1);
        assertGraveyardCount(playerB, "Silvercoat Lion", 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:11] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("11", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
