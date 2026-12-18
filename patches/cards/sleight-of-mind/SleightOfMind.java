package mage.cards.s;

import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.target.common.TargetSpellOrPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class SleightOfMind extends CardImpl {

    public SleightOfMind(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{U}");

        // Change the text of target spell or permanent by replacing all instances of one color word with another.
        this.getSpellAbility().addEffect(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.COLOR));
        this.getSpellAbility().addTarget(new TargetSpellOrPermanent());
    }

    private SleightOfMind(final SleightOfMind card) {
        super(card);
    }

    @Override
    public SleightOfMind copy() {
        return new SleightOfMind(this);
    }
}
