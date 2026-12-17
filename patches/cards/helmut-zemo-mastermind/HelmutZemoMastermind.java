package mage.cards.h;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.AttacksTriggeredAbility;
import mage.abilities.dynamicvalue.common.SourcePermanentPowerValue;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.MayCastTargetCardEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.ComparisonType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.counters.CounterType;
import mage.filter.FilterCard;
import mage.filter.common.FilterInstantOrSorceryCard;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.target.common.TargetCardInYourGraveyard;
import mage.target.targetadjustment.ManaValueTargetAdjuster;

import java.util.UUID;

/**
 * Modeled on Chandra, Acolyte of Flame (MayCastTargetCardEffect with exile replacement) and Aryel (target adjuster).
 *
 * @author Prism
 */
public final class HelmutZemoMastermind extends CardImpl {

    public HelmutZemoMastermind(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN, SubType.NOBLE, SubType.VILLAIN);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // Whenever Helmut Zemo attacks, you may cast target instant or sorcery card with mana value less than or equal to his power from your graveyard.
        // If that spell would be put into your graveyard, exile it instead. If you cast a spell this way, put a +1/+1 counter on Helmut Zemo.
        Ability ability = new AttacksTriggeredAbility(new HelmutZemoMastermindEffect());
        ability.addTarget(new TargetCardInYourGraveyard(new FilterInstantOrSorceryCard("instant or sorcery card from your graveyard")));
        ability.setTargetAdjuster(new ManaValueTargetAdjuster(SourcePermanentPowerValue.NOT_NEGATIVE, ComparisonType.OR_LESS));
        this.addAbility(ability);
    }

    private HelmutZemoMastermind(final HelmutZemoMastermind card) {
        super(card);
    }

    @Override
    public HelmutZemoMastermind copy() {
        return new HelmutZemoMastermind(this);
    }
}

class HelmutZemoMastermindEffect extends OneShotEffect {

    HelmutZemoMastermindEffect() {
        super(Outcome.PlayForFree);
        staticText = "you may cast target instant or sorcery card with mana value less than or equal to his power from your graveyard. "
                + "If that spell would be put into your graveyard, exile it instead. "
                + "If you cast a spell this way, put a +1/+1 counter on {this}";
    }

    private HelmutZemoMastermindEffect(final HelmutZemoMastermindEffect effect) {
        super(effect);
    }

    @Override
    public HelmutZemoMastermindEffect copy() {
        return new HelmutZemoMastermindEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        MayCastTargetCardEffect cast = new MayCastTargetCardEffect(true);
        cast.setTargetPointer(getTargetPointer().copy());
        if (!cast.apply(game, source)) {
            return false;
        }
        Permanent permanent = source.getSourcePermanentIfItStillExists(game);
        if (permanent != null) {
            permanent.addCounters(CounterType.P1P1.createInstance(), source.getControllerId(), source, game);
        }
        return true;
    }
}
