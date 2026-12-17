package mage.cards.s;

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

public final class SuluHeroicHelmsman extends CardImpl {
    public SuluHeroicHelmsman(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // Sulu stations Spacecraft and crews Vehicles as though his power were tripled.
        // Crew reads CrewTripledPowerAbility (engine patch CrewAbility.patch); station is the replacement below.
        this.addAbility(new CrewTripledPowerAbility(new SuluHeroicHelmsmanStationEffect()));
    }

    private SuluHeroicHelmsman(SuluHeroicHelmsman card) { super(card); }
    @Override
    public SuluHeroicHelmsman copy() { return new SuluHeroicHelmsman(this); }
}

class SuluHeroicHelmsmanStationEffect extends ReplacementEffectImpl {
    SuluHeroicHelmsmanStationEffect() {
        super(Duration.WhileOnBattlefield, Outcome.Benefit);
        staticText = "{this} stations Spacecraft and crews Vehicles as though his power were tripled";
    }
    private SuluHeroicHelmsmanStationEffect(SuluHeroicHelmsmanStationEffect effect) { super(effect); }
    @Override
    public SuluHeroicHelmsmanStationEffect copy() { return new SuluHeroicHelmsmanStationEffect(this); }
    @Override
    public boolean checksEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.STATION_PERMANENT; }
    @Override
    public boolean applies(GameEvent event, Ability source, Game game) { return event.getTargetId().equals(source.getSourceId()); }
    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Permanent sulu = game.getPermanent(event.getTargetId());
        if (sulu != null) event.setAmount(CardUtil.overflowMultiply(sulu.getPower().getValue(), 3));
        return false;
    }
}
