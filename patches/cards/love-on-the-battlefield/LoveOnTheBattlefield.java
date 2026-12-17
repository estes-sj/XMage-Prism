package mage.cards.l;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.counter.AddCountersTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilityTargetEffect;
import mage.abilities.keyword.FirstStrikeAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.events.DamagedEvent;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.targetpointer.FixedTarget;
import mage.target.targetpointer.FixedTargets;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * @author Prism
 */
public final class LoveOnTheBattlefield extends CardImpl {

    public LoveOnTheBattlefield(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{U}{R}");

        // Whenever you attack with exactly two creatures, those creatures gain first strike until end of turn, then draw a card.
        // Whenever either of those creatures deals combat damage to a player this combat, put a +1/+1 counter on it.
        this.addAbility(new LoveOnTheBattlefieldTriggeredAbility());
    }

    private LoveOnTheBattlefield(final LoveOnTheBattlefield card) {
        super(card);
    }

    @Override
    public LoveOnTheBattlefield copy() {
        return new LoveOnTheBattlefield(this);
    }
}

class LoveOnTheBattlefieldTriggeredAbility extends TriggeredAbilityImpl {

    LoveOnTheBattlefieldTriggeredAbility() {
        super(Zone.BATTLEFIELD, new LoveOnTheBattlefieldEffect());
        setTriggerPhrase("Whenever you attack with exactly two creatures, ");
    }

    private LoveOnTheBattlefieldTriggeredAbility(final LoveOnTheBattlefieldTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public LoveOnTheBattlefieldTriggeredAbility copy() {
        return new LoveOnTheBattlefieldTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DECLARED_ATTACKERS;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!isControlledBy(game.getCombat().getAttackingPlayerId())
                || game.getCombat().getAttackers().size() != 2) {
            return false;
        }
        getEffects().setTargetPointer(new FixedTargets(
                game.getCombat().getAttackers().stream()
                        .map(game::getPermanent)
                        .filter(java.util.Objects::nonNull)
                        .map(p -> new MageObjectReference(p, game))
                        .collect(Collectors.toList())));
        return true;
    }
}

class LoveOnTheBattlefieldEffect extends OneShotEffect {

    LoveOnTheBattlefieldEffect() {
        super(Outcome.Benefit);
        staticText = "those creatures gain first strike until end of turn, then draw a card. "
                + "Whenever either of those creatures deals combat damage to a player this combat, "
                + "put a +1/+1 counter on it";
    }

    private LoveOnTheBattlefieldEffect(final LoveOnTheBattlefieldEffect effect) {
        super(effect);
    }

    @Override
    public LoveOnTheBattlefieldEffect copy() {
        return new LoveOnTheBattlefieldEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Set<MageObjectReference> creatures = new HashSet<>();
        for (UUID id : getTargetPointer().getTargets(game, source)) {
            Permanent permanent = game.getPermanent(id);
            if (permanent != null) {
                creatures.add(new MageObjectReference(permanent, game));
            }
        }
        if (!creatures.isEmpty()) {
            game.addEffect(new GainAbilityTargetEffect(FirstStrikeAbility.getInstance(), Duration.EndOfTurn)
                    .setTargetPointer(new FixedTargets(creatures)), source);
        }
        controller.drawCards(1, source, game);
        // the counters sentence follows the draw, but is not tied to the creatures still being there
        game.addDelayedTriggeredAbility(new LoveOnTheBattlefieldDelayedAbility(creatures), source);
        return true;
    }
}

class LoveOnTheBattlefieldDelayedAbility extends DelayedTriggeredAbility {

    private final Set<MageObjectReference> creatures;

    LoveOnTheBattlefieldDelayedAbility(Set<MageObjectReference> creatures) {
        super(new AddCountersTargetEffect(CounterType.P1P1.createInstance()), Duration.EndOfCombat, false, false);
        this.creatures = new HashSet<>(creatures);
        setTriggerPhrase("Whenever either of those creatures deals combat damage to a player this combat, ");
    }

    private LoveOnTheBattlefieldDelayedAbility(final LoveOnTheBattlefieldDelayedAbility ability) {
        super(ability);
        this.creatures = new HashSet<>(ability.creatures);
    }

    @Override
    public LoveOnTheBattlefieldDelayedAbility copy() {
        return new LoveOnTheBattlefieldDelayedAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGED_PLAYER;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!((DamagedEvent) event).isCombatDamage()) {
            return false;
        }
        Permanent permanent = game.getPermanent(event.getSourceId());
        if (permanent == null || creatures.stream().noneMatch(mor -> mor.refersTo(permanent, game))) {
            return false;
        }
        getEffects().setTargetPointer(new FixedTarget(permanent, game));
        return true;
    }
}
