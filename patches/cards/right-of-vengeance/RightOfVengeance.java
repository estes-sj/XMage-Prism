package mage.cards.r;

import java.util.UUID;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.effects.common.CreateDelayedTriggeredAbilityEffect;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.effects.common.DestroyTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.game.events.DamagedEvent;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.KlingonWarriorToken;
import mage.target.targetpointer.FixedTarget;

public final class RightOfVengeance extends CardImpl {
    public RightOfVengeance(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{3}{W}");
        // Until end of turn, whenever a creature deals combat damage to you, destroy that creature and create a 2/1 red Klingon Warrior creature token with haste.
        this.getSpellAbility().addEffect(new CreateDelayedTriggeredAbilityEffect(new RightOfVengeanceTrigger())
                .setText("until end of turn, whenever a creature deals combat damage to you, destroy that creature and create a 2/1 red Klingon Warrior creature token with haste"));
    }

    private RightOfVengeance(RightOfVengeance card) { super(card); }
    @Override
    public RightOfVengeance copy() { return new RightOfVengeance(this); }
}

class RightOfVengeanceTrigger extends DelayedTriggeredAbility {
    RightOfVengeanceTrigger() {
        super(new DestroyTargetEffect(), Duration.EndOfTurn, false);
        this.addEffect(new CreateTokenEffect(new KlingonWarriorToken()));
    }
    private RightOfVengeanceTrigger(RightOfVengeanceTrigger ability) { super(ability); }
    @Override
    public RightOfVengeanceTrigger copy() { return new RightOfVengeanceTrigger(this); }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGED_PLAYER;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!(event instanceof DamagedEvent) || !((DamagedEvent) event).isCombatDamage()
                || !event.getTargetId().equals(getControllerId())) return false;
        Permanent creature = game.getPermanentOrLKIBattlefield(event.getSourceId());
        if (creature == null || !creature.isCreature(game)) return false;
        getEffects().setTargetPointer(new FixedTarget(creature, game));
        return true;
    }

    @Override
    public String getRule() {
        return "Whenever a creature deals combat damage to you, destroy that creature and create a 2/1 red Klingon Warrior creature token with haste.";
    }
}
