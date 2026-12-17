package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class IsolinearProcessorTest extends CardTestPlayerBase {
    private static final String CARD = "Isolinear Processor";

    @Test public void paysForAnArtifactSpell() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, "Sol Ring");
        activateManaAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{T}: Add {C}");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Sol Ring");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Sol Ring", 1);
    }

    @Test public void cannotHelpPayForACreature() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        checkPlayableAbility("creature needs two other mana", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast Grizzly Bears", false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void loots() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}: Draw a card, then discard a card");
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertHandCount(playerA, 1);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:266] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("266", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
