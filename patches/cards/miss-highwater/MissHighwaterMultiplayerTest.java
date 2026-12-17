package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestCommander3PlayersFFA;

public class MissHighwaterMultiplayerTest extends CardTestCommander3PlayersFFA {
    private static final String CARD = "Miss Highwater";

    @Test public void losingWithAContractCopiesTheirArtifactsAndCreatures() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerB, "Ornithopter");
        addCard(Zone.BATTLEFIELD, playerB, "Forest");
        attack(1, playerA, CARD, playerB);
        setChoice(playerB, true);
        runCode("playerB loses", 1, PhaseStep.POSTCOMBAT_MAIN, playerA,
                (info, player, game) -> game.getPlayer(playerB.getId()).lost(game));
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        Assert.assertTrue(playerB.hasLost());
        assertPermanentCount(playerA, "Grizzly Bears", 1);
        assertPermanentCount(playerA, "Ornithopter", 1);
        assertPermanentCount(playerA, "Forest", 0);
    }

    @Test public void losingWithoutAContractCopiesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Grizzly Bears");
        attack(1, playerA, CARD, playerB);
        setChoice(playerB, false);
        runCode("playerB loses", 1, PhaseStep.POSTCOMBAT_MAIN, playerA,
                (info, player, game) -> game.getPlayer(playerB.getId()).lost(game));
        setStopAt(1, PhaseStep.END_TURN);
        setStrictChooseMode(true);
        execute();
        Assert.assertTrue(playerB.hasLost());
        assertPermanentCount(playerA, "Grizzly Bears", 0);
    }
}
