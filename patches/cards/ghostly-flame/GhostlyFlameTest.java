package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GhostlyFlameTest extends CardTestPlayerBase {
    private static final String CARD = "Ghostly Flame";

    private void pyroclasmAtPaladin(boolean withFlame) {
        if (withFlame) {
            addCard(Zone.BATTLEFIELD, playerA, CARD);
        }
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, "Pyroclasm"); // 2 damage to each creature
        addCard(Zone.BATTLEFIELD, playerB, "Paladin en-Vec"); // 2/2, protection from black and from red

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Pyroclasm");

        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void redSpellDealsColorlessDamage() {
        pyroclasmAtPaladin(true);
        assertGraveyardCount(playerB, "Paladin en-Vec", 1);
    }

    @Test
    public void withoutItProtectionPreventsTheDamage() {
        pyroclasmAtPaladin(false);
        assertPermanentCount(playerB, "Paladin en-Vec", 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [ICE:292] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("ICE", info.getSetCode());
            Assert.assertEquals("292", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
