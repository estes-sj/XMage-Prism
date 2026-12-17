package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class JabsMistressOfMockeryTest extends CardTestPlayerBase {
    private static final String CARD = "Jabs, Mistress of Mockery";
    private static final String HELLRIDER = "Hellrider"; // Whenever a creature you control attacks, 1 damage to the player it's attacking

    @Test public void stolenPermanentTriggersAnExtraTime() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.HAND, playerA, "Mind Control");
        addCard(Zone.BATTLEFIELD, playerB, HELLRIDER);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Mind Control", HELLRIDER);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(1, playerA, HELLRIDER);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertPermanentCount(playerA, HELLRIDER, 1);
        assertLife(playerB, 20 - 2 - 3); // the trigger happened twice, plus combat damage
    }

    @Test public void ownPermanentTriggersOnlyOnce() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, HELLRIDER);
        attack(1, playerA, HELLRIDER);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20 - 1 - 3);
    }

    @Test public void withoutJabsAStolenPermanentTriggersOnce() {
        addCard(Zone.BATTLEFIELD, playerA, "Island", 5);
        addCard(Zone.HAND, playerA, "Mind Control");
        addCard(Zone.BATTLEFIELD, playerB, HELLRIDER);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Mind Control", HELLRIDER);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        attack(1, playerA, HELLRIDER);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20 - 1 - 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:23] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("23", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
