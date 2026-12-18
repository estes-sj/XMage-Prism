package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class GrenzosRebuttalTest extends CardTestPlayerBase {
    private static final String CARD = "Grenzo's Rebuttal";
    private static final String OGRE = "Ogre Token";

    private void cast() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 6);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
    }

    @Test
    public void bothPlayersChooseFromTheOther() {
        cast();
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Mind Stone");
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        addCard(Zone.BATTLEFIELD, playerB, "Elite Vanguard");
        addCard(Zone.BATTLEFIELD, playerB, "Wayfarer's Bauble");
        addCard(Zone.BATTLEFIELD, playerB, "Forest", 2);
        // A chooses first, from B's permanents
        setChoice(playerA, "Wayfarer's Bauble");
        setChoice(playerA, "Hill Giant");
        setChoice(playerA, "Forest");
        // then B chooses from A's permanents
        setChoice(playerB, "Mind Stone");
        setChoice(playerB, "Ogre Token");
        setChoice(playerB, "Mountain");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertGraveyardCount(playerA, CARD, 1);
        assertPermanentCount(playerB, "Wayfarer's Bauble", 0);
        assertPermanentCount(playerB, "Hill Giant", 0);
        assertPermanentCount(playerB, "Forest", 1);
        assertPermanentCount(playerB, "Elite Vanguard", 1);
        assertPermanentCount(playerA, "Mind Stone", 0);
        assertTokenCount(playerA, OGRE, 0); // the Ogre was chosen as the creature
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Mountain", 5);
    }

    @Test
    public void ogreIsCreatedAndSurvivesWhenNotChosen() {
        cast();
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        setChoice(playerA, "Hill Giant");
        setChoice(playerA, "Plains");
        setChoice(playerB, "Grizzly Bears");
        setChoice(playerB, "Mountain");
        addCard(Zone.BATTLEFIELD, playerB, "Plains");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertTokenCount(playerA, OGRE, 1);
        assertPowerToughness(playerA, OGRE, 4, 4);
        assertPermanentCount(playerA, "Grizzly Bears", 0);
        assertPermanentCount(playerB, "Hill Giant", 0);
        assertPermanentCount(playerB, "Plains", 0);
        assertPermanentCount(playerA, "Mountain", 5);
    }

    @Test
    public void noArtifactMeansNothingChosenForIt() {
        cast();
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        addCard(Zone.BATTLEFIELD, playerB, "Forest");
        setChoice(playerA, "Hill Giant");
        setChoice(playerA, "Forest");
        setChoice(playerB, "Ogre Token");
        setChoice(playerB, "Mountain");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerB, "Hill Giant", 0);
        assertPermanentCount(playerB, "Forest", 0);
        assertTokenCount(playerA, OGRE, 0);
        assertPermanentCount(playerA, "Mountain", 5);
    }

    @Test
    public void artifactCreatureCanFillTwoTypes() {
        cast();
        addCard(Zone.BATTLEFIELD, playerB, "Steel Wall"); // artifact creature
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        setChoice(playerA, "Steel Wall"); // as the artifact
        setChoice(playerA, "Steel Wall"); // and as the creature
        setChoice(playerB, "Ogre Token");
        setChoice(playerB, "Mountain");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerB, "Steel Wall", 0);
        assertPermanentCount(playerB, "Hill Giant", 1);
        assertGraveyardCount(playerB, "Steel Wall", 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [CNS:33] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("CNS", info.getSetCode());
            Assert.assertEquals("33", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
