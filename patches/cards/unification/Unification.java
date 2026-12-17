package mage.cards.u;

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

public final class Unification extends CardImpl {
    public Unification(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{W}{U}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- The owner of up to one target creature draws two cards, then shuffles that creature into their library.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new UnificationDrawShuffleEffect(), new TargetPermanent(0, 1, StaticFilters.FILTER_PERMANENT_CREATURE));
        // II -- You may put a Spacecraft card from your hand or graveyard onto the battlefield.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new UnificationPutEffect());
        // III -- You and target opponent each draw two cards.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III, new Effects(
                new DrawCardSourceControllerEffect(2).setText("you"), new DrawCardTargetEffect(2).setText("and target opponent each draw two cards")), new TargetOpponent());
        this.addAbility(saga);
    }

    private Unification(Unification card) { super(card); }
    @Override
    public Unification copy() { return new Unification(this); }
}

class UnificationDrawShuffleEffect extends OneShotEffect {
    UnificationDrawShuffleEffect() {
        super(Outcome.Benefit);
        staticText = "The owner of up to one target creature draws two cards, then shuffles that creature into their library";
    }
    private UnificationDrawShuffleEffect(UnificationDrawShuffleEffect effect) { super(effect); }
    @Override
    public UnificationDrawShuffleEffect copy() { return new UnificationDrawShuffleEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Permanent creature = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (creature == null) return false;
        Player owner = game.getPlayer(creature.getOwnerId());
        if (owner == null) return false;
        owner.drawCards(2, source, game);
        owner.moveCards(creature, Zone.LIBRARY, source, game);
        owner.shuffleLibrary(source, game);
        return true;
    }
}

class UnificationPutEffect extends OneShotEffect {
    UnificationPutEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "You may put a Spacecraft card from your hand or graveyard onto the battlefield";
    }
    private UnificationPutEffect(UnificationPutEffect effect) { super(effect); }
    @Override
    public UnificationPutEffect copy() { return new UnificationPutEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        FilterCard filter = new FilterCard("Spacecraft card from your hand or graveyard");
        filter.add(SubType.SPACECRAFT.getPredicate());
        Cards options = new CardsImpl();
        for (Card c : player.getHand().getCards(filter, game)) options.add(c);
        for (Card c : player.getGraveyard().getCards(filter, game)) options.add(c);
        if (options.isEmpty()) return false;
        TargetCard target = new TargetCard(0, 1, Zone.ALL, filter);
        player.choose(Outcome.PutCardInPlay, options, target, source, game);
        Card card = game.getCard(target.getFirstTarget());
        return card != null && player.moveCards(card, Zone.BATTLEFIELD, source, game);
    }
}
