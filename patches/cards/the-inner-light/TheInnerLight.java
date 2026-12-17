package mage.cards.t;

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

public final class TheInnerLight extends CardImpl {
    private static final FilterCard filter = new FilterCreatureCard("green or white creature card from your graveyard");
    static { filter.add(Predicates.or(new ColorPredicate(ObjectColor.GREEN), new ColorPredicate(ObjectColor.WHITE))); }

    public TheInnerLight(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{G}{W}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- Return target green or white creature card from your graveyard to the battlefield.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new ReturnFromGraveyardToBattlefieldTargetEffect(), new TargetCardInYourGraveyard(filter));
        // II -- Choose target creature. Whenever it deals combat damage to a player this turn, you draw that many cards.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new TheInnerLightEffect(), new TargetCreaturePermanent());
        // III -- You gain life equal to the greatest power among creatures you control. Create a Treasure token.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III,
                new GainLifeEffect(GreatestAmongPermanentsValue.POWER_CONTROLLED_CREATURES).setText("you gain life equal to the greatest power among creatures you control"),
                new CreateTokenEffect(new TreasureToken()));
        this.addAbility(saga);
    }

    private TheInnerLight(TheInnerLight card) { super(card); }
    @Override
    public TheInnerLight copy() { return new TheInnerLight(this); }
}

class TheInnerLightEffect extends OneShotEffect {
    TheInnerLightEffect() {
        super(Outcome.DrawCard);
        staticText = "Choose target creature. Whenever it deals combat damage to a player this turn, you draw that many cards";
    }
    private TheInnerLightEffect(TheInnerLightEffect effect) { super(effect); }
    @Override
    public TheInnerLightEffect copy() { return new TheInnerLightEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target == null) return false;
        game.addDelayedTriggeredAbility(new TheInnerLightDelayedTrigger(new MageObjectReference(target, game)), source);
        return true;
    }
}

class TheInnerLightDelayedTrigger extends DelayedTriggeredAbility {
    private final MageObjectReference creature;
    TheInnerLightDelayedTrigger(MageObjectReference creature) {
        super(new TheInnerLightDrawEffect(), Duration.EndOfTurn, false);
        this.creature = creature;
        setTriggerPhrase("Whenever it deals combat damage to a player this turn, ");
    }
    private TheInnerLightDelayedTrigger(TheInnerLightDelayedTrigger ability) { super(ability); this.creature = ability.creature; }
    @Override
    public TheInnerLightDelayedTrigger copy() { return new TheInnerLightDelayedTrigger(this); }
    @Override
    public boolean checkEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.DAMAGED_PLAYER; }
    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!((DamagedEvent) event).isCombatDamage() || !creature.refersTo(game.getPermanentOrLKIBattlefield(event.getSourceId()), game)) return false;
        getEffects().setValue("amount", event.getAmount());
        return true;
    }
}

class TheInnerLightDrawEffect extends OneShotEffect {
    TheInnerLightDrawEffect() { super(Outcome.DrawCard); staticText = "you draw that many cards"; }
    private TheInnerLightDrawEffect(TheInnerLightDrawEffect effect) { super(effect); }
    @Override
    public TheInnerLightDrawEffect copy() { return new TheInnerLightDrawEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Object amount = getValue("amount");
        if (player == null || !(amount instanceof Integer)) return false;
        player.drawCards((Integer) amount, source, game);
        return true;
    }
}
