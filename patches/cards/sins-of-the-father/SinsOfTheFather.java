package mage.cards.s;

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

public final class SinsOfTheFather extends CardImpl {
    private static final FilterPermanent filter = new FilterCreaturePermanent("nontoken creature");
    static { filter.add(TokenPredicate.FALSE); }

    public SinsOfTheFather(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{B}{R}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- Each opponent sacrifices a nontoken creature of their choice.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new SacrificeOpponentsEffect(filter));
        // II -- For each opponent, you create a 2/1 red Klingon Warrior creature token with haste.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new CreateTokenEffect(new KlingonWarriorToken(), OpponentsCount.instance)
                .setText("for each opponent, you create a 2/1 red Klingon Warrior creature token with haste"));
        // III -- Exile target player's graveyard. Each opponent loses life equal to the number of creature cards exiled this way.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III, new SinsOfTheFatherEffect(), new TargetPlayer());
        this.addAbility(saga);
    }

    private SinsOfTheFather(SinsOfTheFather card) { super(card); }
    @Override
    public SinsOfTheFather copy() { return new SinsOfTheFather(this); }
}

class SinsOfTheFatherEffect extends OneShotEffect {
    SinsOfTheFatherEffect() {
        super(Outcome.Exile);
        staticText = "exile target player's graveyard. Each opponent loses life equal to the number of creature cards exiled this way";
    }
    private SinsOfTheFatherEffect(SinsOfTheFatherEffect effect) { super(effect); }
    @Override
    public SinsOfTheFatherEffect copy() { return new SinsOfTheFatherEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player target = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (target == null) return false;
        Cards graveyard = new CardsImpl(target.getGraveyard());
        target.moveCards(graveyard, Zone.EXILED, source, game);
        int creatures = 0;
        for (Card card : graveyard.getCards(game)) {
            if (card.isCreature(game) && game.getState().getZone(card.getId()) == Zone.EXILED) creatures++;
        }
        if (creatures > 0) {
            for (UUID opponentId : game.getOpponents(source.getControllerId())) {
                Player opponent = game.getPlayer(opponentId);
                if (opponent != null) opponent.loseLife(creatures, game, source, false);
            }
        }
        return true;
    }
}
