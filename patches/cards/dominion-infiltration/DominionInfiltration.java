package mage.cards.d;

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

public final class DominionInfiltration extends CardImpl {
    public DominionInfiltration(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{X}{R}{R}{R}");
        // Choose X target creatures your opponents control. For each of them, create a token that's a copy of that creature, except it has changeling.
        // Those tokens gain haste. Exile those tokens at the beginning of the next end step.
        this.getSpellAbility().addEffect(new DominionInfiltrationEffect());
        this.getSpellAbility().addTarget(new TargetPermanent(0, 1, StaticFilters.FILTER_OPPONENTS_PERMANENT_CREATURE));
        this.getSpellAbility().setTargetAdjuster(new TargetsCountAdjuster(GetXValue.instance));
    }

    private DominionInfiltration(DominionInfiltration card) { super(card); }
    @Override
    public DominionInfiltration copy() { return new DominionInfiltration(this); }
}

class DominionInfiltrationEffect extends OneShotEffect {
    DominionInfiltrationEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "Choose X target creatures your opponents control. For each of them, create a token that's a copy of that creature, "
                + "except it has changeling. Those tokens gain haste. Exile those tokens at the beginning of the next end step";
    }
    private DominionInfiltrationEffect(DominionInfiltrationEffect effect) { super(effect); }
    @Override
    public DominionInfiltrationEffect copy() { return new DominionInfiltrationEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        List<Permanent> tokens = new ArrayList<>();
        for (UUID targetId : getTargetPointer().getTargets(game, source)) {
            Permanent permanent = game.getPermanent(targetId);
            if (permanent == null) continue;
            CreateTokenCopyTargetEffect effect = new CreateTokenCopyTargetEffect(source.getControllerId(), null, true)
                    .addAdditionalAbilities(new ChangelingAbility());
            effect.setTargetPointer(new FixedTarget(permanent, game));
            effect.apply(game, source);
            tokens.addAll(effect.getAddedPermanents());
        }
        if (!tokens.isEmpty()) {
            Effect exile = new ExileTargetEffect();
            exile.setTargetPointer(new FixedTargets(tokens, game));
            game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(exile), source);
        }
        return true;
    }
}
