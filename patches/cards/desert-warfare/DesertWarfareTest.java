package org.mage.test.cards.single.prism;

import mage.abilities.keyword.HasteAbility;
import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class DesertWarfareTest extends CardTestPlayerBase {
    private static final String CARD = "Desert Warfare";
    private static final String DESERT = "Desert"; // Land - Desert
    private static final String ORB = "Zuran Orb"; // Sacrifice a land: You gain 2 life.
    private static final String ORB_ABILITY = "Sacrifice a land: You gain 2 life.";
    private static final String SAND_WARRIOR = "Sand Warrior Token";

    @Test
    public void sacrificedDesertReturnsAtEndStep() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, DESERT);
        addCard(Zone.BATTLEFIELD, playerA, ORB);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ORB_ABILITY);
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertPermanentCount(playerA, DESERT, 1);
        assertGraveyardCount(playerA, DESERT, 0);
    }

    @Test
    public void sacrificedNonDesertDoesNothing() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, ORB);

        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ORB_ABILITY);
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertPermanentCount(playerA, "Forest", 0);
        assertGraveyardCount(playerA, "Forest", 1);
    }

    @Test
    public void discardedDesertReturns() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
        addCard(Zone.HAND, playerA, DESERT);
        addCard(Zone.HAND, playerA, "Tormenting Voice"); // discard a card, draw two

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Tormenting Voice");
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertPermanentCount(playerA, DESERT, 1);
        assertGraveyardCount(playerA, DESERT, 0);
    }

    @Test
    public void milledDesertsReturn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, "Island");
        skipInitShuffling();
        removeAllCardsFromLibrary(playerA);
        addCard(Zone.LIBRARY, playerA, "Wastes", 3);
        addCard(Zone.LIBRARY, playerA, DESERT, 2); // on top
        addCard(Zone.HAND, playerA, "Thought Scour"); // target player mills two cards, draw a card

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Thought Scour", playerA);
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertPermanentCount(playerA, DESERT, 2);
        assertGraveyardCount(playerA, DESERT, 0);
    }

    @Test
    public void destroyedDesertDoesNotReturn() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, DESERT);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 3);
        addCard(Zone.HAND, playerA, "Stone Rain");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Stone Rain", DESERT);
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertPermanentCount(playerA, DESERT, 0);
        assertGraveyardCount(playerA, DESERT, 1);
    }

    @Test
    public void desertExiledBeforeEndStepStaysExiled() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, DESERT);
        addCard(Zone.BATTLEFIELD, playerA, ORB);
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        addCard(Zone.BATTLEFIELD, playerA, "Scavenging Ooze");

        // sacrifice the Desert (the only land that is not a Forest is chosen explicitly)
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, ORB_ABILITY);
        setChoice(playerA, DESERT);
        activateAbility(1, PhaseStep.POSTCOMBAT_MAIN, playerA, "{G}: Exile target card from a graveyard", DESERT);
        setStopAt(1, PhaseStep.CLEANUP);
        execute();

        assertExileCount(playerA, DESERT, 1);
        assertPermanentCount(playerA, DESERT, 0);
        assertGraveyardCount(playerA, DESERT, 0);
    }

    @Test
    public void fiveDesertsMakeFiveHastySandWarriors() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, DESERT, 5);

        attack(1, playerA, SAND_WARRIOR);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();

        assertTokenCount(playerA, SAND_WARRIOR, 5);
        assertAbility(playerA, SAND_WARRIOR, HasteAbility.getInstance(), true, 5);
        assertLife(playerB, 19); // one hasty token attacked the turn it was made
    }

    @Test
    public void fourDesertsMakeNoTokens() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, DESERT, 4);

        setStopAt(1, PhaseStep.END_COMBAT);
        execute();

        assertTokenCount(playerA, SAND_WARRIOR, 0);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [M3C:64] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("M3C", info.getSetCode());
            Assert.assertEquals("64", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
