package mage.cards.a;

import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.target.common.TargetSpellOrPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class ArtificialEvolution extends CardImpl {
    public ArtificialEvolution(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{U}");

        // Change the text of target spell or permanent by replacing all instances of one creature type with another. The new creature type can't be Wall.
        this.getSpellAbility().addEffect(new ChangeTextTargetEffect(Duration.EndOfGame, false, TextChange.Kind.CREATURE_TYPE)
                .setText("change the text of target spell or permanent by replacing all instances of one creature type with another. The new creature type can't be Wall"));
        this.getSpellAbility().addTarget(new TargetSpellOrPermanent());
    }

    private ArtificialEvolution(final ArtificialEvolution card) {
        super(card);
    }

    @Override
    public ArtificialEvolution copy() {
        return new ArtificialEvolution(this);
    }
}
