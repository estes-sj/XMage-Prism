package mage.cards.l;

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

public final class LaForgeThoughtfulAsEver extends CardImpl {
    public LaForgeThoughtfulAsEver(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(4);

        // {T}: For each permanent you control that you've put a counter on this turn, create a 1/1 blue Faerie creature token with flying.
        this.addAbility(new SimpleActivatedAbility(new LaForgeThoughtfulAsEverEffect(), new TapSourceCost()), new LaForgeThoughtfulAsEverWatcher());
    }

    private LaForgeThoughtfulAsEver(LaForgeThoughtfulAsEver card) { super(card); }
    @Override
    public LaForgeThoughtfulAsEver copy() { return new LaForgeThoughtfulAsEver(this); }
}

class LaForgeThoughtfulAsEverWatcher extends Watcher {
    private final Map<UUID, Set<MageObjectReference>> counted = new HashMap<>();
    LaForgeThoughtfulAsEverWatcher() { super(WatcherScope.GAME); }
    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.COUNTERS_ADDED || event.getAmount() <= 0) return;
        Permanent permanent = game.getPermanent(event.getTargetId());
        if (permanent == null) return;
        // one event lists every player who put counters on the permanent
        for (AddCountersEvent.CounterEntry entry : ((CountersAddedEvent) event).getCounters()) {
            if (entry.getCount() > 0 && entry.getPlayerId() != null) {
                counted.computeIfAbsent(entry.getPlayerId(), k -> new HashSet<>()).add(new MageObjectReference(permanent, game));
            }
        }
    }
    int count(UUID playerId, Game game) {
        int n = 0;
        for (MageObjectReference mor : counted.getOrDefault(playerId, Collections.emptySet())) {
            Permanent permanent = mor.getPermanent(game);
            if (permanent != null && permanent.isControlledBy(playerId)) n++;
        }
        return n;
    }
    @Override
    public void reset() { super.reset(); counted.clear(); }
}

class LaForgeThoughtfulAsEverEffect extends OneShotEffect {
    LaForgeThoughtfulAsEverEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "For each permanent you control that you've put a counter on this turn, create a 1/1 blue Faerie creature token with flying";
    }
    private LaForgeThoughtfulAsEverEffect(LaForgeThoughtfulAsEverEffect effect) { super(effect); }
    @Override
    public LaForgeThoughtfulAsEverEffect copy() { return new LaForgeThoughtfulAsEverEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        LaForgeThoughtfulAsEverWatcher watcher = game.getState().getWatcher(LaForgeThoughtfulAsEverWatcher.class);
        if (watcher == null) return false;
        int n = watcher.count(source.getControllerId(), game);
        return n > 0 && new CreateTokenEffect(new FaerieToken(), n).apply(game, source);
    }
}
