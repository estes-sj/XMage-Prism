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

public final class GulDukatColonialPrefect extends CardImpl {
    public GulDukatColonialPrefect(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{B}{B}{B}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.CARDASSIAN);
        this.subtype.add(SubType.ROGUE);
        this.power = new MageInt(6);
        this.toughness = new MageInt(6);
        // Menace
        this.addAbility(new MenaceAbility());
        // At the beginning of each end step, each opponent loses life equal to the life that player lost this turn. You gain life equal to the life lost this way.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(TargetController.ANY, new GulDukatColonialPrefectEffect(), false), new PlayerLostLifeWatcher());
    }

    private GulDukatColonialPrefect(GulDukatColonialPrefect card) { super(card); }
    @Override
    public GulDukatColonialPrefect copy() { return new GulDukatColonialPrefect(this); }
}

class GulDukatColonialPrefectEffect extends OneShotEffect {
    GulDukatColonialPrefectEffect() {
        super(Outcome.Benefit);
        staticText = "each opponent loses life equal to the life that player lost this turn. You gain life equal to the life lost this way";
    }
    private GulDukatColonialPrefectEffect(GulDukatColonialPrefectEffect effect) { super(effect); }
    @Override
    public GulDukatColonialPrefectEffect copy() { return new GulDukatColonialPrefectEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        PlayerLostLifeWatcher watcher = game.getState().getWatcher(PlayerLostLifeWatcher.class);
        if (controller == null || watcher == null) return false;
        Map<UUID, Integer> lost = new LinkedHashMap<>();
        for (UUID opponentId : game.getOpponents(source.getControllerId())) {
            lost.put(opponentId, watcher.getLifeLost(opponentId));
        }
        int total = 0;
        for (Map.Entry<UUID, Integer> e : lost.entrySet()) {
            Player opponent = game.getPlayer(e.getKey());
            if (opponent != null && e.getValue() > 0) {
                total += opponent.loseLife(e.getValue(), game, source, false);
            }
        }
        if (total > 0) controller.gainLife(total, game, source);
        return true;
    }
}
