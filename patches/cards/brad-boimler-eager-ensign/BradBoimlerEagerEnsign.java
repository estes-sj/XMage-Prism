package mage.cards.b;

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
import mage.game.events.AddCountersEvent;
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

public final class BradBoimlerEagerEnsign extends CardImpl {
    public BradBoimlerEagerEnsign(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // Lifelink
        this.addAbility(LifelinkAbility.getInstance());
        // Whenever Brad Boimler becomes tapped, until end of turn, if one or more counters would be put on a permanent you control, that many plus one of each of those kinds of counters are put on that permanent instead.
        this.addAbility(new BecomesTappedSourceTriggeredAbility(new BradBoimlerEagerEnsignEffect()));
    }

    private BradBoimlerEagerEnsign(BradBoimlerEagerEnsign card) { super(card); }
    @Override
    public BradBoimlerEagerEnsign copy() { return new BradBoimlerEagerEnsign(this); }
}

class BradBoimlerEagerEnsignEffect extends OneShotEffect {
    BradBoimlerEagerEnsignEffect() {
        super(Outcome.Benefit);
        staticText = "until end of turn, if one or more counters would be put on a permanent you control, that many plus one of each of those kinds of counters are put on that permanent instead";
    }
    private BradBoimlerEagerEnsignEffect(BradBoimlerEagerEnsignEffect effect) { super(effect); }
    @Override
    public BradBoimlerEagerEnsignEffect copy() { return new BradBoimlerEagerEnsignEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        game.addEffect(new BradBoimlerEagerEnsignReplacement(), source);
        return true;
    }
}

class BradBoimlerEagerEnsignReplacement extends ReplacementEffectImpl {
    BradBoimlerEagerEnsignReplacement() {
        super(Duration.EndOfTurn, Outcome.Benefit, false);
        staticText = "if one or more counters would be put on a permanent you control, that many plus one of each of those kinds of counters are put on that permanent instead";
    }
    private BradBoimlerEagerEnsignReplacement(BradBoimlerEagerEnsignReplacement effect) { super(effect); }
    @Override
    public BradBoimlerEagerEnsignReplacement copy() { return new BradBoimlerEagerEnsignReplacement(this); }
    @Override
    public boolean checksEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.ADD_COUNTERS; }
    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!((AddCountersEvent) event).hasCounters()) return false;
        Permanent permanent = game.getPermanent(event.getTargetId());
        if (permanent == null) permanent = game.getPermanentEntering(event.getTargetId());
        return permanent != null && permanent.isControlledBy(source.getControllerId());
    }
    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        ((AddCountersEvent) event).addPerCounterType(null, null, 1);
        return false;
    }
}
