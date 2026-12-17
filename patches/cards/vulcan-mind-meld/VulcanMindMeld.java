package mage.cards.v;

import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.asthought.MayLookAtTargetCardEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.game.Game;
import mage.players.Player;
import mage.target.common.TargetOpponent;
import mage.target.targetpointer.FixedTarget;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * @author Prism
 */
public final class VulcanMindMeld extends CardImpl {

    public VulcanMindMeld(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{U}");

        // Target opponent looks at the top card of your library, then exiles it face down.
        // You look at the top two cards of their library, then exile them face down.
        // For each card exiled this way, the player who exiled it may play it for as long as it remains exiled.
        // Mana of any type can be spent to cast spells this way.
        this.getSpellAbility().addEffect(new VulcanMindMeldEffect());
        this.getSpellAbility().addTarget(new TargetOpponent());
    }

    private VulcanMindMeld(final VulcanMindMeld card) {
        super(card);
    }

    @Override
    public VulcanMindMeld copy() {
        return new VulcanMindMeld(this);
    }
}

class VulcanMindMeldEffect extends OneShotEffect {

    VulcanMindMeldEffect() {
        super(Outcome.Benefit);
        staticText = "target opponent looks at the top card of your library, then exiles it face down. "
                + "You look at the top two cards of their library, then exile them face down. "
                + "For each card exiled this way, the player who exiled it may play it for as long as it remains exiled. "
                + "Mana of any type can be spent to cast spells this way";
    }

    private VulcanMindMeldEffect(final VulcanMindMeldEffect effect) {
        super(effect);
    }

    @Override
    public VulcanMindMeldEffect copy() {
        return new VulcanMindMeldEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (controller == null || opponent == null) {
            return false;
        }
        Cards mine = new CardsImpl(controller.getLibrary().getTopCards(game, 1));
        opponent.lookAtCards(source, "Your opponent's library top card", mine, game);
        exileFaceDown(opponent, mine, source, game);

        Cards theirs = new CardsImpl(opponent.getLibrary().getTopCards(game, 2));
        controller.lookAtCards(source, "Top two cards of opponent's library", theirs, game);
        exileFaceDown(controller, theirs, source, game);
        return true;
    }

    private static void exileFaceDown(Player player, Cards cards, Ability source, Game game) {
        UUID exileZoneId = CardUtil.getExileZoneId(game, source.getSourceId(), source.getStackMomentSourceZCC());
        MageObject sourceObject = source.getSourceObject(game);
        String exileName = sourceObject == null ? "" : sourceObject.getIdName();
        for (Card card : cards.getCards(game)) {
            card.setFaceDown(true, game);
            if (player.moveCardsToExile(card, source, game, false, exileZoneId, exileName)) {
                card.setFaceDown(true, game);
                CardUtil.makeCardPlayable(game, source, card, false, Duration.Custom, true, player.getId(), null);
                ContinuousEffect effect = new MayLookAtTargetCardEffect(player.getId());
                effect.setTargetPointer(new FixedTarget(card.getId(), game));
                game.addEffect(effect, source);
            }
        }
    }
}
