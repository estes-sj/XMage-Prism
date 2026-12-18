package mage.cards.m;

import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.target.common.TargetSpellOrPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class MagicalHack extends CardImpl {

    public MagicalHack(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{U}");

        // Change the text of target spell or permanent by replacing all instances of one basic land type with another.
        this.getSpellAbility().addEffect(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.BASIC_LAND_TYPE));
        this.getSpellAbility().addTarget(new TargetSpellOrPermanent());
    }

    private MagicalHack(final MagicalHack card) {
        super(card);
    }

    @Override
    public MagicalHack copy() {
        return new MagicalHack(this);
    }
}
