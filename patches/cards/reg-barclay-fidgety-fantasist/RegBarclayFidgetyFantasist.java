package mage.cards.r;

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

public final class RegBarclayFidgetyFantasist extends CardImpl {
    public RegBarclayFidgetyFantasist(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(1);
        this.toughness = new MageInt(5);

        // Seek out -- Whenever you draw your second card each turn, create a token that's a copy of another target creature you control, except it isn't legendary,
        // it's an Illusion artifact in addition to its other types, and it has haste. Exile that token at the beginning of the next end step.
        Ability ability = new DrawNthCardTriggeredAbility(new RegBarclayFidgetyFantasistEffect(), false, 2).withFlavorWord("Seek out");
        ability.addTarget(new TargetPermanent(StaticFilters.FILTER_ANOTHER_CREATURE_YOU_CONTROL));
        this.addAbility(ability);
    }

    private RegBarclayFidgetyFantasist(RegBarclayFidgetyFantasist card) { super(card); }
    @Override
    public RegBarclayFidgetyFantasist copy() { return new RegBarclayFidgetyFantasist(this); }
}

class RegBarclayFidgetyFantasistEffect extends OneShotEffect {
    RegBarclayFidgetyFantasistEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "create a token that's a copy of another target creature you control, except it isn't legendary, it's an Illusion artifact in addition to its other types, "
                + "and it has haste. Exile that token at the beginning of the next end step";
    }
    private RegBarclayFidgetyFantasistEffect(RegBarclayFidgetyFantasistEffect effect) { super(effect); }
    @Override
    public RegBarclayFidgetyFantasistEffect copy() { return new RegBarclayFidgetyFantasistEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target == null) return false;
        CreateTokenCopyTargetEffect effect = new CreateTokenCopyTargetEffect(source.getControllerId(), CardType.ARTIFACT, true)
                .setIsntLegendary(true).withAdditionalSubType(SubType.ILLUSION);
        effect.setTargetPointer(new FixedTarget(target, game));
        effect.apply(game, source);
        List<Permanent> tokens = effect.getAddedPermanents();
        if (!tokens.isEmpty()) {
            Effect exile = new ExileTargetEffect();
            exile.setTargetPointer(new FixedTargets(tokens, game));
            game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(exile), source);
        }
        return true;
    }
}
