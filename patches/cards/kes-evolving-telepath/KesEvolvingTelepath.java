package mage.cards.k;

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

public final class KesEvolvingTelepath extends CardImpl {
    public KesEvolvingTelepath(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.OCAMPA);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(6);
        // At the beginning of your end step, put a time counter on Kes, then draw X cards, where X is the number of time counters on her. Then if she has nine or more time counters on her, sacrifice her.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(TargetController.YOU, new KesEvolvingTelepathEffect(), false));
    }

    private KesEvolvingTelepath(KesEvolvingTelepath card) { super(card); }
    @Override
    public KesEvolvingTelepath copy() { return new KesEvolvingTelepath(this); }
}

class KesEvolvingTelepathEffect extends OneShotEffect {
    KesEvolvingTelepathEffect() {
        super(Outcome.DrawCard);
        staticText = "put a time counter on {this}, then draw X cards, where X is the number of time counters on her. "
                + "Then if she has nine or more time counters on her, sacrifice her";
    }
    private KesEvolvingTelepathEffect(KesEvolvingTelepathEffect effect) { super(effect); }
    @Override
    public KesEvolvingTelepathEffect copy() { return new KesEvolvingTelepathEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (player == null || self == null) return false;
        self.addCounters(CounterType.TIME.createInstance(), source.getControllerId(), source, game);
        game.processAction();
        int x = self.getCounters(game).getCount(CounterType.TIME);
        player.drawCards(x, source, game);
        if (x >= 9) self.sacrifice(source, game);
        return true;
    }
}
