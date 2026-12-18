package mage.cards.m;

import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.target.TargetPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class MindBend extends CardImpl {
    public MindBend(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{U}");

        // Change the text of target permanent by replacing all instances of one color word with another or one basic land type with another.
        this.getSpellAbility().addEffect(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.COLOR, TextChange.Kind.BASIC_LAND_TYPE));
        this.getSpellAbility().addTarget(new TargetPermanent());
    }

    private MindBend(final MindBend card) {
        super(card);
    }

    @Override
    public MindBend copy() {
        return new MindBend(this);
    }
}
