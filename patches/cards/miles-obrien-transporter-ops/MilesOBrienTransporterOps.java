package mage.cards.m;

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

public final class MilesOBrienTransporterOps extends CardImpl {
    private static final FilterControlledPermanent filter = new FilterControlledPermanent("other creature or artifact you control");
    static {
        filter.add(AnotherPredicate.instance);
        filter.add(Predicates.or(CardType.CREATURE.getPredicate(), CardType.ARTIFACT.getPredicate()));
    }

    public MilesOBrienTransporterOps(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // When Miles O'Brien enters, return up to one other target creature or artifact you control to its owner's hand.
        Ability ability = new EntersBattlefieldTriggeredAbility(new ReturnToHandTargetEffect());
        ability.addTarget(new TargetPermanent(0, 1, filter));
        this.addAbility(ability);
        // At the beginning of each end step, if a permanent was returned to your hand from the battlefield this turn, draw a card.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(TargetController.ANY, new DrawCardSourceControllerEffect(1), false,
                MilesOBrienTransporterOpsCondition.instance), new MilesOBrienTransporterOpsWatcher());
    }

    private MilesOBrienTransporterOps(MilesOBrienTransporterOps card) { super(card); }
    @Override
    public MilesOBrienTransporterOps copy() { return new MilesOBrienTransporterOps(this); }
}

enum MilesOBrienTransporterOpsCondition implements Condition {
    instance;
    @Override
    public boolean apply(Game game, Ability source) {
        MilesOBrienTransporterOpsWatcher watcher = game.getState().getWatcher(MilesOBrienTransporterOpsWatcher.class);
        return watcher != null && watcher.returnedToHand(source.getControllerId());
    }
    @Override
    public String toString() { return "a permanent was returned to your hand from the battlefield this turn"; }
}

class MilesOBrienTransporterOpsWatcher extends Watcher {
    private final Set<UUID> owners = new HashSet<>();
    MilesOBrienTransporterOpsWatcher() { super(WatcherScope.GAME); }
    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() == GameEvent.EventType.ZONE_CHANGE) {
            ZoneChangeEvent zEvent = (ZoneChangeEvent) event;
            if (zEvent.getFromZone() == Zone.BATTLEFIELD && zEvent.getToZone() == Zone.HAND && zEvent.getTarget() != null) {
                owners.add(zEvent.getTarget().getOwnerId());
            }
        }
    }
    boolean returnedToHand(UUID playerId) { return owners.contains(playerId); }
    @Override
    public void reset() { super.reset(); owners.clear(); }
}
