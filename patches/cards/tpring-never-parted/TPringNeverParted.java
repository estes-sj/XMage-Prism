package mage.cards.t;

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

public final class TPringNeverParted extends CardImpl {
    public TPringNeverParted(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{G}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.VULCAN);
        this.subtype.add(SubType.CITIZEN);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Kal-if-fee -- When T'Pring enters, choose another target creature you control and target creature an opponent controls. You may have the chosen creatures fight each other.
        // Whenever a creature that fought this way dies this turn, you draw a card.
        Ability ability = new EntersBattlefieldTriggeredAbility(new TPringNeverPartedEffect());
        ability.addTarget(new TargetPermanent(StaticFilters.FILTER_ANOTHER_CREATURE_YOU_CONTROL));
        ability.addTarget(new TargetOpponentsCreaturePermanent());
        this.addAbility(ability.withFlavorWord("Kal-if-fee"));
    }

    private TPringNeverParted(TPringNeverParted card) { super(card); }
    @Override
    public TPringNeverParted copy() { return new TPringNeverParted(this); }
}

class TPringNeverPartedEffect extends OneShotEffect {
    TPringNeverPartedEffect() {
        super(Outcome.Damage);
        staticText = "choose another target creature you control and target creature an opponent controls. You may have the chosen creatures fight each other. "
                + "Whenever a creature that fought this way dies this turn, you draw a card";
    }
    private TPringNeverPartedEffect(TPringNeverPartedEffect effect) { super(effect); }
    @Override
    public TPringNeverPartedEffect copy() { return new TPringNeverPartedEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Permanent mine = game.getPermanent(source.getTargets().get(0).getFirstTarget());
        Permanent theirs = game.getPermanent(source.getTargets().get(1).getFirstTarget());
        if (player == null || mine == null || theirs == null) return false;
        if (!player.chooseUse(Outcome.Damage, "Have the chosen creatures fight each other?", source, game)) return false;
        for (Permanent fighter : Arrays.asList(mine, theirs)) {
            DelayedTriggeredAbility delayed = new WhenTargetDiesDelayedTriggeredAbility(new DrawCardSourceControllerEffect(1), Duration.EndOfTurn, SetTargetPointer.NONE);
            TargetPermanent chosen = new TargetPermanent();
            chosen.add(fighter.getId(), game);
            delayed.addTarget(chosen);
            game.addDelayedTriggeredAbility(delayed, source);
        }
        return mine.fight(theirs, source, game);
    }
}
