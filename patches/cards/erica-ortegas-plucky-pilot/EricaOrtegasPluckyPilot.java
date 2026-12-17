package mage.cards.e;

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

public final class EricaOrtegasPluckyPilot extends CardImpl {
    public EricaOrtegasPluckyPilot(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);
        // Haste
        this.addAbility(HasteAbility.getInstance());
        // Whenever Erica Ortegas becomes tapped, you may put a land card from your hand onto the battlefield. If you do, return a land you control to its owner's hand at the beginning of the next end step.
        this.addAbility(new BecomesTappedSourceTriggeredAbility(new EricaOrtegasPluckyPilotEffect()));
    }

    private EricaOrtegasPluckyPilot(EricaOrtegasPluckyPilot card) { super(card); }
    @Override
    public EricaOrtegasPluckyPilot copy() { return new EricaOrtegasPluckyPilot(this); }
}

class EricaOrtegasPluckyPilotEffect extends OneShotEffect {
    EricaOrtegasPluckyPilotEffect() {
        super(Outcome.PutLandInPlay);
        staticText = "you may put a land card from your hand onto the battlefield. If you do, return a land you control to its owner's hand at the beginning of the next end step";
    }
    private EricaOrtegasPluckyPilotEffect(EricaOrtegasPluckyPilotEffect effect) { super(effect); }
    @Override
    public EricaOrtegasPluckyPilotEffect copy() { return new EricaOrtegasPluckyPilotEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || player.getHand().count(StaticFilters.FILTER_CARD_LAND, game) == 0) return false;
        if (!player.chooseUse(Outcome.PutLandInPlay, "Put a land card from your hand onto the battlefield?", source, game)) return false;
        TargetCardInHand target = new TargetCardInHand(StaticFilters.FILTER_CARD_LAND);
        if (!player.choose(Outcome.PutLandInPlay, player.getHand(), target, source, game)) return false;
        Card card = game.getCard(target.getFirstTarget());
        if (card == null || !player.moveCards(card, Zone.BATTLEFIELD, source, game)) return false;
        game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(
                new ReturnToHandChosenControlledPermanentEffect(new FilterControlledLandPermanent())), source);
        return true;
    }
}
