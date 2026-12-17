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

public final class DathonHisHeartOpen extends CardImpl {
    private static final FilterSpell filter = new FilterSpell("an enchantment spell");
    static { filter.add(CardType.ENCHANTMENT.getPredicate()); }

    public DathonHisHeartOpen(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{G}{U}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.TAMARIAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);
        // Whenever you cast an enchantment spell, draw a card. If it's a Saga spell, Dathon deals 2 damage to each opponent.
        this.addAbility(new SpellCastControllerTriggeredAbility(new DathonHisHeartOpenCastEffect(), filter, false, SetTargetPointer.SPELL));
        // {2}: Choose a counter on target enchantment you control. Put another counter of that kind on it. Activate only as a sorcery.
        Ability ability = new ActivateAsSorceryActivatedAbility(new DathonHisHeartOpenEffect(), new ManaCostsImpl<>("{2}"));
        ability.addTarget(new TargetControlledPermanent(StaticFilters.FILTER_CONTROLLED_PERMANENT_ENCHANTMENT));
        this.addAbility(ability);
    }

    private DathonHisHeartOpen(DathonHisHeartOpen card) { super(card); }
    @Override
    public DathonHisHeartOpen copy() { return new DathonHisHeartOpen(this); }
}

class DathonHisHeartOpenCastEffect extends OneShotEffect {
    DathonHisHeartOpenCastEffect() {
        super(Outcome.DrawCard);
        staticText = "draw a card. If it's a Saga spell, {this} deals 2 damage to each opponent";
    }
    private DathonHisHeartOpenCastEffect(DathonHisHeartOpenCastEffect effect) { super(effect); }
    @Override
    public DathonHisHeartOpenCastEffect copy() { return new DathonHisHeartOpenCastEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        player.drawCards(1, source, game);
        Spell spell = game.getSpell(getTargetPointer().getFirst(game, source));
        if (spell != null && spell.hasSubtype(SubType.SAGA, game)) {
            for (UUID opponentId : game.getOpponents(source.getControllerId())) {
                Player opponent = game.getPlayer(opponentId);
                if (opponent != null) opponent.damage(2, source.getSourceId(), source, game);
            }
        }
        return true;
    }
}

class DathonHisHeartOpenEffect extends OneShotEffect {
    DathonHisHeartOpenEffect() {
        super(Outcome.Benefit);
        staticText = "Choose a counter on target enchantment you control. Put another counter of that kind on it";
    }
    private DathonHisHeartOpenEffect(DathonHisHeartOpenEffect effect) { super(effect); }
    @Override
    public DathonHisHeartOpenEffect copy() { return new DathonHisHeartOpenEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Permanent permanent = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (player == null || permanent == null || permanent.getCounters(game).isEmpty()) return false;
        Set<String> kinds = new LinkedHashSet<>(permanent.getCounters(game).keySet());
        String kind;
        if (kinds.size() == 1) {
            kind = kinds.iterator().next();
        } else {
            Choice choice = new ChoiceImpl(true);
            choice.setChoices(kinds);
            choice.setMessage("Choose a kind of counter");
            if (!player.choose(Outcome.Benefit, choice, game)) return false;
            kind = choice.getChoice();
        }
        permanent.addCounters(new Counter(kind, 1), source.getControllerId(), source, game);
        return true;
    }
}
