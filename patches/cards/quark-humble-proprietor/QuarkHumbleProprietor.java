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

public final class QuarkHumbleProprietor extends CardImpl {
    public QuarkHumbleProprietor(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.FERENGI);
        this.subtype.add(SubType.ROGUE);
        this.power = new MageInt(1);
        this.toughness = new MageInt(2);

        // You can't sacrifice Treasure tokens.
        this.addAbility(new SimpleStaticAbility(new QuarkHumbleProprietorEffect()));
        // At the beginning of each upkeep, create a Treasure token.
        this.addAbility(new BeginningOfUpkeepTriggeredAbility(TargetController.ANY, new CreateTokenEffect(new TreasureToken()), false));
    }

    private QuarkHumbleProprietor(QuarkHumbleProprietor card) { super(card); }
    @Override
    public QuarkHumbleProprietor copy() { return new QuarkHumbleProprietor(this); }
}

class QuarkHumbleProprietorEffect extends ContinuousRuleModifyingEffectImpl {
    QuarkHumbleProprietorEffect() {
        super(Duration.WhileOnBattlefield, Outcome.Detriment);
        staticText = "You can't sacrifice Treasure tokens";
    }
    private QuarkHumbleProprietorEffect(QuarkHumbleProprietorEffect effect) { super(effect); }
    @Override
    public QuarkHumbleProprietorEffect copy() { return new QuarkHumbleProprietorEffect(this); }
    @Override
    public boolean checksEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.SACRIFICE_PERMANENT; }
    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!event.getPlayerId().equals(source.getControllerId())) return false;
        Permanent permanent = game.getPermanent(event.getTargetId());
        return permanent != null && permanent.isToken() && permanent.hasSubtype(SubType.TREASURE, game);
    }
    @Override
    public String getInfoMessage(Ability source, GameEvent event, Game game) { return "You can't sacrifice Treasure tokens."; }
}
