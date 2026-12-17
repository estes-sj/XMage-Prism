package mage.cards.q;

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

public final class QYourIllustriousHost extends CardImpl {
    private static final FilterControlledPermanent filter = new FilterControlledPermanent("untapped Faeries you control");
    static {
        filter.add(SubType.FAERIE.getPredicate());
        filter.add(TappedPredicate.UNTAPPED);
    }

    public QYourIllustriousHost(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{W}{U}{B}{R}{G}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.Q);
        this.power = new MageInt(5);
        this.toughness = new MageInt(5);

        // Tap three untapped Faeries you control: Exile cards from the top of your library until you exile a nonland card. You may cast that card without paying its mana cost.
        this.addAbility(new SimpleActivatedAbility(new QYourIllustriousHostEffect(), new TapTargetCost(3, 3, filter)));
    }

    private QYourIllustriousHost(QYourIllustriousHost card) { super(card); }
    @Override
    public QYourIllustriousHost copy() { return new QYourIllustriousHost(this); }
}

class QYourIllustriousHostEffect extends OneShotEffect {
    QYourIllustriousHostEffect() {
        super(Outcome.PlayForFree);
        staticText = "Exile cards from the top of your library until you exile a nonland card. You may cast that card without paying its mana cost";
    }
    private QYourIllustriousHostEffect(QYourIllustriousHostEffect effect) { super(effect); }
    @Override
    public QYourIllustriousHostEffect copy() { return new QYourIllustriousHostEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        Card nonland = null;
        for (Card card : player.getLibrary().getCards(game)) {
            player.moveCards(card, Zone.EXILED, source, game);
            if (!card.isLand(game)) { nonland = card; break; }
        }
        if (nonland != null && game.getState().getZone(nonland.getId()) == Zone.EXILED
                && player.chooseUse(Outcome.PlayForFree, "Cast " + nonland.getName() + " without paying its mana cost?", source, game)) {
            CardUtil.castSingle(player, source, game, nonland, true);
        }
        return true;
    }
}
