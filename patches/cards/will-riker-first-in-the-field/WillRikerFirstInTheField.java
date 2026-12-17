package mage.cards.w;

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

public final class WillRikerFirstInTheField extends CardImpl {
    public WillRikerFirstInTheField(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(4);
        this.toughness = new MageInt(3);
        // At the beginning of combat on your turn, reveal cards from the top of your library until you reveal two land cards. Put those land cards onto the battlefield and the rest on the bottom of your library in a random order. Sacrifice those lands at the beginning of your next end step.
        this.addAbility(new BeginningOfCombatTriggeredAbility(TargetController.YOU, new WillRikerFirstInTheFieldEffect(), false));
    }

    private WillRikerFirstInTheField(WillRikerFirstInTheField card) { super(card); }
    @Override
    public WillRikerFirstInTheField copy() { return new WillRikerFirstInTheField(this); }
}

class WillRikerFirstInTheFieldEffect extends OneShotEffect {
    WillRikerFirstInTheFieldEffect() {
        super(Outcome.PutLandInPlay);
        staticText = "reveal cards from the top of your library until you reveal two land cards. Put those land cards onto the battlefield "
                + "and the rest on the bottom of your library in a random order. Sacrifice those lands at the beginning of your next end step";
    }
    private WillRikerFirstInTheFieldEffect(WillRikerFirstInTheFieldEffect effect) { super(effect); }
    @Override
    public WillRikerFirstInTheFieldEffect copy() { return new WillRikerFirstInTheFieldEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        Cards revealed = new CardsImpl();
        Cards lands = new CardsImpl();
        for (Card card : player.getLibrary().getCards(game)) {
            revealed.add(card);
            if (card.isLand(game) && lands.size() < 2) lands.add(card);
            if (lands.size() >= 2) break;
        }
        player.revealCards(source, revealed, game);
        player.moveCards(lands, Zone.BATTLEFIELD, source, game);
        revealed.removeAll(lands);
        player.putCardsOnBottomOfLibrary(revealed, game, source, false);
        if (!lands.isEmpty()) {
            Effect sacrifice = new SacrificeTargetEffect("sacrifice those lands");
            sacrifice.setTargetPointer(new FixedTargets(lands, game));
            game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(sacrifice), source);
        }
        return true;
    }
}
