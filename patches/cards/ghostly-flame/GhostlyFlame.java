package mage.cards.g;

import mage.abilities.common.ColorlessDamageSourcesAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;

import java.util.UUID;

/**
 * @author Prism
 */
public final class GhostlyFlame extends CardImpl {

    public GhostlyFlame(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{B}{R}");

        // Black and/or red permanents and spells are colorless sources of damage.
        this.addAbility(new ColorlessDamageSourcesAbility());
    }

    private GhostlyFlame(final GhostlyFlame card) {
        super(card);
    }

    @Override
    public GhostlyFlame copy() {
        return new GhostlyFlame(this);
    }
}
