package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class MissHighwaterTest extends CardTestPlayerBase {
    private static final String CARD = "Miss Highwater";

    @Test public void acceptDiscardsDrawsSevenAndGetsContract() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Island", 2);
        attack(1, playerA, CARD, playerB);
        setChoice(playerB, true);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 15);
        assertHandCount(playerB, 7);
        assertGraveyardCount(playerB, "Island", 2);
        Assert.assertEquals(1, playerB.getCountersCount("contract"));
    }

    @Test public void declineKeepsHand() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerB, "Island", 2);
        attack(1, playerA, CARD, playerB);
        setChoice(playerB, false);
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertHandCount(playerB, 2);
        Assert.assertEquals(0, playerB.getCountersCount("contract"));
    }

    @Test public void noTriggerOnceTheyHaveAContract() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        runCode("playerB already has a contract", 1, PhaseStep.PRECOMBAT_MAIN, playerA, (info, player, game) -> {
            mage.abilities.Ability source = getPermanent(CARD, playerA).getAbilities().get(0);
            game.getPlayer(playerB.getId()).addCounters(new mage.counters.Counter("contract"), playerA.getId(), source, game);
        });
        attack(1, playerA, CARD, playerB);
        // strict mode fails if playerB is asked to discard their hand
        setStopAt(1, PhaseStep.END_COMBAT);
        setStrictChooseMode(true);
        execute();
        assertLife(playerB, 15);
        Assert.assertEquals(1, playerB.getCountersCount("contract"));
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [MBC:16] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("MBC", info.getSetCode());
            Assert.assertEquals("16", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
