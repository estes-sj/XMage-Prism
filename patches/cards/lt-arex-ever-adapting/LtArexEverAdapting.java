package mage.cards.l;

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

public final class LtArexEverAdapting extends CardImpl {
    public LtArexEverAdapting(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{5}{G}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.EDOSIAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(0);
        this.toughness = new MageInt(0);
        // Trample
        this.addAbility(TrampleAbility.getInstance());
        // Strange new worlds -- Lt. Arex's power and toughness are each equal to the number of differently named lands you control.
        this.addAbility(new SimpleStaticAbility(Zone.ALL, new SetBasePowerToughnessSourceEffect(StrangeNewWorldsValue.instance))
                .setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance));
        // When Lt. Arex enters, draw three cards. You may put up to three land cards from your hand onto the battlefield tapped.
        Ability ability = new EntersBattlefieldTriggeredAbility(new DrawCardSourceControllerEffect(3));
        ability.addEffect(new LtArexEverAdaptingEffect());
        this.addAbility(ability);
    }

    private LtArexEverAdapting(LtArexEverAdapting card) { super(card); }
    @Override
    public LtArexEverAdapting copy() { return new LtArexEverAdapting(this); }
}

class LtArexEverAdaptingEffect extends OneShotEffect {
    LtArexEverAdaptingEffect() {
        super(Outcome.PutLandInPlay);
        staticText = "You may put up to three land cards from your hand onto the battlefield tapped";
    }
    private LtArexEverAdaptingEffect(LtArexEverAdaptingEffect effect) { super(effect); }
    @Override
    public LtArexEverAdaptingEffect copy() { return new LtArexEverAdaptingEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        TargetCardInHand target = new TargetCardInHand(0, 3, StaticFilters.FILTER_CARD_LAND);
        if (!player.choose(Outcome.PutLandInPlay, player.getHand(), target, source, game)) return true;
        Cards cards = new CardsImpl(target.getTargets());
        return player.moveCards(cards.getCards(game), Zone.BATTLEFIELD, source, game, true, false, true, null);
    }
}
