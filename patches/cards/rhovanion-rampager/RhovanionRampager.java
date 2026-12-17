package mage.cards.r;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.AttacksTriggeredAbility;
import mage.abilities.common.DiesSourceTriggeredAbility;
import mage.abilities.costs.common.SacrificeTargetCost;
import mage.abilities.dynamicvalue.common.SourcePermanentPowerValue;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.keyword.AmassEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.counters.CounterType;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;

import java.util.UUID;

/**
 * @author Prism
 */
public final class RhovanionRampager extends CardImpl {

    public RhovanionRampager(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{B}");

        this.subtype.add(SubType.WOLF);
        this.power = new MageInt(3);
        this.toughness = new MageInt(2);

        // Whenever this creature attacks, you may sacrifice another creature. If you do, put a number of +1/+1 counters on this creature equal to the sacrificed creature's power.
        this.addAbility(new AttacksTriggeredAbility(new RhovanionRampagerEffect()));

        // When this creature dies, amass Goblins X, where X is this creature's power.
        this.addAbility(new DiesSourceTriggeredAbility(new AmassEffect(SourcePermanentPowerValue.NOT_NEGATIVE, SubType.GOBLIN)));
    }

    private RhovanionRampager(final RhovanionRampager card) {
        super(card);
    }

    @Override
    public RhovanionRampager copy() {
        return new RhovanionRampager(this);
    }
}

class RhovanionRampagerEffect extends OneShotEffect {

    RhovanionRampagerEffect() {
        super(Outcome.BoostCreature);
        staticText = "you may sacrifice another creature. If you do, put a number of +1/+1 counters on {this} "
                + "equal to the sacrificed creature's power";
    }

    private RhovanionRampagerEffect(final RhovanionRampagerEffect effect) {
        super(effect);
    }

    @Override
    public RhovanionRampagerEffect copy() {
        return new RhovanionRampagerEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        SacrificeTargetCost cost = new SacrificeTargetCost(StaticFilters.FILTER_CONTROLLED_ANOTHER_CREATURE);
        if (!cost.canPay(source, source, controller.getId(), game)
                || !controller.chooseUse(Outcome.BoostCreature, "Sacrifice another creature?", source, game)
                || !cost.pay(source, game, source, controller.getId(), true)) {
            return false;
        }
        // the cost keeps copies taken before the sacrifice: the power as it last existed on the battlefield
        int power = cost.getPermanents().stream().mapToInt(p -> Math.max(0, p.getPower().getValue())).sum();
        Permanent permanent = source.getSourcePermanentIfItStillExists(game);
        if (permanent != null && power > 0) {
            permanent.addCounters(CounterType.P1P1.createInstance(power), controller.getId(), source, game);
        }
        return true;
    }
}
