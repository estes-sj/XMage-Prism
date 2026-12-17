package mage.cards.n;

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

public final class NyotaUhuraCommunications extends CardImpl {
    public NyotaUhuraCommunications(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(4);

        // Hailing Frequencies -- As Nyota Uhura enters, choose a number between 0 and 10.
        this.addAbility(new AsEntersBattlefieldAbility(new NyotaUhuraCommunicationsChooseEffect()).withFlavorWord("Hailing Frequencies"));
        // Open a Channel -- Whenever an opponent casts a spell with mana value equal to the chosen number, you draw a card.
        this.addAbility(new NyotaUhuraCommunicationsTriggeredAbility().withFlavorWord("Open a Channel"));
    }

    private NyotaUhuraCommunications(NyotaUhuraCommunications card) { super(card); }
    @Override
    public NyotaUhuraCommunications copy() { return new NyotaUhuraCommunications(this); }
}

class NyotaUhuraCommunicationsChooseEffect extends OneShotEffect {
    static final String KEY = "UHURA_NUMBER";
    NyotaUhuraCommunicationsChooseEffect() {
        super(Outcome.Neutral);
        staticText = "choose a number between 0 and 10";
    }
    private NyotaUhuraCommunicationsChooseEffect(NyotaUhuraCommunicationsChooseEffect effect) { super(effect); }
    @Override
    public NyotaUhuraCommunicationsChooseEffect copy() { return new NyotaUhuraCommunicationsChooseEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        int number = player.getAmount(0, 10, "Choose a number between 0 and 10", source, game);
        game.informPlayers(CardUtil.getSourceLogName(game, source) + ": " + player.getLogName() + " chose " + number);
        game.getState().setValue(source.getSourceId().toString() + KEY, number);
        // shown with the card's rules, as upstream does for Haktos the Unscarred
        Permanent permanent = game.getPermanentEntering(source.getSourceId());
        if (permanent == null) {
            permanent = game.getPermanent(source.getSourceId());
        }
        if (permanent != null) {
            permanent.addInfo("chosen number", CardUtil.addToolTipMarkTags("Chosen number: " + number), game);
        }
        return true;
    }
}

class NyotaUhuraCommunicationsTriggeredAbility extends TriggeredAbilityImpl {
    NyotaUhuraCommunicationsTriggeredAbility() {
        super(Zone.BATTLEFIELD, new DrawCardSourceControllerEffect(1), false);
        setTriggerPhrase("Whenever an opponent casts a spell with mana value equal to the chosen number, ");
    }
    private NyotaUhuraCommunicationsTriggeredAbility(NyotaUhuraCommunicationsTriggeredAbility ability) { super(ability); }
    @Override
    public NyotaUhuraCommunicationsTriggeredAbility copy() { return new NyotaUhuraCommunicationsTriggeredAbility(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.SPELL_CAST; }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!game.getOpponents(getControllerId()).contains(event.getPlayerId())) return false;
        Object number = game.getState().getValue(getSourceId().toString() + NyotaUhuraCommunicationsChooseEffect.KEY);
        Spell spell = game.getSpell(event.getTargetId());
        return number instanceof Integer && spell != null && spell.getManaValue() == (Integer) number;
    }
}
