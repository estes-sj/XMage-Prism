package mage.cards.s;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.AttacksAloneControlledTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.continuous.BoostTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.ObjectSourcePlayer;
import mage.filter.predicate.ObjectSourcePlayerPredicate;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;

/**
 * @author Prism
 */
public final class StrategicIntervention extends CardImpl {

    private static final FilterCreaturePermanent filter
            = new FilterCreaturePermanent("creature defending player controls");

    static {
        filter.add(StrategicInterventionPredicate.instance);
    }

    public StrategicIntervention(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{W}");

        // Whenever a creature you control attacks alone, it gets +1/+1 until end of turn. Tap up to one target creature defending player controls.
        Ability ability = new StrategicInterventionTriggeredAbility();
        ability.addTarget(new TargetPermanent(0, 1, filter));
        this.addAbility(ability);
    }

    private StrategicIntervention(final StrategicIntervention card) {
        super(card);
    }

    @Override
    public StrategicIntervention copy() {
        return new StrategicIntervention(this);
    }
}

/**
 * Remembers the lone attacker, because "defending player" is the player that creature attacks.
 */
class StrategicInterventionTriggeredAbility extends AttacksAloneControlledTriggeredAbility {

    static final String ATTACKER = "attacker";

    StrategicInterventionTriggeredAbility() {
        super(new StrategicInterventionEffect());
    }

    private StrategicInterventionTriggeredAbility(final StrategicInterventionTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public StrategicInterventionTriggeredAbility copy() {
        return new StrategicInterventionTriggeredAbility(this);
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!super.checkTrigger(event, game)) {
            return false;
        }
        Permanent attacker = game.getPermanent(event.getSourceId());
        if (attacker == null) {
            return false;
        }
        getEffects().setValue(ATTACKER, new MageObjectReference(attacker, game));
        return true;
    }
}

enum StrategicInterventionPredicate implements ObjectSourcePlayerPredicate<Permanent> {
    instance;

    @Override
    public boolean apply(ObjectSourcePlayer<Permanent> input, Game game) {
        Object attacker = input.getSource().getEffects().isEmpty()
                ? null : input.getSource().getEffects().get(0).getValue(StrategicInterventionTriggeredAbility.ATTACKER);
        if (!(attacker instanceof MageObjectReference)) {
            return false;
        }
        UUID defender = game.getCombat().getDefendingPlayerId(((MageObjectReference) attacker).getSourceId(), game);
        return defender != null && input.getObject().isControlledBy(defender);
    }
}

class StrategicInterventionEffect extends OneShotEffect {

    StrategicInterventionEffect() {
        super(Outcome.Benefit);
        staticText = "it gets +1/+1 until end of turn. Tap up to one target creature defending player controls";
    }

    private StrategicInterventionEffect(final StrategicInterventionEffect effect) {
        super(effect);
    }

    @Override
    public StrategicInterventionEffect copy() {
        return new StrategicInterventionEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Object attacker = getValue(StrategicInterventionTriggeredAbility.ATTACKER);
        if (attacker instanceof MageObjectReference) {
            Permanent permanent = ((MageObjectReference) attacker).getPermanent(game);
            if (permanent != null) {
                game.addEffect(new BoostTargetEffect(1, 1, Duration.EndOfTurn)
                        .setTargetPointer(new FixedTarget(permanent, game)), source);
            }
        }
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target != null) {
            target.tap(source, game);
        }
        return true;
    }
}
