package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class LwaxanaTroiCharmingGuestTest extends CardTestPlayerBase {
    private static final String CARD = "Lwaxana Troi, Charming Guest";
    private static final String HELLRIDER = "Hellrider"; // 3/3 haste, "whenever a creature you control attacks" deals 1

    private void setup() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.BATTLEFIELD, playerA, HELLRIDER);
        addCard(Zone.BATTLEFIELD, playerA, "Mountain", 2);
    }

    @Test public void chosenCreatureTriggersAnAdditionalTime() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}", HELLRIDER);
        attack(1, playerA, HELLRIDER);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertTapped(CARD, true);
        assertLife(playerB, 20 - 2 - 3);
    }

    @Test public void withoutTheAbilityItTriggersOnce() {
        setup();
        attack(1, playerA, HELLRIDER);
        setStopAt(1, PhaseStep.END_COMBAT);
        execute();
        assertLife(playerB, 20 - 1 - 3);
    }

    @Test public void staysWhileLwaxanaIsKeptTapped() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}", HELLRIDER);
        setChoice(playerA, false); // do not untap Lwaxana in turn 3
        attack(3, playerA, HELLRIDER);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertTapped(CARD, true);
        assertLife(playerB, 20 - 2 - 3);
    }

    @Test public void endsWhenLwaxanaUntaps() {
        setup();
        activateAbility(1, PhaseStep.PRECOMBAT_MAIN, playerA, "{2}, {T}", HELLRIDER);
        setChoice(playerA, true); // untap Lwaxana in turn 3
        attack(3, playerA, HELLRIDER);
        setStopAt(3, PhaseStep.END_COMBAT);
        execute();
        assertTapped(CARD, false);
        assertLife(playerB, 20 - 1 - 3);
    }

    @Test public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [TRK:157] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("TRK", info.getSetCode());
            Assert.assertEquals("157", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
