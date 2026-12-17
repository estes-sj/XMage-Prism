package mage.cards.e;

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

public final class EnsignHarryKimOperations extends CardImpl {
    public EnsignHarryKimOperations(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(1);
        this.toughness = new MageInt(2);

        // Whenever another creature you control enters, if it has greater power than Ensign Kim, put a +1/+1 counter on Ensign Kim.
        this.addAbility(new EntersBattlefieldAllTriggeredAbility(Zone.BATTLEFIELD, new AddCountersSourceEffect(CounterType.P1P1.createInstance()),
                StaticFilters.FILTER_ANOTHER_CREATURE_YOU_CONTROL, false, SetTargetPointer.PERMANENT)
                .withInterveningIf(EnsignHarryKimOperationsCondition.instance));
        // {2}, Remove two +1/+1 counters from among creatures you control: Draw a card.
        Ability ability = new SimpleActivatedAbility(new DrawCardSourceControllerEffect(1), new ManaCostsImpl<>("{2}"));
        ability.addCost(new EnsignHarryKimOperationsCost());
        this.addAbility(ability);
    }

    private EnsignHarryKimOperations(EnsignHarryKimOperations card) { super(card); }
    @Override
    public EnsignHarryKimOperations copy() { return new EnsignHarryKimOperations(this); }
}

enum EnsignHarryKimOperationsCondition implements Condition {
    instance;
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        Permanent entered = game.getPermanent(((FixedTarget) source.getEffects().get(0).getTargetPointer()).getFirst(game, source));
        return self != null && entered != null && entered.getPower().getValue() > self.getPower().getValue();
    }
    @Override
    public String toString() { return "it has greater power than {this}"; }
}

class EnsignHarryKimOperationsCost extends CostImpl {
    EnsignHarryKimOperationsCost() { text = "Remove two +1/+1 counters from among creatures you control"; }
    private EnsignHarryKimOperationsCost(EnsignHarryKimOperationsCost cost) { super(cost); }
    @Override
    public EnsignHarryKimOperationsCost copy() { return new EnsignHarryKimOperationsCost(this); }

    private int available(Ability ability, Game game) {
        int total = 0;
        for (Permanent p : game.getBattlefield().getAllActivePermanents(StaticFilters.FILTER_CONTROLLED_CREATURE, ability.getControllerId(), game)) {
            total += p.getCounters(game).getCount(CounterType.P1P1);
        }
        return total;
    }

    @Override
    public boolean canPay(Ability ability, Ability source, UUID controllerId, Game game) { return available(ability, game) >= 2; }

    @Override
    public boolean pay(Ability ability, Game game, Ability source, UUID controllerId, boolean noMana, Cost costToPay) {
        Player player = game.getPlayer(controllerId);
        if (player == null) return false;
        int toRemove = 2;
        while (toRemove > 0) {
            TargetPermanent target = new TargetPermanent(1, 1, new FilterControlledCreaturePermanent("creature with a +1/+1 counter"), true);
            target.getFilter().add(CounterType.P1P1.getPredicate());
            if (!target.canChoose(controllerId, source, game) || !player.choose(Outcome.UnboostCreature, target, source, game)) return false;
            Permanent permanent = game.getPermanent(target.getFirstTarget());
            if (permanent == null) return false;
            permanent.removeCounters(CounterType.P1P1.getName(), 1, source, game);
            toRemove--;
        }
        paid = true;
        return true;
    }
}
