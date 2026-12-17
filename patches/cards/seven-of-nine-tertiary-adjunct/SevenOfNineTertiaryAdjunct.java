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

public final class SevenOfNineTertiaryAdjunct extends CardImpl {
    public SevenOfNineTertiaryAdjunct(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT, CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BORG);
        this.power = new MageInt(1);
        this.toughness = new MageInt(4);
        // That Is Irrelevant -- {T}: Draw a card, then discard a card. When you discard a nonland card this way, put two charge counters on up to one target artifact.
        this.addAbility(new SimpleActivatedAbility(new SevenOfNineTertiaryAdjunctEffect(), new TapSourceCost()).withFlavorWord("That Is Irrelevant"));
    }

    private SevenOfNineTertiaryAdjunct(SevenOfNineTertiaryAdjunct card) { super(card); }
    @Override
    public SevenOfNineTertiaryAdjunct copy() { return new SevenOfNineTertiaryAdjunct(this); }
}

class SevenOfNineTertiaryAdjunctEffect extends OneShotEffect {
    SevenOfNineTertiaryAdjunctEffect() {
        super(Outcome.DrawCard);
        staticText = "draw a card, then discard a card. When you discard a nonland card this way, put two charge counters on up to one target artifact";
    }
    private SevenOfNineTertiaryAdjunctEffect(SevenOfNineTertiaryAdjunctEffect effect) { super(effect); }
    @Override
    public SevenOfNineTertiaryAdjunctEffect copy() { return new SevenOfNineTertiaryAdjunctEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        player.drawCards(1, source, game);
        Cards discarded = player.discard(1, false, false, source, game);
        boolean nonland = false;
        for (Card card : discarded.getCards(game)) {
            if (!card.isLand(game)) nonland = true;
        }
        if (nonland) {
            ReflexiveTriggeredAbility reflexive = new ReflexiveTriggeredAbility(
                    new AddCountersTargetEffect(CounterType.CHARGE.createInstance(2)), false,
                    "put two charge counters on up to one target artifact");
            reflexive.addTarget(new TargetPermanent(0, 1, StaticFilters.FILTER_PERMANENT_ARTIFACT));
            game.fireReflexiveTriggeredAbility(reflexive, source);
        }
        return true;
    }
}
