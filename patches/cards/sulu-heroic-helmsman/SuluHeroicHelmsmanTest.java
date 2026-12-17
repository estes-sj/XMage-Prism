package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class SuluHeroicHelmsmanTest extends CardTestPlayerBase {
    private static final String CARD = "Sulu, Heroic Helmsman";

    @Test public void crewsAsThoughHisPowerWereTripled() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Heart of Kiran");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Crew 3");
        setChoice(playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertType("Heart of Kiran", CardType.CREATURE, true);
        assertTapped(CARD, true);
    }

    @Test public void anotherTwoPowerCreatureCannotCrewThree() {
        // engine patch check: a creature without the marker still crews with its own power
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Heart of Kiran");
        checkPlayableAbility("two power is not enough", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Crew 3", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertType("Heart of Kiran", CardType.CREATURE, false);
    }

    @Test public void suluAndAnotherCreatureAddUp() {
        // Sulu's 6 counts on top of another creature's own power: crew 3 needs only Sulu, but both may be tapped
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Heart of Kiran");
        checkPlayableAbility("with Sulu", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Crew 3", true);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void stationsAsThoughHisPowerWereTripled() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Class-F Shuttlecraft");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Station");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Class-F Shuttlecraft", CounterType.CHARGE, 6);
    }

    @Test public void otherCreaturesStationNormally() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Class-F Shuttlecraft");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Station");
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertCounterCount(playerA, "Class-F Shuttlecraft", CounterType.CHARGE, 2);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRC:185] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRC", info.getSetCode());
            Assert.assertEquals("185", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
