package mage.cards.k;

import mage.MageInt;
import mage.MageObjectReference;
import mage.abilities.common.DrawNthCardTriggeredAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.common.continuous.GainAbilityControlledEffect;
import mage.abilities.effects.common.counter.AddCountersSourceEffect;
import mage.abilities.keyword.HexproofAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.WatcherScope;
import mage.counters.CounterType;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.predicate.ObjectSourcePlayer;
import mage.filter.predicate.ObjectSourcePlayerPredicate;
import mage.game.Game;
import mage.game.events.AddCountersEvent;
import mage.game.events.CountersAddedEvent;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.watchers.Watcher;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * @author XMage Prism
 */
public final class KidLoki extends CardImpl {

    private static final FilterControlledCreaturePermanent filter
            = new FilterControlledCreaturePermanent("each creature you control that you've put one or more +1/+1 counters on this turn");

    static {
        filter.add(KidLokiPredicate.instance);
    }

    public KidLoki(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.GOD);
        this.subtype.add(SubType.HERO);
        this.subtype.add(SubType.VILLAIN);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);

        // Each creature you control that you've put one or more +1/+1 counters on this turn has hexproof.
        this.addAbility(new SimpleStaticAbility(new GainAbilityControlledEffect(
                HexproofAbility.getInstance(), Duration.WhileOnBattlefield, filter
        ).setText("each creature you control that you've put one or more +1/+1 counters on this turn has hexproof")),
                new KidLokiWatcher());

        // Whenever you draw your second card each turn, put a +1/+1 counter on Kid Loki.
        this.addAbility(new DrawNthCardTriggeredAbility(
                new AddCountersSourceEffect(CounterType.P1P1.createInstance()), false, 2
        ));
    }

    private KidLoki(final KidLoki card) {
        super(card);
    }

    @Override
    public KidLoki copy() {
        return new KidLoki(this);
    }
}

enum KidLokiPredicate implements ObjectSourcePlayerPredicate<Permanent> {
    instance;

    @Override
    public boolean apply(ObjectSourcePlayer<Permanent> input, Game game) {
        return KidLokiWatcher.check(input.getPlayerId(), input.getObject(), game);
    }
}

class KidLokiWatcher extends Watcher {

    // player who put the counters -> creatures they put +1/+1 counters on this turn
    private final Map<UUID, Set<MageObjectReference>> map = new HashMap<>();

    KidLokiWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.COUNTERS_ADDED
                || !((CountersAddedEvent) event).hasCounters(CounterType.P1P1)) {
            return;
        }
        Permanent permanent = game.getPermanent(event.getTargetId());
        int offset = 0;
        if (permanent == null) {
            // enters with counters
            permanent = game.getPermanentEntering(event.getTargetId());
            offset++;
        }
        if (permanent != null) {
            for (AddCountersEvent.CounterEntry entry : ((CountersAddedEvent) event).getCounters()) {
                if (entry.getCount() > 0 && entry.getPlayerId() != null && CounterType.P1P1.getName().equals(entry.getCounterName())) {
                    map.computeIfAbsent(entry.getPlayerId(), x -> new HashSet<>())
                            .add(new MageObjectReference(permanent, game, offset));
                }
            }
        }
    }

    @Override
    public void reset() {
        super.reset();
        map.clear();
    }

    static boolean check(UUID playerId, Permanent permanent, Game game) {
        KidLokiWatcher watcher = game.getState().getWatcher(KidLokiWatcher.class);
        return watcher != null && watcher.map
                .getOrDefault(playerId, new HashSet<>())
                .contains(new MageObjectReference(permanent, game));
    }
}
