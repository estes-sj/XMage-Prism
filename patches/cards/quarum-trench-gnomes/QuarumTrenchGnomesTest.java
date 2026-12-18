package org.mage.test.cards.single.prism;

import mage.constants.PhaseStep;
import mage.constants.Zone;
import org.junit.Assert;
import org.junit.Test;
import org.mage.test.serverside.base.CardTestPlayerBase;

public class QuarumTrenchGnomesTest extends CardTestPlayerBase {
    private static final String CARD = "Quarum Trench Gnomes";
    private static final String ABILITY = "{T}: If target Plains is tapped for mana";
    private static final String LIONS = "Savannah Lions"; // {W}

    private void affect(String plains) {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        activateAbility(1, PhaseStep.UPKEEP, playerA, ABILITY, plains);
    }

    @Test
    public void thePlainsNoLongerMakesWhite() {
        affect("Snow-Covered Plains");
        addCard(Zone.HAND, playerA, LIONS);
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Plains");

        checkPlayableAbility("no white left", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + LIONS, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
    }

    @Test
    public void otherPlainsStillMakeWhite() {
        affect("Snow-Covered Plains");
        addCard(Zone.HAND, playerA, LIONS);
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Plains");
        addCard(Zone.BATTLEFIELD, playerA, "Plains");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, LIONS);

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, LIONS, 1);
    }

    @Test
    public void theAffectedPlainsStillPaysGenericCosts() {
        affect("Snow-Covered Plains");
        addCard(Zone.HAND, playerA, "Grizzly Bears");
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Plains");
        addCard(Zone.BATTLEFIELD, playerA, "Forest");
        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, "Grizzly Bears");

        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, "Grizzly Bears", 1);
    }

    @Test
    public void theEffectLastsAfterTheGnomesAreGone() {
        affect("Snow-Covered Plains");
        addCard(Zone.HAND, playerA, LIONS);
        addCard(Zone.HAND, playerA, "Lightning Bolt");
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Plains");
        addCard(Zone.BATTLEFIELD, playerA, "Mountain");
        castSpell(1, PhaseStep.UPKEEP, playerA, "Lightning Bolt", CARD);

        checkPlayableAbility("still no white", 1, PhaseStep.PRECOMBAT_MAIN, playerA, "Cast " + LIONS, false);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertGraveyardCount(playerA, CARD, 1);
    }

    @Test
    public void withoutTheAbilityTheSamePlainsMakesWhite() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, LIONS);
        addCard(Zone.BATTLEFIELD, playerA, "Snow-Covered Plains");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, LIONS);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, LIONS, 1);
    }

    @Test
    public void aPlainsThatIsNotTargetedIsNotChanged() {
        addCard(Zone.BATTLEFIELD, playerA, CARD);
        addCard(Zone.HAND, playerA, LIONS);
        addCard(Zone.BATTLEFIELD, playerA, "Plains");

        castSpell(1, PhaseStep.PRECOMBAT_MAIN, playerA, LIONS);
        setStopAt(1, PhaseStep.BEGIN_COMBAT);
        execute();
        assertPermanentCount(playerA, LIONS, 1);
    }

    @Test
    public void savedDeck() throws Exception {
        java.nio.file.Path file = java.nio.file.Files.createTempFile("prism", ".dck");
        try {
            java.nio.file.Files.write(file, ("1 [LEG:162] " + CARD + "\n").getBytes("UTF-8"));
            mage.cards.decks.DeckCardInfo info = new mage.cards.decks.importer.DckDeckImporter()
                    .importDeck(file.toString(), false).getCards().get(0);
            Assert.assertEquals(CARD, info.getCardName());
            Assert.assertEquals("LEG", info.getSetCode());
            Assert.assertEquals("162", info.getCardNumber());
        } finally {
            java.nio.file.Files.deleteIfExists(file);
        }
    }
}
