package mage.cards.t;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldTriggeredAbility;
import mage.abilities.common.SacrificePermanentTriggeredAbility;
import mage.abilities.costs.common.PayLifeCost;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.keyword.IndestructibleAbility;
import mage.abilities.keyword.TrampleAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetOpponent;
import mage.target.common.TargetSacrifice;

import java.util.UUID;

/**
 * Analogs: Lord of the Pit (TargetSacrifice + sacrifice), Mindclaw Shaman style custom one-shot, Mayhem Devil
 * (SacrificePermanentTriggeredAbility).
 */
public final class TresserhornsLordReturned extends CardImpl {

    public TresserhornsLordReturned(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}{B}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.ZOMBIE);
        this.subtype.add(SubType.NOBLE);
        this.power = new MageInt(10);
        this.toughness = new MageInt(4);

        // Trample, indestructible
        this.addAbility(TrampleAbility.getInstance());
        this.addAbility(IndestructibleAbility.getInstance());

        // When Tresserhorn's Lord enters, sacrifice him unless you sacrifice three creatures, pay 3 life, and have target opponent draw three cards.
        Ability ability = new EntersBattlefieldTriggeredAbility(new TresserhornsLordReturnedEffect());
        ability.addTarget(new TargetOpponent());
        this.addAbility(ability);

        // Whenever you sacrifice a creature, draw a card.
        this.addAbility(new SacrificePermanentTriggeredAbility(
                new DrawCardSourceControllerEffect(1), StaticFilters.FILTER_PERMANENT_A_CREATURE
        ));
    }

    private TresserhornsLordReturned(final TresserhornsLordReturned card) {
        super(card);
    }

    @Override
    public TresserhornsLordReturned copy() {
        return new TresserhornsLordReturned(this);
    }
}

class TresserhornsLordReturnedEffect extends OneShotEffect {

    TresserhornsLordReturnedEffect() {
        super(Outcome.Sacrifice);
        staticText = "sacrifice him unless you sacrifice three creatures, pay 3 life, "
                + "and have target opponent draw three cards";
    }

    private TresserhornsLordReturnedEffect(final TresserhornsLordReturnedEffect effect) {
        super(effect);
    }

    @Override
    public TresserhornsLordReturnedEffect copy() {
        return new TresserhornsLordReturnedEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Player opponent = game.getPlayer(source.getFirstTarget());
        PayLifeCost lifeCost = new PayLifeCost(3);
        TargetSacrifice target = new TargetSacrifice(3, StaticFilters.FILTER_CONTROLLED_CREATURE);
        if (opponent != null
                && target.canChoose(controller.getId(), source, game)
                && lifeCost.canPay(source, source, controller.getId(), game)
                && controller.chooseUse(Outcome.Benefit,
                "Sacrifice three creatures, pay 3 life, and have " + opponent.getName() + " draw three cards? "
                        + "(Otherwise sacrifice Tresserhorn's Lord)", source, game)) {
            controller.choose(Outcome.Sacrifice, target, source, game);
            if (target.getTargets().size() == 3 && lifeCost.pay(source, game, source, controller.getId(), true)) {
                for (UUID id : target.getTargets()) {
                    Permanent permanent = game.getPermanent(id);
                    if (permanent != null) {
                        permanent.sacrifice(source, game);
                    }
                }
                opponent.drawCards(3, source, game);
                return true;
            }
        }
        Permanent sourcePermanent = source.getSourcePermanentIfItStillExists(game);
        if (sourcePermanent != null) {
            sourcePermanent.sacrifice(source, game);
        }
        return true;
    }
}
