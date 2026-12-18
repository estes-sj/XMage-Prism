package mage.cards.c;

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
import mage.game.events.CountersAddedEvent;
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

public final class ChekovAndMcCoy extends CardImpl {
    public ChekovAndMcCoy(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{G}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.subtype.add(SubType.DOCTOR);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Whenever you put one or more +1/+1 counters on Chekov and McCoy, you may draw that many cards. Do this only once each turn.
        this.addAbility(new ChekovAndMcCoyTriggeredAbility());
    }

    private ChekovAndMcCoy(ChekovAndMcCoy card) { super(card); }
    @Override
    public ChekovAndMcCoy copy() { return new ChekovAndMcCoy(this); }
}

class ChekovAndMcCoyTriggeredAbility extends TriggeredAbilityImpl {
    ChekovAndMcCoyTriggeredAbility() {
        super(Zone.BATTLEFIELD, new ChekovAndMcCoyEffect(), true);
        setTriggersLimitEachTurn(1);
        setTriggerPhrase("Whenever you put one or more +1/+1 counters on {this}, ");
    }
    private ChekovAndMcCoyTriggeredAbility(ChekovAndMcCoyTriggeredAbility ability) { super(ability); }
    @Override
    public ChekovAndMcCoyTriggeredAbility copy() { return new ChekovAndMcCoyTriggeredAbility(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.COUNTERS_ADDED; }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!event.getTargetId().equals(getSourceId())) {
            return false;
        }
        int amount = ((CountersAddedEvent) event).getAmount(CounterType.P1P1, getControllerId());
        if (amount <= 0) {
            return false;
        }
        getEffects().setValue("amount", amount);
        return true;
    }
}

class ChekovAndMcCoyEffect extends OneShotEffect {
    ChekovAndMcCoyEffect() {
        super(Outcome.DrawCard);
        staticText = "draw that many cards. Do this only once each turn";
    }
    private ChekovAndMcCoyEffect(ChekovAndMcCoyEffect effect) { super(effect); }
    @Override
    public ChekovAndMcCoyEffect copy() { return new ChekovAndMcCoyEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Object amount = getValue("amount");
        if (player == null || !(amount instanceof Integer)) return false;
        player.drawCards((Integer) amount, source, game);
        return true;
    }
}
