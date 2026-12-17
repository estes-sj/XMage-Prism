package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class TheNeedsOfTheManyTest extends CardTestPlayerBase {
    private static final String CARD = "The Needs of the Many";

    @Test public void protectsCreaturesAndPlayerThenExiles() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Pillarfield Ox");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, "Grizzly Bears", 1);
        assertAbility(playerA, "Pillarfield Ox", HexproofAbility.getInstance(), true);
        assertAbility(playerA, "Pillarfield Ox", IndestructibleAbility.getInstance(), true);
        assertExileCount(playerA, CARD, 1);
        assertGraveyardCount(playerA, CARD, 0);
    }

    @Test public void protectedCreaturesCannotBeTargeted() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Pillarfield Ox");
        addCard(Zone.HAND, playerB, "Doom Blade");
        addCard(Zone.BATTLEFIELD, playerB, "Swamp", 2);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        castSpell(1, PhaseStep.BEGIN_COMBAT, playerB, "Doom Blade", "Pillarfield Ox");
        setStopAt(1, PhaseStep.END_TURN);
        try {
            execute();
            Assert.fail("Doom Blade must not be able to target the Ox");
        } catch (Throwable e) {
            Assert.assertTrue(String.valueOf(e.getMessage()), String.valueOf(e.getMessage()).contains("Can't find ability to activate command"));
        }
    }

    @Test public void preventsDamageToYou() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Hill Giant");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setChoice(playerA, "Grizzly Bears");
        attack(2, playerB, "Hill Giant");
        setStopAt(2, PhaseStep.POSTCOMBAT_MAIN);
        execute();
        assertLife(playerA, 20);
    }

    @Test public void needsACreatureToSacrifice() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Plains", 2);
        checkPlayableAbility("no creature to sacrifice", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + CARD, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:25] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("25", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
