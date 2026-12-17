package mage.cards.b;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.dynamicvalue.common.StrangeNewWorldsValue;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.*;
import mage.game.Game;
import mage.players.Player;

public final class BranchingTimeline extends CardImpl {
    public BranchingTimeline(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{6}{G}{G}");
        // Strange new worlds -- Reveal the top X cards of your library, where X is the number of differently named lands you control.
        // Put all permanent cards revealed this way onto the battlefield tapped and the rest on the bottom of your library in a random order.
        this.getSpellAbility().addEffect(new BranchingTimelineEffect());
        this.getSpellAbility().setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance);
    }

    private BranchingTimeline(BranchingTimeline card) { super(card); }
    @Override
    public BranchingTimeline copy() { return new BranchingTimeline(this); }
}

class BranchingTimelineEffect extends OneShotEffect {
    BranchingTimelineEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "reveal the top X cards of your library, where X is the number of differently named lands you control. "
                + "Put all permanent cards revealed this way onto the battlefield tapped and the rest on the bottom of your library in a random order";
    }
    private BranchingTimelineEffect(BranchingTimelineEffect effect) { super(effect); }
    @Override
    public BranchingTimelineEffect copy() { return new BranchingTimelineEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        int x = StrangeNewWorldsValue.instance.calculate(game, source, this);
        Cards cards = new CardsImpl(player.getLibrary().getTopCards(game, x));
        player.revealCards(source, cards, game);
        Cards rest = new CardsImpl(cards);
        for (Card card : cards.getCards(game)) {
            if (card.isPermanent(game)) {
                player.moveCards(card, Zone.BATTLEFIELD, source, game, true, false, true, null);
                rest.remove(card);
            }
        }
        player.putCardsOnBottomOfLibrary(rest, game, source, false);
        return true;
    }
}
