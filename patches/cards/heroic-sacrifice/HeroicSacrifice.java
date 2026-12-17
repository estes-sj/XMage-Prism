package mage.cards.h;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.delayed.WhenTargetDiesDelayedTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SetTargetPointer;
import mage.counters.Counter;
import mage.game.Game;
import mage.game.events.DamageEvent;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.target.common.TargetControlledCreaturePermanent;

import java.util.UUID;

/**
 * The redirect follows Palisade Giant. The dies trigger keeps its own reference to the chosen creature,
 * because WhenTargetDiesDelayedTriggeredAbility clears its targets on init and this one has its own target.
 *
 * @author Prism
 */
public final class HeroicSacrifice extends CardImpl {

    public HeroicSacrifice(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{W}");

        // Choose target creature you control. Until end of turn, all damage that would be dealt to you and creatures you control is dealt to the chosen creature instead (if it's still on the battlefield). When that creature dies this turn, put its counters on up to one target creature you control and draw a card.
        this.getSpellAbility().addEffect(new HeroicSacrificeEffect());
        this.getSpellAbility().addTarget(new TargetControlledCreaturePermanent());
    }

    private HeroicSacrifice(final HeroicSacrifice card) {
        super(card);
    }

    @Override
    public HeroicSacrifice copy() {
        return new HeroicSacrifice(this);
    }
}

class HeroicSacrificeEffect extends OneShotEffect {

    HeroicSacrificeEffect() {
        super(Outcome.RedirectDamage);
        staticText = "choose target creature you control. Until end of turn, all damage that would be dealt to you "
                + "and creatures you control is dealt to the chosen creature instead (if it's still on the battlefield). "
                + "When that creature dies this turn, put its counters on up to one target creature you control and draw a card";
    }

    private HeroicSacrificeEffect(final HeroicSacrificeEffect effect) {
        super(effect);
    }

    @Override
    public HeroicSacrificeEffect copy() {
        return new HeroicSacrificeEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent chosen = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (chosen == null) {
            return false;
        }
        MageObjectReference mor = new MageObjectReference(chosen, game);
        game.addEffect(new HeroicSacrificeReplacementEffect(mor), source);
        game.addDelayedTriggeredAbility(new HeroicSacrificeDiesAbility(mor), source);
        return true;
    }
}

class HeroicSacrificeReplacementEffect extends ReplacementEffectImpl {

    private final MageObjectReference mor;

    HeroicSacrificeReplacementEffect(MageObjectReference mor) {
        super(Duration.EndOfTurn, Outcome.RedirectDamage);
        this.mor = mor;
    }

    private HeroicSacrificeReplacementEffect(final HeroicSacrificeReplacementEffect effect) {
        super(effect);
        this.mor = effect.mor;
    }

    @Override
    public HeroicSacrificeReplacementEffect copy() {
        return new HeroicSacrificeReplacementEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGE_PERMANENT
                || event.getType() == GameEvent.EventType.DAMAGE_PLAYER;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        Permanent chosen = mor.getPermanent(game);
        if (chosen == null || event.getTargetId().equals(chosen.getId())) {
            return false;
        }
        if (event.getType() == GameEvent.EventType.DAMAGE_PLAYER) {
            return event.getTargetId().equals(source.getControllerId());
        }
        Permanent damaged = game.getPermanent(event.getTargetId());
        return damaged != null && damaged.isCreature(game) && damaged.isControlledBy(source.getControllerId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Permanent chosen = mor.getPermanent(game);
        if (chosen == null) {
            return false;
        }
        DamageEvent damageEvent = (DamageEvent) event;
        chosen.damage(damageEvent.getAmount(), damageEvent.getSourceId(), source, game,
                damageEvent.isCombatDamage(), damageEvent.isPreventable(), event.getAppliedEffects());
        return true;
    }
}

class HeroicSacrificeDiesAbility extends WhenTargetDiesDelayedTriggeredAbility {

    HeroicSacrificeDiesAbility(MageObjectReference mor) {
        super(new HeroicSacrificeCountersEffect(), SetTargetPointer.NONE);
        this.addEffect(new DrawCardSourceControllerEffect(1).concatBy("and"));
        this.addTarget(new TargetControlledCreaturePermanent(0, 1));
        this.mor = mor;
    }

    private HeroicSacrificeDiesAbility(final HeroicSacrificeDiesAbility ability) {
        super(ability);
    }

    @Override
    public HeroicSacrificeDiesAbility copy() {
        return new HeroicSacrificeDiesAbility(this);
    }

    @Override
    public void init(Game game) {
        // mor is set in the constructor; the target is for the trigger itself
    }
}

class HeroicSacrificeCountersEffect extends OneShotEffect {

    HeroicSacrificeCountersEffect() {
        super(Outcome.BoostCreature);
        staticText = "put its counters on up to one target creature you control";
    }

    private HeroicSacrificeCountersEffect(final HeroicSacrificeCountersEffect effect) {
        super(effect);
    }

    @Override
    public HeroicSacrificeCountersEffect copy() {
        return new HeroicSacrificeCountersEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent died = (Permanent) getValue("creatureDied");
        Permanent permanent = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (died == null || permanent == null) {
            return false;
        }
        for (Counter counter : died.getCounters(game).values()) {
            permanent.addCounters(counter.copy(), source.getControllerId(), source, game);
        }
        return true;
    }
}
