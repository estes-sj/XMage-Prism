package mage.cards.o;

import mage.MageInt;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.WatcherScope;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.watchers.Watcher;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Analogs: Clergy of the Holy Nimbus (replaces the destroy event of the state-based action), DamageDoneWatcher
 * (damage per source). The state-based action destroys with a null source, so only that destruction is replaced.
 * shortcut: lethal damage is checked against toughness, not power (Zilortha), until a card needs it.
 */
public final class OgreEnforcer extends CardImpl {

    public OgreEnforcer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}{R}");
        this.subtype.add(SubType.OGRE);
        this.power = new MageInt(4);
        this.toughness = new MageInt(4);

        // This creature can't be destroyed by lethal damage unless lethal damage dealt by a single source is marked on it.
        this.addAbility(new SimpleStaticAbility(new OgreEnforcerEffect()), new OgreEnforcerWatcher());
    }

    private OgreEnforcer(final OgreEnforcer card) {
        super(card);
    }

    @Override
    public OgreEnforcer copy() {
        return new OgreEnforcer(this);
    }
}

class OgreEnforcerEffect extends ReplacementEffectImpl {

    OgreEnforcerEffect() {
        super(Duration.WhileOnBattlefield, Outcome.Benefit);
        staticText = "This creature can't be destroyed by lethal damage unless lethal damage dealt by a single source is marked on it";
    }

    private OgreEnforcerEffect(final OgreEnforcerEffect effect) {
        super(effect);
    }

    @Override
    public OgreEnforcerEffect copy() {
        return new OgreEnforcerEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DESTROY_PERMANENT;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        // the state-based action destroys without a source; every other destruction is untouched
        return event.getSourceId() == null && source.getSourceId().equals(event.getTargetId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Permanent ogre = game.getPermanent(event.getTargetId());
        OgreEnforcerWatcher watcher = game.getState().getWatcher(OgreEnforcerWatcher.class, source.getSourceId());
        if (ogre == null || watcher == null || ogre.isDeathtouched()) {
            return false;
        }
        int lethal = ogre.getToughness().getValue();
        // replace (do not destroy) only when the damage marked is lethal in total but not from one source
        return ogre.getDamage() >= lethal && watcher.mostFromOneSource(ogre, game) < lethal;
    }
}

class OgreEnforcerWatcher extends Watcher {

    // damaged creature -> damage source -> damage dealt this turn
    private final Map<MageObjectReference, Map<MageObjectReference, Integer>> damage = new HashMap<>();

    OgreEnforcerWatcher() {
        super(WatcherScope.CARD);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() == GameEvent.EventType.DAMAGED_PERMANENT
                && sourceId.equals(event.getTargetId())
                && event.getSourceId() != null) {
            damage.computeIfAbsent(new MageObjectReference(event.getTargetId(), game), k -> new HashMap<>())
                    .merge(new MageObjectReference(event.getSourceId(), game), event.getAmount(), Integer::sum);
        }
    }

    @Override
    public void reset() {
        super.reset();
        damage.clear();
    }

    int mostFromOneSource(Permanent permanent, Game game) {
        return damage.getOrDefault(new MageObjectReference(permanent, game), new HashMap<>())
                .values().stream().mapToInt(Integer::intValue).max().orElse(0);
    }
}
