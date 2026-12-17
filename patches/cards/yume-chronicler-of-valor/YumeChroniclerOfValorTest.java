package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBaseWithAIHelps;

public class YumeChroniclerOfValorTest extends CardTestPlayerBaseWithAIHelps {
    private static final String CARD = "Yume, Chronicler of Valor";
    private static final String SPELL = "Grizzly Bears"; // {1}{G}

    private void libraries() {
        removeAllCardsFromLibrary(playerA);
        removeAllCardsFromLibrary(playerB);
        addCard(Zone.LIBRARY, playerA, "Plains", 5);
        addCard(Zone.LIBRARY, playerB, "Plains", 5);
    }

    @Test public void assistedFirstSpellDrawsForBothPlayers() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 1); // pays the {1}
        addCard(Zone.HAND, playerA, SPELL);

        disableManaAutoPayment(playerA);
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {G}", 1);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SPELL);
        setChoice(playerA, "Green", 1);
        setChoice(playerA, "Assist");
        addTarget(playerA, playerB);
        setChoice(playerB, "X=1");

        setStrictChooseMode(true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();

        assertPermanentCount(playerA, SPELL, 1);
        assertTapped("Island", true);
        assertHandCount(playerA, 1);
        assertHandCount(playerB, 1);
    }

    @Test public void helpFromASourceThatIsGoneStillCounts() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 1);
        addCard(Zone.BATTLEFIELD, playerB, "Lotus Petal"); // sacrificed for the {1}
        addCard(Zone.HAND, playerA, SPELL);

        disableManaAutoPayment(playerA);
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {G}", 1);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SPELL);
        setChoice(playerA, "Green", 1);
        setChoice(playerA, "Assist");
        addTarget(playerA, playerB);
        setChoice(playerB, "X=1");
        setChoice(playerB, "White"); // Lotus Petal's color

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();

        assertPermanentCount(playerA, SPELL, 1);
        assertGraveyardCount(playerB, "Lotus Petal", 1);
        assertHandCount(playerA, 1);
        assertHandCount(playerB, 1);
    }

    @Test public void noHelpNoCards() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, SPELL);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SPELL);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, SPELL, 1);
        assertHandCount(playerA, 0);
        assertHandCount(playerB, 0);
    }

    @Test public void onlyTheFirstSpellOfTheTurnHasAssist() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 2);
        addCard(Zone.HAND, playerA, SPELL, 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, SPELL);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        // one Forest is left: the second spell would need the helper
        checkPlayableAbility("second spell has no assist", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + SPELL, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void firstSpellHasAssistOnYourTurnButNotOnTheOpponentsTurn() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 1);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 1);
        addCard(Zone.HAND, playerA, "Lightning Strike"); // {1}{R} instant
        checkPlayableAbility("assist on my turn", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Lightning Strike", true);
        checkPlayableAbility("no assist on their turn", 2, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Lightning Strike", false);
        setStopAt(2, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void withoutYumeNothingHasAssist() {
        libraries();
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 1);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 1);
        addCard(Zone.HAND, playerA, "Lightning Strike");
        checkPlayableAbility("no assist", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Lightning Strike", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:6] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("6", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
