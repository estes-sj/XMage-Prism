package mage.cards.i;

import mage.MageInt;
import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.common.CopyPermanentEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.target.TargetPermanent;
import mage.util.functions.CopyApplier;

import java.util.UUID;

/**
 * @author Prism
 */
public final class ImpossibleMan extends CardImpl {

    public ImpossibleMan(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.ALIEN);
        this.subtype.add(SubType.SHAPESHIFTER);
        this.power = new MageInt(1);
        this.toughness = new MageInt(4);

        // Flying
        this.addAbility(FlyingAbility.getInstance());

        // {2}{U}: Impossible Man becomes a copy of another target permanent until end of turn, except his name is Impossible Man.
        Ability ability = new SimpleActivatedAbility(new CopyPermanentEffect(
                StaticFilters.FILTER_ANOTHER_PERMANENT, new ImpossibleManCopyApplier(), true
        ).setDuration(Duration.EndOfTurn).setText(
                "{this} becomes a copy of another target permanent until end of turn, except his name is Impossible Man"
        ), new ManaCostsImpl<>("{2}{U}"));
        ability.addTarget(new TargetPermanent(StaticFilters.FILTER_ANOTHER_PERMANENT));
        this.addAbility(ability);
    }

    private ImpossibleMan(final ImpossibleMan card) {
        super(card);
    }

    @Override
    public ImpossibleMan copy() {
        return new ImpossibleMan(this);
    }
}

class ImpossibleManCopyApplier extends CopyApplier {

    @Override
    public boolean apply(Game game, MageObject blueprint, Ability source, UUID copyToObjectId) {
        blueprint.setName("Impossible Man");
        return true;
    }
}
