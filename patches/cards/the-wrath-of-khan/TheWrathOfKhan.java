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

public final class TheWrathOfKhan extends CardImpl {
    private static final FilterPermanent filter = new FilterPermanent("nontoken permanent");
    static { filter.add(TokenPredicate.FALSE); }

    public TheWrathOfKhan(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{2}{R}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- This Saga deals 4 damage to target creature an opponent controls. At the beginning of the next combat this turn, gain control of that creature until end of turn. Untap it. It gains haste until end of turn.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new TheWrathOfKhanSeizeEffect(), new TargetOpponentsCreaturePermanent());
        // II -- You may exile a card from your hand. If you do, draw a card.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new TheWrathOfKhanSwapEffect());
        // III -- Each opponent sacrifices a nontoken permanent of their choice.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III, new SacrificeOpponentsEffect(filter));
        this.addAbility(saga);
    }

    private TheWrathOfKhan(TheWrathOfKhan card) { super(card); }
    @Override
    public TheWrathOfKhan copy() { return new TheWrathOfKhan(this); }
}

class TheWrathOfKhanSeizeEffect extends OneShotEffect {
    TheWrathOfKhanSeizeEffect() {
        super(Outcome.GainControl);
        staticText = "{this} deals 4 damage to target creature an opponent controls. At the beginning of the next combat this turn, "
                + "gain control of that creature until end of turn. Untap it. It gains haste until end of turn";
    }
    private TheWrathOfKhanSeizeEffect(TheWrathOfKhanSeizeEffect effect) { super(effect); }
    @Override
    public TheWrathOfKhanSeizeEffect copy() { return new TheWrathOfKhanSeizeEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target == null) return false;
        target.damage(4, source.getSourceId(), source, game);
        game.applyEffects();
        Permanent still = game.getPermanent(target.getId());
        if (still == null || still.getZoneChangeCounter(game) != target.getZoneChangeCounter(game)) return true;
        Effect take = new GainControlTargetEffect(Duration.EndOfTurn);
        take.setTargetPointer(new FixedTarget(still, game));
        AtTheBeginOfCombatDelayedTriggeredAbility delayed = new AtTheBeginOfCombatDelayedTriggeredAbility(take);
        Effect untap = new UntapTargetEffect();
        untap.setTargetPointer(new FixedTarget(still, game));
        delayed.addEffect(untap);
        Effect haste = new GainAbilityTargetEffect(HasteAbility.getInstance(), Duration.EndOfTurn);
        haste.setTargetPointer(new FixedTarget(still, game));
        delayed.addEffect(haste);
        game.addDelayedTriggeredAbility(delayed, source);
        return true;
    }
}

class TheWrathOfKhanSwapEffect extends OneShotEffect {
    TheWrathOfKhanSwapEffect() {
        super(Outcome.DrawCard);
        staticText = "You may exile a card from your hand. If you do, draw a card";
    }
    private TheWrathOfKhanSwapEffect(TheWrathOfKhanSwapEffect effect) { super(effect); }
    @Override
    public TheWrathOfKhanSwapEffect copy() { return new TheWrathOfKhanSwapEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || player.getHand().isEmpty()) return false;
        if (!player.chooseUse(Outcome.DrawCard, "Exile a card from your hand to draw a card?", source, game)) return false;
        TargetCardInHand target = new TargetCardInHand();
        if (!player.choose(Outcome.Exile, player.getHand(), target, source, game)) return false;
        Card card = game.getCard(target.getFirstTarget());
        if (card == null || !player.moveCards(card, Zone.EXILED, source, game)) return false;
        player.drawCards(1, source, game);
        return true;
    }
}
