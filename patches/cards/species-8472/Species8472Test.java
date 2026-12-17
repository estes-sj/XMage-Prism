package org.mage.test.cards.single.prism;

import mage.abilities.keyword.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.Filter;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.player.TestPlayer;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class Species8472Test extends CardTestPlayerBase {
    private static final String CARD = "Species 8472";

    @Test public void gainsLifeForDifferentlyNamedLands() {
        addCard(Zone.HAND, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest", 3);
        addCard(Zone.BATTLEFIELD, playerA, "Island", 2);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, CARD);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, CARD, 1);
        assertLife(playerA, 23);
    }

    @Test public void artifactCreaturesCannotBlockIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Steel Wall");
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        attack(1, playerA, CARD);
        runCode("blockers", 1, PhaseStep.DECLARE_ATTACKERS, playerA, (info, player, game) -> {
            mage.game.permanent.Permanent attacker = game.getBattlefield().getAllActivePermanents().stream()
                    .filter(p -> p.getName().equals(CARD)).findFirst().get();
            for (mage.game.permanent.Permanent p : game.getBattlefield().getAllActivePermanents(playerB.getId())) {
                Assert.assertEquals(p.getName(), !p.getName().equals("Steel Wall"), p.canBlock(attacker.getId(), game));
            }
        });
        setStopAt(1, PhaseStep.DECLARE_ATTACKERS);
        execute();
    }

    @Test public void opposingArtifactAbilitiesCannotTargetIt() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Icy Manipulator");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        activateAbility(2, PhaseStep.UPKEEP, playerB, "{1}, {T}: Tap target", CARD);
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        try {
            execute();
            Assert.fail("the ability must not be able to target " + CARD);
        } catch (Throwable e) {
            Assert.assertTrue(String.valueOf(e.getMessage()), String.valueOf(e.getMessage()).contains("Can't find ability to activate command"));
        }
    }

    @Test public void otherCreaturesAreTargetable() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Icy Manipulator");
        addCard(Zone.BATTLEFIELD, playerB, "Mountain");
        activateAbility(2, PhaseStep.UPKEEP, playerB, "{1}, {T}: Tap target", "Grizzly Bears");
        setStopAt(2, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertTapped("Grizzly Bears", true);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:214] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("214", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
