package mage.cards.j;

import java.util.*;
import mage.MageInt;
import mage.MageObject;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.condition.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.hint.*;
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
import mage.game.permanent.Permanent;
import mage.game.permanent.token.OfficerToken;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.util.CardUtil;
import mage.watchers.common.FacedDilemmaWatcher;

/**
 * Prism card (Star Trek).
 */
public final class JettRenoProblemSolver extends CardImpl {

    public JettRenoProblemSolver(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(1);
        this.toughness = new MageInt(2);

        // Whenever Jett Reno becomes tapped, surveil 1. If her power is 4 or greater, instead draw a card.
        this.addAbility(new BecomesTappedSourceTriggeredAbility(new JettRenoProblemSolverEffect()));

        // Whenever you face a dilemma, put a +1/+1 counter on Jett Reno.
        this.addAbility(new FacedDilemmaTriggeredAbility(new AddCountersSourceEffect(CounterType.P1P1.createInstance())));
    }

    private JettRenoProblemSolver(final JettRenoProblemSolver card) {
        super(card);
    }

    @Override
    public JettRenoProblemSolver copy() {
        return new JettRenoProblemSolver(this);
    }
}

class JettRenoProblemSolverEffect extends OneShotEffect {

    JettRenoProblemSolverEffect() {
        super(Outcome.DrawCard);
        staticText = "surveil 1. If her power is 4 or greater, instead draw a card";
    }

    private JettRenoProblemSolverEffect(final JettRenoProblemSolverEffect effect) {
        super(effect);
    }

    @Override
    public JettRenoProblemSolverEffect copy() {
        return new JettRenoProblemSolverEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        // her power as it resolves, or as she last existed on the battlefield
        Permanent jett = source.getSourcePermanentOrLKI(game);
        if (jett != null && jett.getPower().getValue() >= 4) {
            controller.drawCards(1, source, game);
        } else {
            controller.surveil(1, source, game);
        }
        return true;
    }
}
