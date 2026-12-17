package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class CosmicCrucibleTest extends CardTestPlayerBase {
    private static final String CARD = "Cosmic Crucible";
    private static final String BOLT = "Lightning Bolt";

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, BOLT, 2);
    }

    @Test public void copiesNoncreatureSpell() {
        setChoiceAmount(playerA, 4, 0, 0, 0, 0); // turn 1 first main: four white mana, unused
        setup();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BOLT, playerB);
        setChoice(playerA, true);  // copy it
        setChoice(playerA, false); // keep the targets
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 6);
    }

    @Test public void mayDeclineTheCopy() {
        setChoiceAmount(playerA, 4, 0, 0, 0, 0); // turn 1 first main: four white mana, unused
        setup();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BOLT, playerB);
        setChoice(playerA, false);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 3);
    }

    @Test public void onlyOncePerTurn() {
        setChoiceAmount(playerA, 4, 0, 0, 0, 0); // turn 1 first main: four white mana, unused
        setup();
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BOLT, playerB);
        setChoice(playerA, true);
        setChoice(playerA, false);
        waitStackResolved(1, PhaseStep.POSTCOMBAT_MAIN);
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, BOLT, playerB);
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 9); // bolt + its copy, then a bolt with no copy and no question
    }

    @Test public void creatureSpellsAreNotCopied() {
        setChoiceAmount(playerA, 4, 0, 0, 0, 0); // turn 1 first main: four white mana, unused
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test public void addsFourManaInFirstMain() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, BOLT);
        // white, blue, black, red, green: all four mana red
        setChoiceAmount(playerA, 0, 0, 0, 4, 0);
        waitStackResolved(1, PhaseStep.PRECOMBAT_MAIN);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB); // paid only from the added mana
        setChoice(playerA, false); // no copy
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 20 - 3);
    }

    @Test public void noManaOnOpponentsTurn() {
        setChoiceAmount(playerA, 4, 0, 0, 0, 0); // turn 1 first main: four white mana, unused
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        setStopAt(2, PhaseStep.POSTCOMBAT_MAIN);
        setStrictChooseMode(true);
        execute();
        assertLife(playerA, 20);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MSC:79] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MSC", info.getSetCode());
            Assert.assertEquals("79", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
