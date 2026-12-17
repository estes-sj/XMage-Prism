package mage.cards.c;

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

public final class ChiefMontgomeryScott extends CardImpl {
    public ChiefMontgomeryScott(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{G}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Strange new worlds -- {6}, {T}: You may put a creature or Spacecraft card from your hand onto the battlefield. It enters with X additional +1/+1 counters on it if it's a creature
        // and X additional charge counters on it if it's a Spacecraft, where X is the number of differently named lands you control.
        Ability ability = new SimpleActivatedAbility(new ChiefMontgomeryScottEffect(), new ManaCostsImpl<>("{6}"));
        ability.addCost(new TapSourceCost());
        this.addAbility(ability.setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance));
    }

    private ChiefMontgomeryScott(ChiefMontgomeryScott card) { super(card); }
    @Override
    public ChiefMontgomeryScott copy() { return new ChiefMontgomeryScott(this); }
}

class ChiefMontgomeryScottEffect extends OneShotEffect {
    ChiefMontgomeryScottEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "You may put a creature or Spacecraft card from your hand onto the battlefield. It enters with X additional +1/+1 counters on it if it's a creature "
                + "and X additional charge counters on it if it's a Spacecraft, where X is the number of differently named lands you control";
    }
    private ChiefMontgomeryScottEffect(ChiefMontgomeryScottEffect effect) { super(effect); }
    @Override
    public ChiefMontgomeryScottEffect copy() { return new ChiefMontgomeryScottEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        FilterCard filter = new FilterCard("creature or Spacecraft card");
        filter.add(Predicates.or(CardType.CREATURE.getPredicate(), SubType.SPACECRAFT.getPredicate()));
        TargetCardInHand target = new TargetCardInHand(0, 1, filter);
        if (!player.choose(Outcome.PutCardInPlay, player.getHand(), target, source, game)) return false;
        Card card = game.getCard(target.getFirstTarget());
        if (card == null) return false;
        int x = StrangeNewWorldsValue.instance.calculate(game, source, this);
        Counters counters = new Counters();
        if (card.isCreature(game)) counters.addCounter(CounterType.P1P1.createInstance(x));
        if (card.hasSubtype(SubType.SPACECRAFT, game)) counters.addCounter(CounterType.CHARGE.createInstance(x));
        if (x > 0 && !counters.isEmpty()) game.setEnterWithCounters(card.getId(), counters);
        return player.moveCards(card, Zone.BATTLEFIELD, source, game);
    }
}
