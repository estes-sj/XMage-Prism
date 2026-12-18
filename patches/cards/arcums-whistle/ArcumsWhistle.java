package mage.cards.a;

import mage.abilities.Ability;
import mage.abilities.common.ActivateIfConditionActivatedAbility;
import mage.abilities.common.delayed.AtTheBeginOfNextEndStepDelayedTriggeredAbility;
import mage.abilities.condition.common.BeforeAttackersAreDeclaredCondition;
import mage.abilities.condition.common.TargetAttackedThisTurnCondition;
import mage.abilities.condition.InvertCondition;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.dynamicvalue.common.TargetManaValue;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.DestroyTargetEffect;
import mage.abilities.effects.common.DoUnlessTargetPlayerOrTargetsControllerPaysEffect;
import mage.abilities.effects.common.combat.AttacksIfAbleTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.TargetController;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.Predicates;
import mage.filter.predicate.permanent.ControlledFromStartOfControllerTurnPredicate;
import mage.game.Game;
import mage.target.TargetPermanent;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;

/**
 * Analogs: Nettling Imp (same target, attacks if able, destroy it at the end step if it did not attack) and the
 * "unless that player pays" effects. The creature's controller (the active player) is the one who may pay.
 */
public final class ArcumsWhistle extends CardImpl {

    private static final FilterCreaturePermanent filter = new FilterCreaturePermanent("non-Wall creature the active player has controlled continuously since the beginning of the turn");

    static {
        filter.add(Predicates.not(SubType.WALL.getPredicate()));
        filter.add(new ControlledFromStartOfControllerTurnPredicate());
        filter.add(TargetController.ACTIVE.getControllerPredicate());
    }

    public ArcumsWhistle(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{3}");

        // {3}, {T}: Choose target non-Wall creature the active player has controlled continuously since the beginning of the turn.
        // That player may pay {X}, where X is that creature's mana value. If they don't pay, the creature attacks this turn if able,
        // and at the beginning of the next end step, destroy it if it didn't attack this turn.
        // Activate only before attackers are declared.
        DoUnlessTargetPlayerOrTargetsControllerPaysEffect effect = new DoUnlessTargetPlayerOrTargetsControllerPaysEffect(
                new AttacksIfAbleTargetEffect(Duration.EndOfTurn), TargetManaValue.CREATURE);
        effect.addEffect(new ArcumsWhistleDestroyEffect());
        effect.setText("choose target non-Wall creature the active player has controlled continuously since the beginning of the turn. "
                + "That player may pay {X}, where X is that creature's mana value. If they don't pay, the creature attacks this turn if able, "
                + "and at the beginning of the next end step, destroy it if it didn't attack this turn");
        Ability ability = new ActivateIfConditionActivatedAbility(effect, new ManaCostsImpl<>("{3}"), BeforeAttackersAreDeclaredCondition.instance);
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetPermanent(filter));
        this.addAbility(ability);
    }

    private ArcumsWhistle(final ArcumsWhistle card) {
        super(card);
    }

    @Override
    public ArcumsWhistle copy() {
        return new ArcumsWhistle(this);
    }
}

class ArcumsWhistleDestroyEffect extends OneShotEffect {

    ArcumsWhistleDestroyEffect() {
        super(Outcome.DestroyPermanent);
        staticText = "destroy it at the beginning of the next end step if it didn't attack this turn";
    }

    private ArcumsWhistleDestroyEffect(final ArcumsWhistleDestroyEffect effect) {
        super(effect);
    }

    @Override
    public ArcumsWhistleDestroyEffect copy() {
        return new ArcumsWhistleDestroyEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        DestroyTargetEffect effect = new DestroyTargetEffect();
        effect.setTargetPointer(new FixedTarget(source.getFirstTarget(), game));
        AtTheBeginOfNextEndStepDelayedTriggeredAbility delayedAbility = new AtTheBeginOfNextEndStepDelayedTriggeredAbility(
                effect, TargetController.ANY, new InvertCondition(TargetAttackedThisTurnCondition.instance));
        delayedAbility.getTargets().addAll(source.getTargets());
        game.addDelayedTriggeredAbility(delayedAbility, source);
        return true;
    }
}
