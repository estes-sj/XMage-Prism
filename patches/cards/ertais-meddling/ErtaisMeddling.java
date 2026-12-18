package mage.cards.e;

import mage.abilities.Ability;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.costs.VariableCost;
import mage.abilities.costs.mana.VariableManaCost;
import mage.abilities.SpellAbility;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SpellAbilityCastMode;
import mage.constants.Zone;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.ZoneChangeInfo;
import mage.game.ZonesHandler;
import mage.game.events.GameEvent;
import mage.game.events.ZoneChangeEvent;
import mage.game.stack.Spell;
import mage.players.Player;
import mage.target.TargetSpell;
import mage.target.targetpointer.FixedTarget;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * Analogs: Delaying Shield (delay counters), Remand (moves a spell off the stack); the card goes back to the stack
 * the way ZonesHandler moves any card there, with the saved spell ability, so it is put there, not cast.
 */
public final class ErtaisMeddling extends CardImpl {

    public ErtaisMeddling(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{X}{U}");

        // X can't be 0.
        for (VariableCost cost : this.getSpellAbility().getManaCosts().getVariableCosts()) {
            if (cost instanceof VariableManaCost) {
                ((VariableManaCost) cost).setMinX(1);
            }
        }

        // Target spell's controller exiles it with X delay counters on it.
        // At the beginning of each of that player's upkeeps, if that card is exiled, remove a delay counter from it.
        // If the card has no delay counters on it, the player puts it onto the stack as a copy of the original spell.
        this.getSpellAbility().addEffect(new ErtaisMeddlingEffect());
        this.getSpellAbility().addTarget(new TargetSpell());
    }

    private ErtaisMeddling(final ErtaisMeddling card) {
        super(card);
    }

    @Override
    public ErtaisMeddling copy() {
        return new ErtaisMeddling(this);
    }
}

class ErtaisMeddlingEffect extends OneShotEffect {

    ErtaisMeddlingEffect() {
        super(Outcome.Detriment);
        staticText = "X can't be 0.<br>Target spell's controller exiles it with X delay counters on it.<br>"
                + "At the beginning of each of that player's upkeeps, if that card is exiled, remove a delay counter from it. "
                + "If the card has no delay counters on it, the player puts it onto the stack as a copy of the original spell";
    }

    private ErtaisMeddlingEffect(final ErtaisMeddlingEffect effect) {
        super(effect);
    }

    @Override
    public ErtaisMeddlingEffect copy() {
        return new ErtaisMeddlingEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Spell spell = game.getSpell(getTargetPointer().getFirst(game, source));
        if (spell == null) {
            return false;
        }
        Player player = game.getPlayer(spell.getControllerId());
        if (player == null) {
            return false;
        }
        if (spell.isCopy()) {
            // a copy has no card: it ceases to exist when exiled
            game.getStack().remove(spell, game);
            return true;
        }
        int x = CardUtil.getSourceCostsTag(game, source, "X", 0);
        SpellAbility original = spell.getSpellAbility().copy();
        Card card = spell.getCard().getMainCard();
        if (!player.moveCards(card, Zone.EXILED, source, game)) {
            return true;
        }
        int zcc = card.getZoneChangeCounter(game);
        if (x > 0) {
            card.addCounters(CounterType.DELAY.createInstance(x), source.getControllerId(), source, game);
        }
        game.addDelayedTriggeredAbility(new ErtaisMeddlingTriggeredAbility(card.getId(), zcc, player.getId(), original), source);
        return true;
    }
}

class ErtaisMeddlingTriggeredAbility extends DelayedTriggeredAbility {

    private final UUID cardId;
    private final int zcc;
    private final UUID playerId;

    ErtaisMeddlingTriggeredAbility(UUID cardId, int zcc, UUID playerId, SpellAbility original) {
        super(new ErtaisMeddlingReturnEffect(cardId, zcc, original), Duration.Custom, false, false);
        this.cardId = cardId;
        this.zcc = zcc;
        this.playerId = playerId;
    }

    private ErtaisMeddlingTriggeredAbility(final ErtaisMeddlingTriggeredAbility ability) {
        super(ability);
        this.cardId = ability.cardId;
        this.zcc = ability.zcc;
        this.playerId = ability.playerId;
    }

    @Override
    public ErtaisMeddlingTriggeredAbility copy() {
        return new ErtaisMeddlingTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.UPKEEP_STEP_PRE;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        return event.getPlayerId().equals(playerId) && stillExiled(game);
    }

    // once the card leaves exile it is a new object: the delay is over
    @Override
    public boolean isInactive(Game game) {
        return !stillExiled(game);
    }

    @Override
    public boolean checkInterveningIfClause(Game game) {
        return stillExiled(game);
    }

    private boolean stillExiled(Game game) {
        Card card = game.getCard(cardId);
        return card != null && card.getZoneChangeCounter(game) == zcc && game.getState().getZone(cardId) == Zone.EXILED;
    }

    @Override
    public String getRule() {
        return "At the beginning of each of that player's upkeeps, if that card is exiled, remove a delay counter from it. "
                + "If the card has no delay counters on it, the player puts it onto the stack as a copy of the original spell.";
    }
}

class ErtaisMeddlingReturnEffect extends OneShotEffect {

    private final UUID cardId;
    private final int zcc;
    private final SpellAbility original;

    ErtaisMeddlingReturnEffect(UUID cardId, int zcc, SpellAbility original) {
        super(Outcome.Benefit);
        this.cardId = cardId;
        this.zcc = zcc;
        this.original = original;
    }

    private ErtaisMeddlingReturnEffect(final ErtaisMeddlingReturnEffect effect) {
        super(effect);
        this.cardId = effect.cardId;
        this.zcc = effect.zcc;
        this.original = effect.original.copy();
    }

    @Override
    public ErtaisMeddlingReturnEffect copy() {
        return new ErtaisMeddlingReturnEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Card card = game.getCard(cardId);
        if (card == null || card.getZoneChangeCounter(game) != zcc || game.getState().getZone(cardId) != Zone.EXILED) {
            return false;
        }
        card.removeCounters(CounterType.DELAY.getName(), 1, source, game);
        if (card.getCounters(game).getCount(CounterType.DELAY) > 0) {
            return true;
        }
        // the card goes back as the spell it was, with its targets, modes and X; leaving exile ends the trigger
        UUID controllerId = original.getControllerId();
        SpellAbility ability = original.copy();
        ability.newId();
        Spell spell = new Spell(card, ability, controllerId, Zone.EXILED, game);
        ZoneChangeEvent event = new ZoneChangeEvent(card.getId(), source, controllerId, Zone.EXILED, Zone.STACK);
        if (!ZonesHandler.moveCard(new ZoneChangeInfo.Stack(event, spell), game, source)) {
            return false;
        }
        // a spell cast with flashback or harmonize remembers it: it is exiled when it leaves the stack again
        SpellAbilityCastMode mode = original.getSpellAbilityCastMode();
        if (mode == SpellAbilityCastMode.FLASHBACK || mode == SpellAbilityCastMode.HARMONIZE) {
            ContinuousEffect exile = new ErtaisMeddlingExileEffect();
            exile.setTargetPointer(new FixedTarget(card.getId(), game.getState().getZoneChangeCounter(card.getId())));
            game.addEffect(exile, source);
        }
        return true;
    }
}

class ErtaisMeddlingExileEffect extends ReplacementEffectImpl {

    ErtaisMeddlingExileEffect() {
        super(Duration.OneUse, Outcome.Exile);
    }

    private ErtaisMeddlingExileEffect(final ErtaisMeddlingExileEffect effect) {
        super(effect);
    }

    @Override
    public ErtaisMeddlingExileEffect copy() {
        return new ErtaisMeddlingExileEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.ZONE_CHANGE;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        FixedTarget target = (FixedTarget) getTargetPointer();
        ZoneChangeEvent zEvent = (ZoneChangeEvent) event;
        return target.getTarget().equals(event.getTargetId())
                && zEvent.getFromZone() == Zone.STACK
                && zEvent.getToZone() != Zone.EXILED
                && game.getState().getZoneChangeCounter(event.getTargetId()) == target.getZoneChangeCounter();
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Card card = game.getCard(event.getTargetId());
        Player player = game.getPlayer(card == null ? null : card.getOwnerId());
        discard();
        return card != null && player != null
                && player.moveCards(card, Zone.EXILED, source, game, false, false, false, event.getAppliedEffects());
    }
}
