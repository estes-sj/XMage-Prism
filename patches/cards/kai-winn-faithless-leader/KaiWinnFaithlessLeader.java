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

public final class KaiWinnFaithlessLeader extends CardImpl {
    public KaiWinnFaithlessLeader(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{B}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BAJORAN);
        this.subtype.add(SubType.CLERIC);
        this.power = new MageInt(3);
        this.toughness = new MageInt(1);

        // As Kai Winn enters, choose a nonland card name.
        this.addAbility(new AsEntersBattlefieldAbility(new ChooseACardNameEffect(ChooseACardNameEffect.TypeOfName.NON_LAND_NAME)));
        // Whenever an opponent casts a spell with the chosen name or activates an ability of a source with the chosen name, that player loses 3 life.
        this.addAbility(new KaiWinnFaithlessLeaderTriggeredAbility());
    }

    private KaiWinnFaithlessLeader(KaiWinnFaithlessLeader card) { super(card); }
    @Override
    public KaiWinnFaithlessLeader copy() { return new KaiWinnFaithlessLeader(this); }
}

class KaiWinnFaithlessLeaderTriggeredAbility extends TriggeredAbilityImpl {
    KaiWinnFaithlessLeaderTriggeredAbility() {
        super(Zone.BATTLEFIELD, new LoseLifeTargetEffect(3).setText("that player loses 3 life"), false);
        setTriggerPhrase("Whenever an opponent casts a spell with the chosen name or activates an ability of a source with the chosen name, ");
    }
    private KaiWinnFaithlessLeaderTriggeredAbility(KaiWinnFaithlessLeaderTriggeredAbility ability) { super(ability); }
    @Override
    public KaiWinnFaithlessLeaderTriggeredAbility copy() { return new KaiWinnFaithlessLeaderTriggeredAbility(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.SPELL_CAST || event.getType() == GameEvent.EventType.ACTIVATED_ABILITY;
    }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!game.getOpponents(getControllerId()).contains(event.getPlayerId())) return false;
        String name = (String) game.getState().getValue(getSourceId().toString() + ChooseACardNameEffect.INFO_KEY);
        MageObject object = game.getObject(event.getSourceId());
        if (name == null || object == null || !name.equals(object.getName())) return false;
        getEffects().setTargetPointer(new FixedTarget(event.getPlayerId()));
        return true;
    }
}
