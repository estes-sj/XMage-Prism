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

public final class GrayAndAdiraForeverJoined extends CardImpl {
    public GrayAndAdiraForeverJoined(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U/R}{U/R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.TRILL);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // At the beginning of combat on your turn, if you've cast a noncreature spell this turn, create a token that's a copy of target creature you control, except it isn't legendary.
        // It gains haste until end of turn. Sacrifice it at the beginning of the next end step.
        Ability ability = new BeginningOfCombatTriggeredAbility(TargetController.YOU, new GrayAndAdiraForeverJoinedEffect(), false)
                .withInterveningIf(GrayAndAdiraForeverJoinedCondition.instance);
        ability.addTarget(new TargetControlledCreaturePermanent());
        this.addAbility(ability, new SpellsCastWatcher());
    }

    private GrayAndAdiraForeverJoined(GrayAndAdiraForeverJoined card) { super(card); }
    @Override
    public GrayAndAdiraForeverJoined copy() { return new GrayAndAdiraForeverJoined(this); }
}

enum GrayAndAdiraForeverJoinedCondition implements Condition {
    instance;
    @Override
    public boolean apply(Game game, Ability source) {
        SpellsCastWatcher watcher = game.getState().getWatcher(SpellsCastWatcher.class);
        if (watcher == null) return false;
        for (Spell spell : watcher.getSpellsCastThisTurn(source.getControllerId())) {
            if (!spell.isCreature(game)) return true;
        }
        return false;
    }
    @Override
    public String toString() { return "you've cast a noncreature spell this turn"; }
}

class GrayAndAdiraForeverJoinedEffect extends OneShotEffect {
    GrayAndAdiraForeverJoinedEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "create a token that's a copy of target creature you control, except it isn't legendary. It gains haste until end of turn. Sacrifice it at the beginning of the next end step";
    }
    private GrayAndAdiraForeverJoinedEffect(GrayAndAdiraForeverJoinedEffect effect) { super(effect); }
    @Override
    public GrayAndAdiraForeverJoinedEffect copy() { return new GrayAndAdiraForeverJoinedEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target == null) return false;
        CreateTokenCopyTargetEffect effect = new CreateTokenCopyTargetEffect(source.getControllerId(), null, true).setIsntLegendary(true);
        effect.setTargetPointer(new FixedTarget(target, game));
        effect.apply(game, source);
        List<Permanent> tokens = effect.getAddedPermanents();
        if (!tokens.isEmpty()) {
            Effect sacrifice = new SacrificeTargetEffect();
            sacrifice.setTargetPointer(new FixedTargets(tokens, game));
            game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(sacrifice), source);
        }
        return true;
    }
}
