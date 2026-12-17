package mage.cards.t;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.*;
import mage.filter.FilterCard;
import mage.filter.common.FilterControlledPermanent;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.TargetPermanent;
import mage.target.common.TargetControlledPermanent;

public final class ThePromiseOfKahless extends CardImpl {
    public ThePromiseOfKahless(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{4}{B}");
        // You may sacrifice a Klingon or Warrior. If you do, return all other Klingon and Warrior creature cards from your graveyard to the battlefield.
        this.getSpellAbility().addEffect(new KahlessEffect());
    }

    private ThePromiseOfKahless(ThePromiseOfKahless card) { super(card); }
    @Override
    public ThePromiseOfKahless copy() { return new ThePromiseOfKahless(this); }
}

class KahlessEffect extends OneShotEffect {
    private static final FilterControlledPermanent permanentFilter = new FilterControlledPermanent("Klingon or Warrior");
    private static final FilterCard cardFilter = new FilterCard("Klingon and Warrior creature cards");

    static {
        permanentFilter.add(Predicates.or(SubType.KLINGON.getPredicate(), SubType.WARRIOR.getPredicate()));
        cardFilter.add(CardType.CREATURE.getPredicate());
        cardFilter.add(Predicates.or(SubType.KLINGON.getPredicate(), SubType.WARRIOR.getPredicate()));
    }

    KahlessEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "you may sacrifice a Klingon or Warrior. If you do, return all other Klingon and Warrior creature cards from your graveyard to the battlefield";
    }
    private KahlessEffect(KahlessEffect effect) { super(effect); }
    @Override
    public KahlessEffect copy() { return new KahlessEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || !game.getBattlefield().contains(permanentFilter, source, game, 1)
                || !player.chooseUse(Outcome.PutCreatureInPlay, "Sacrifice a Klingon or Warrior?", source, game)) return false;
        TargetPermanent target = new TargetControlledPermanent(permanentFilter);
        target.withNotTarget(true);
        if (!player.choose(Outcome.Sacrifice, target, source, game)) return false;
        Permanent sacrificed = game.getPermanent(target.getFirstTarget());
        if (sacrificed == null || !sacrificed.sacrifice(source, game)) return false;
        Cards cards = new CardsImpl();
        for (Card card : player.getGraveyard().getCards(cardFilter, game)) {
            if (!card.getId().equals(sacrificed.getId())) cards.add(card);
        }
        return player.moveCards(cards, Zone.BATTLEFIELD, source, game);
    }
}
