package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GwyndalaTheProgenyTest extends CardTestPlayerBase {
    private static final String CARD = "Gwyndala, the Progeny";
    private static final String TOKEN = "Neuroflux Heirloom";
    private static final String COPY_ABILITY = "{2}: Each Equipment token you control becomes a copy of target Equipment you control until end of turn.";

    @Test
    public void createsAndAttachesHeirloom() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, TOKEN, 1);
        assertPowerToughness(playerA, CARD, 2, 2);
        runCode("attached", 1, PhaseStep.BEGIN_COMBAT, playerA, (info, player, game) ->
                Assert.assertTrue(game.getBattlefield().getAllActivePermanents(player.getId()).stream()
                        .filter(p -> p.getName().equals(TOKEN))
                        .allMatch(p -> p.getAttachedTo() != null)));
        runCode("equipment type", 1, PhaseStep.BEGIN_COMBAT, playerA, (info, player, game) ->
                Assert.assertTrue(game.getBattlefield().getAllActivePermanents(player.getId()).stream()
                        .filter(p -> p.getName().equals(TOKEN))
                        .allMatch(p -> p.isArtifact(game) && p.getColor(game).isColorless())));
    }

    @Test
    public void tokenBecomesCopyUntilEndOfTurn() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Bonesplitter");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, COPY_ABILITY, "Bonesplitter");
        // the token is now a Bonesplitter: +2/+0 instead of +1/+1
        checkPT("copied", 1, PhaseStep.END_TURN, playerA, CARD, 3, 1);
        checkPermanentCount("two bonesplitters", 1, PhaseStep.END_TURN, playerA, "Bonesplitter", 2);
        // back to the heirloom on the next turn
        checkPT("reverted", 2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD, 2, 2);
        checkPermanentCount("heirloom again", 2, PhaseStep.PRECOMBAT_MAIN, playerA, TOKEN, 1);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
    }

    @Test
    public void nonTokenEquipmentIsNotChanged() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 4);
        addCard(Zone.BATTLEFIELD, playerA, "Bonesplitter");
        addCard(Zone.BATTLEFIELD, playerA, "Short Sword");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        // target the nontoken Short Sword: Bonesplitter stays Bonesplitter, only the token changes
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, COPY_ABILITY, "Short Sword");
        checkPermanentCount("short swords", 1, PhaseStep.END_TURN, playerA, "Short Sword", 2);
        checkPermanentCount("bonesplitter", 1, PhaseStep.END_TURN, playerA, "Bonesplitter", 1);
        setStopAt(1, PhaseStep.END_TURN);
        execute();
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:61] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("61", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
