package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ReflectingMirrorTest extends CardTestPlayerBase {
    private static final String CARD = "Reflecting Mirror";
    private static final String ABILITY = "{X}, {T}: Change the target of target spell";
    private static final String BOLT = "Lightning Bolt";
    private static final String HELIX = "Lightning Helix";

    private void mirror(int lands) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", lands);
    }

    @Test
    public void redirectsASpellAimedAtYouToAnOpponent() {
        mirror(2);
        addCard(Zone.HAND, playerB, BOLT);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");

        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, BOLT, playerA);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, BOLT, BOLT);
        setChoice(playerA, "X=2");

        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();

        assertLife(playerA, 20);
        assertLife(playerB, 17);
        assertTapped(CARD, true);
    }

    @Test
    public void xIsTwiceTheManaValueOfTheSpell() {
        mirror(4);
        addCard(Zone.HAND, playerB, HELIX);
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        addCard(Zone.BATTLEFIELD, playerB, "Plains");

        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, HELIX, playerA);
        activateAbility(2, PhaseStep.PRECOMBAT_MAIN, playerA, ABILITY, HELIX, HELIX);
        setChoice(playerA, "X=4");

        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();

        // Helix now hits its caster: 3 damage and 3 life gained
        assertLife(playerA, 20);
        assertLife(playerB, 20);
        assertGraveyardCount(playerB, HELIX, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [DRK:106] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("DRK", info.getSetCode());
            Assert.assertEquals("106", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
