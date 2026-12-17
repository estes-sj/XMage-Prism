package mage.cards.p;

import java.util.*;
import mage.MageInt;
import mage.Mana;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.common.delayed.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.dynamicvalue.common.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.keyword.*;
import mage.abilities.triggers.*;
import mage.cards.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.*;
import mage.filter.common.*;
import mage.filter.predicate.*;
import mage.filter.predicate.mageobject.*;
import mage.filter.predicate.permanent.*;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.*;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.target.targetadjustment.*;
import mage.target.targetpointer.*;
import mage.util.*;
import mage.watchers.common.*;
import mage.ApprovingObject;
import mage.ObjectColor;
import mage.abilities.effects.common.combat.*;
import mage.watchers.Watcher;
import mage.MageObject;
import mage.MageObjectReference;
import mage.abilities.condition.Condition;
import mage.counters.*;
import mage.game.stack.Spell;
import mage.game.events.*;
import mage.game.ExileZone;
import mage.choices.*;
import mage.filter.predicate.mageobject.*;

public final class PeaceInOurTime extends CardImpl {
    public PeaceInOurTime(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{W}");
        // At the beginning of combat on each player's turn, that player may draw a card. If they do, they can't attack this turn and you put a peace counter on this enchantment.
        this.addAbility(new BeginningOfCombatTriggeredAbility(TargetController.ANY, new PeaceInOurTimeEffect(), false));
        // At the beginning of your upkeep, if this enchantment has twelve or more peace counters on it, you win the game.
        this.addAbility(new BeginningOfUpkeepTriggeredAbility(TargetController.YOU, new WinGameSourceControllerEffect(), false)
                .withInterveningIf(PeaceInOurTimeCondition.instance));
    }

    private PeaceInOurTime(PeaceInOurTime card) { super(card); }
    @Override
    public PeaceInOurTime copy() { return new PeaceInOurTime(this); }
}

enum PeaceInOurTimeCondition implements Condition {
    instance;
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent permanent = source.getSourcePermanentIfItStillExists(game);
        return permanent != null && permanent.getCounters(game).getCount("peace") >= 12;
    }
    @Override
    public String toString() { return "this enchantment has twelve or more peace counters on it"; }
}

class PeaceInOurTimeEffect extends OneShotEffect {
    PeaceInOurTimeEffect() {
        super(Outcome.Benefit);
        staticText = "that player may draw a card. If they do, they can't attack this turn and you put a peace counter on {this}";
    }
    private PeaceInOurTimeEffect(PeaceInOurTimeEffect effect) { super(effect); }
    @Override
    public PeaceInOurTimeEffect copy() { return new PeaceInOurTimeEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player active = game.getPlayer(game.getActivePlayerId());
        if (active == null) return false;
        if (!active.chooseUse(Outcome.DrawCard, "Draw a card? You can't attack this turn", source, game)) return false;
        active.drawCards(1, source, game);
        FilterCreaturePermanent filter = new FilterCreaturePermanent("creatures controlled by " + active.getName());
        filter.add(new ControllerIdPredicate(active.getId()));
        game.addEffect(new CantAttackAllEffect(Duration.EndOfTurn, filter), source);
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (self != null) self.addCounters(new Counter("peace"), source.getControllerId(), source, game);
        return true;
    }
}
