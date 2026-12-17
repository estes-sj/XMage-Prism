package mage.cards.e;

import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.filter.FilterCard;
import mage.filter.predicate.mageobject.NamePredicate;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.players.Player;
import mage.target.TargetCard;
import mage.target.common.TargetOpponent;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * @author Prism
 */
public final class ExtrapolateTheImpossible extends CardImpl {

    public ExtrapolateTheImpossible(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{1}{B}");

        // You may reveal exactly two cards you own with different names from outside the game. An opponent chooses one of them. You put that card into your hand.
        this.getSpellAbility().addEffect(new ExtrapolateTheImpossibleEffect());
    }

    private ExtrapolateTheImpossible(final ExtrapolateTheImpossible card) {
        super(card);
    }

    @Override
    public ExtrapolateTheImpossible copy() {
        return new ExtrapolateTheImpossible(this);
    }
}

class ExtrapolateTheImpossibleEffect extends OneShotEffect {

    ExtrapolateTheImpossibleEffect() {
        super(Outcome.DrawCard);
        staticText = "You may reveal exactly two cards you own with different names from outside the game. "
                + "An opponent chooses one of them. You put that card into your hand";
    }

    private ExtrapolateTheImpossibleEffect(final ExtrapolateTheImpossibleEffect effect) {
        super(effect);
    }

    @Override
    public ExtrapolateTheImpossibleEffect copy() {
        return new ExtrapolateTheImpossibleEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Cards sideboard = controller.getSideboard();
        // same sideboard collection as WishEffect: outside the game is the sideboard
        if (sideboard.getCards(game).stream().map(Card::getName).distinct().count() < 2) {
            game.informPlayer(controller, "You don't have two cards with different names outside the game.");
            return true;
        }
        if (!controller.chooseUse(Outcome.Benefit, "Reveal two cards with different names from outside the game?", source, game)) {
            return true;
        }
        TargetCard first = new TargetCard(Zone.ALL, new FilterCard("a card you own from outside the game"));
        first.withNotTarget(true);
        if (!controller.choose(Outcome.DrawCard, sideboard, first, source, game)) {
            return true;
        }
        Card one = sideboard.get(first.getFirstTarget(), game);
        if (one == null) {
            return true;
        }
        FilterCard filter = new FilterCard("a card with a different name");
        filter.add(Predicates.not(new NamePredicate(one.getName())));
        TargetCard second = new TargetCard(Zone.ALL, filter);
        second.withNotTarget(true);
        if (!controller.choose(Outcome.DrawCard, sideboard, second, source, game)) {
            return true;
        }
        Card two = sideboard.get(second.getFirstTarget(), game);
        if (two == null) {
            return true;
        }
        Cards revealed = new CardsImpl();
        revealed.add(one);
        revealed.add(two);
        controller.revealCards(source, revealed, game);

        // the opponent is chosen on resolution, not targeted
        List<UUID> opponents = new ArrayList<>(game.getOpponents(controller.getId(), true));
        Player opponent = null;
        if (opponents.size() == 1) {
            opponent = game.getPlayer(opponents.get(0));
        } else if (opponents.size() > 1) {
            TargetOpponent targetOpponent = new TargetOpponent(true);
            targetOpponent.withNotTarget(true);
            if (controller.choose(Outcome.Detriment, targetOpponent, source, game)) {
                opponent = game.getPlayer(targetOpponent.getFirstTarget());
            }
        }
        if (opponent == null) {
            return true;
        }
        TargetCard pick = new TargetCard(Zone.ALL, new FilterCard("a card to put into the hand"));
        pick.withNotTarget(true);
        opponent.choose(Outcome.Neutral, revealed, pick, source, game);
        Card chosen = revealed.get(pick.getFirstTarget(), game);
        if (chosen == null) {
            return true;
        }
        controller.moveCards(chosen, Zone.HAND, source, game);
        return true;
    }
}
