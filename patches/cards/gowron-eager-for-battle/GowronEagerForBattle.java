package mage.cards.g;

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

public final class GowronEagerForBattle extends CardImpl {
    public GowronEagerForBattle(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{B}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.WARRIOR);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Whenever another creature dies, put a +1/+1 counter on Gowron.
        this.addAbility(new DiesCreatureTriggeredAbility(new AddCountersSourceEffect(CounterType.P1P1.createInstance()), false, true));
        // Sacrifice another creature: Gowron gains trample until end of turn. If you sacrificed a Klingon this way, you draw a card and lose 1 life.
        this.addAbility(new SimpleActivatedAbility(new GowronEagerForBattleEffect(), new SacrificeTargetCost(StaticFilters.FILTER_ANOTHER_CREATURE_YOU_CONTROL)));
    }

    private GowronEagerForBattle(GowronEagerForBattle card) { super(card); }
    @Override
    public GowronEagerForBattle copy() { return new GowronEagerForBattle(this); }
}

class GowronEagerForBattleEffect extends OneShotEffect {
    GowronEagerForBattleEffect() {
        super(Outcome.Benefit);
        staticText = "{this} gains trample until end of turn. If you sacrificed a Klingon this way, you draw a card and lose 1 life";
    }
    private GowronEagerForBattleEffect(GowronEagerForBattleEffect effect) { super(effect); }
    @Override
    public GowronEagerForBattleEffect copy() { return new GowronEagerForBattleEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        game.addEffect(new GainAbilitySourceEffect(TrampleAbility.getInstance(), Duration.EndOfTurn), source);
        boolean klingon = false;
        for (Cost cost : source.getCosts()) {
            if (cost instanceof SacrificeTargetCost) {
                for (Permanent sacrificed : ((SacrificeTargetCost) cost).getPermanents()) {
                    if (sacrificed.hasSubtype(SubType.KLINGON, game)) klingon = true;
                }
            }
        }
        Player player = game.getPlayer(source.getControllerId());
        if (klingon && player != null) {
            player.drawCards(1, source, game);
            player.loseLife(1, game, source, false);
        }
        return true;
    }
}
