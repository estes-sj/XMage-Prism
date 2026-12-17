package mage.cards.j;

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

public final class JaniceRandEssentialAide extends CardImpl {
    public JaniceRandEssentialAide(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{G}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Whenever a commander you control enters or attacks, put a +1/+1 counter on it, then reveal cards from the top of your library until you reveal a land card.
        // Put that card onto the battlefield tapped and the rest on the bottom of your library in a random order.
        this.addAbility(new JaniceRandEssentialAideTriggeredAbility());
    }

    private JaniceRandEssentialAide(JaniceRandEssentialAide card) { super(card); }
    @Override
    public JaniceRandEssentialAide copy() { return new JaniceRandEssentialAide(this); }
}

class JaniceRandEssentialAideTriggeredAbility extends TriggeredAbilityImpl {
    JaniceRandEssentialAideTriggeredAbility() {
        super(Zone.BATTLEFIELD, new JaniceRandEssentialAideEffect(), false);
        setTriggerPhrase("Whenever a commander you control enters or attacks, ");
    }
    private JaniceRandEssentialAideTriggeredAbility(JaniceRandEssentialAideTriggeredAbility ability) { super(ability); }
    @Override
    public JaniceRandEssentialAideTriggeredAbility copy() { return new JaniceRandEssentialAideTriggeredAbility(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.ENTERS_THE_BATTLEFIELD || event.getType() == GameEvent.EventType.ATTACKER_DECLARED;
    }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        UUID id = event.getType() == GameEvent.EventType.ATTACKER_DECLARED ? event.getSourceId() : event.getTargetId();
        Permanent permanent = game.getPermanent(id);
        Player controller = game.getPlayer(getControllerId());
        if (permanent == null || controller == null || !permanent.isControlledBy(getControllerId())) return false;
        if (!game.getCommandersIds(controller, CommanderCardType.COMMANDER_OR_OATHBREAKER, false).contains(permanent.getId())) return false;
        getEffects().setTargetPointer(new FixedTarget(permanent, game));
        return true;
    }
}

class JaniceRandEssentialAideEffect extends OneShotEffect {
    JaniceRandEssentialAideEffect() {
        super(Outcome.PutLandInPlay);
        staticText = "put a +1/+1 counter on it, then reveal cards from the top of your library until you reveal a land card. "
                + "Put that card onto the battlefield tapped and the rest on the bottom of your library in a random order";
    }
    private JaniceRandEssentialAideEffect(JaniceRandEssentialAideEffect effect) { super(effect); }
    @Override
    public JaniceRandEssentialAideEffect copy() { return new JaniceRandEssentialAideEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        Permanent commander = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (commander != null) commander.addCounters(CounterType.P1P1.createInstance(), source.getControllerId(), source, game);
        Cards revealed = new CardsImpl();
        Card land = null;
        for (Card card : player.getLibrary().getCards(game)) {
            revealed.add(card);
            if (card.isLand(game)) { land = card; break; }
        }
        player.revealCards(source, revealed, game);
        if (land != null) {
            player.moveCards(land, Zone.BATTLEFIELD, source, game, true, false, false, null);
            revealed.remove(land);
        }
        revealed.retainZone(Zone.LIBRARY, game);
        player.putCardsOnBottomOfLibrary(revealed, game, source, false);
        return true;
    }
}
