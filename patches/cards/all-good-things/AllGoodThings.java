package mage.cards.a;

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

public final class AllGoodThings extends CardImpl {
    public AllGoodThings(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{G}{U}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this, SagaChapter.CHAPTER_IV);
        // I, II, III -- Draw two cards, then exile a card from your hand.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, SagaChapter.CHAPTER_III,
                new Effects(new DrawCardSourceControllerEffect(2), new AllGoodThingsExileEffect()), null);
        // IV -- If all cards exiled with this Saga share a card type, you gain 10 life.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_IV, new AllGoodThingsLifeEffect());
        this.addAbility(saga);
    }

    private AllGoodThings(AllGoodThings card) { super(card); }
    @Override
    public AllGoodThings copy() { return new AllGoodThings(this); }
}

class AllGoodThingsExileEffect extends OneShotEffect {
    AllGoodThingsExileEffect() {
        super(Outcome.Exile);
        staticText = "then exile a card from your hand";
    }
    private AllGoodThingsExileEffect(AllGoodThingsExileEffect effect) { super(effect); }
    @Override
    public AllGoodThingsExileEffect copy() { return new AllGoodThingsExileEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || player.getHand().isEmpty()) return false;
        TargetCardInHand target = new TargetCardInHand();
        if (!player.choose(Outcome.Exile, player.getHand(), target, source, game)) return false;
        Card card = game.getCard(target.getFirstTarget());
        if (card == null) return false;
        return player.moveCardsToExile(card, source, game, true, CardUtil.getExileZoneId(game, source), CardUtil.getSourceName(game, source));
    }
}

class AllGoodThingsLifeEffect extends OneShotEffect {
    AllGoodThingsLifeEffect() {
        super(Outcome.GainLife);
        staticText = "if all cards exiled with this Saga share a card type, you gain 10 life";
    }
    private AllGoodThingsLifeEffect(AllGoodThingsLifeEffect effect) { super(effect); }
    @Override
    public AllGoodThingsLifeEffect copy() { return new AllGoodThingsLifeEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        ExileZone zone = game.getExile().getExileZone(CardUtil.getExileZoneId(game, source));
        if (player == null || zone == null || zone.isEmpty()) return false;
        for (CardType type : CardType.values()) {
            boolean all = true;
            for (Card card : zone.getCards(game)) {
                if (!card.getCardType(game).contains(type)) { all = false; break; }
            }
            if (all) {
                player.gainLife(10, game, source);
                return true;
            }
        }
        return true;
    }
}
