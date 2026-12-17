package mage.cards.k;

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

public final class KangSuspiciousCaptain extends CardImpl {
    public KangSuspiciousCaptain(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.WARRIOR);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(4);
        this.toughness = new MageInt(4);

        // When Kang enters, choose target creature an opponent controls. Kang and that creature are goaded for as long as you control Kang.
        Ability ability = new EntersBattlefieldTriggeredAbility(new KangSuspiciousCaptainGoadEffect());
        ability.addTarget(new TargetPermanent(StaticFilters.FILTER_OPPONENTS_PERMANENT_CREATURE));
        this.addAbility(ability);
        // Whenever one or more goaded creatures attack, put a +1/+1 counter on target creature you control.
        Ability counter = new KangSuspiciousCaptainTriggeredAbility();
        counter.addTarget(new TargetControlledCreaturePermanent());
        this.addAbility(counter);
    }

    private KangSuspiciousCaptain(KangSuspiciousCaptain card) { super(card); }
    @Override
    public KangSuspiciousCaptain copy() { return new KangSuspiciousCaptain(this); }
}

class KangSuspiciousCaptainGoadEffect extends OneShotEffect {
    KangSuspiciousCaptainGoadEffect() {
        super(Outcome.Detriment);
        staticText = "choose target creature an opponent controls. {this} and that creature are goaded for as long as you control {this}. " + GoadTargetEffect.goadReminderText;
    }
    private KangSuspiciousCaptainGoadEffect(KangSuspiciousCaptainGoadEffect effect) { super(effect); }
    @Override
    public KangSuspiciousCaptainGoadEffect copy() { return new KangSuspiciousCaptainGoadEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (self == null) return false;
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target != null) {
            game.addEffect(new GoadTargetEffect(Duration.WhileControlled).setTargetPointer(new FixedTarget(target, game)), source);
        }
        game.addEffect(new GoadTargetEffect(Duration.WhileControlled).setTargetPointer(new FixedTarget(self, game)), source);
        return true;
    }
}

class KangSuspiciousCaptainTriggeredAbility extends TriggeredAbilityImpl {
    KangSuspiciousCaptainTriggeredAbility() {
        super(Zone.BATTLEFIELD, new AddCountersTargetEffect(CounterType.P1P1.createInstance()), false);
        setTriggerPhrase("Whenever one or more goaded creatures attack, ");
    }
    private KangSuspiciousCaptainTriggeredAbility(KangSuspiciousCaptainTriggeredAbility ability) { super(ability); }
    @Override
    public KangSuspiciousCaptainTriggeredAbility copy() { return new KangSuspiciousCaptainTriggeredAbility(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.DECLARED_ATTACKERS; }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        for (UUID attackerId : game.getCombat().getAttackers()) {
            Permanent attacker = game.getPermanent(attackerId);
            if (attacker != null && !attacker.getGoadingPlayers().isEmpty()) return true;
        }
        return false;
    }
}
