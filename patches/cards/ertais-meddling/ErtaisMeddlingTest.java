package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import mage.counters.CounterType;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class ErtaisMeddlingTest extends CardTestPlayerBase {
    private static final String CARD = "Ertai's Meddling";
    private static final String BOLT = "Lightning Bolt";

    private void boltDelayed(int x) {
        addCard(Zone.HAND, playerA, BOLT);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        addCard(Zone.HAND, playerB, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 1 + x);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, CARD, BOLT, BOLT, StackClause.WHILE_ON_STACK);
        setChoice(playerB, "X=" + x);
    }

    @Test
    public void delayedOneUpkeep() {
        boltDelayed(1);

        setStopAt(2, PhaseStep.END_TURN);
        execute();
        assertExileCount(playerA, BOLT, 1);
        assertCounterOnExiledCardCount(BOLT, CounterType.DELAY, 1);
        assertLife(playerB, 20);
    }

    @Test
    public void comesBackAtItsControllersUpkeepWithItsTarget() {
        boltDelayed(1);

        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertExileCount(playerA, BOLT, 0);
        assertGraveyardCount(playerA, BOLT, 1);
        assertLife(playerB, 17);
    }

    @Test
    public void twoCountersWaitTwoUpkeeps() {
        boltDelayed(2);

        setStopAt(3, PhaseStep.END_TURN);
        execute();
        assertExileCount(playerA, BOLT, 1);
        assertCounterOnExiledCardCount(BOLT, CounterType.DELAY, 1);
        assertLife(playerB, 20);
    }

    @Test
    public void twoCountersResolveOnTheSecondUpkeep() {
        boltDelayed(2);

        setStopAt(5, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertGraveyardCount(playerA, BOLT, 1);
        assertLife(playerB, 17);
    }

    @Test
    public void putOnTheStackIsNotCast() {
        // Young Pyromancer: whenever you cast an instant or sorcery spell, create a 1/1 Elemental
        addCard(Zone.BATTLEFIELD, playerA, "Young Pyromancer");
        boltDelayed(1);

        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerB, 17);
        assertPermanentCount(playerA, "Elemental Token", 1); // the first cast only
    }

    @Test
    public void cardThatLeftExileStaysWhereItIs() {
        boltDelayed(1);
        // Pull from Eternity: put target face-up exiled card into its owner's graveyard
        addCard(Zone.HAND, playerB, "Pull from Eternity");
        addCard(Zone.BATTLEFIELD, playerB, "Plains");
        castSpell(2, PhaseStep.PRECOMBAT_MAIN, playerB, "Pull from Eternity", BOLT);

        setStopAt(5, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertGraveyardCount(playerA, BOLT, 1);
        assertLife(playerB, 20);
    }

    @Test
    public void xCannotBeZero() {
        addCard(Zone.HAND, playerB, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 1);
        addCard(Zone.HAND, playerA, BOLT);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, BOLT, playerB);
        checkPlayableAbility("no X of 0", 1, PhaseStep.PRECOMBAT_MAIN, playerB, "Cast " + CARD, false);

        setStopAt(1, PhaseStep.END_TURN);
        execute();
        assertLife(playerB, 17);
    }

    @Test
    public void xIsKeptWhenItComesBack() {
        // Blaze: deals X damage to any target
        addCard(Zone.HAND, playerA, "Blaze");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 4);
        addCard(Zone.HAND, playerB, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 2);

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Blaze", playerB);
        setChoice(playerA, "X=3");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, CARD, "Blaze", "Blaze", StackClause.WHILE_ON_STACK);
        setChoice(playerB, "X=1");

        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertLife(playerB, 17);
    }

    @Test
    public void flashbackSpellIsExiledWhenItResolves() {
        // Think Twice: draw a card; flashback {2}{U}
        addCard(Zone.GRAVEYARD, playerA, "Think Twice");
        addCard(Zone.BATTLEFIELD, playerA, "Island", 3);
        addCard(Zone.HAND, playerB, CARD);
        addCard(Zone.BATTLEFIELD, playerB, "Island", 2);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Flashback");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerB, CARD, "Think Twice", "Think Twice", StackClause.WHILE_ON_STACK);
        setChoice(playerB, "X=1");

        setStopAt(3, PhaseStep.PRECOMBAT_MAIN);
        execute();
        assertExileCount(playerA, "Think Twice", 1);
        assertGraveyardCount(playerA, "Think Twice", 0);
        assertCounterOnExiledCardCount("Think Twice", CounterType.DELAY, 0);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TMP:61] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TMP", info.getSetCode());
            Assert.assertEquals("61", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
