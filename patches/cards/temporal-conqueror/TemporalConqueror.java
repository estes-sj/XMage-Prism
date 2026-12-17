package mage.cards.t;

import java.util.UUID;
import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.token.TreasureToken;
import mage.players.Player;
import mage.target.common.TargetCardInYourGraveyard;

public final class TemporalConqueror extends CardImpl {
    public TemporalConqueror(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{G}");
        this.subtype.add(SubType.NAKUHL);
        this.subtype.add(SubType.WARRIOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);
        // When this creature enters, mill three cards. Then return a land card from your graveyard to your hand. If you can't, create a Treasure token.
        this.addAbility(new EntersBattlefieldTriggeredAbility(new TemporalConquerorEffect()));
    }

    private TemporalConqueror(TemporalConqueror card) { super(card); }
    @Override
    public TemporalConqueror copy() { return new TemporalConqueror(this); }
}

class TemporalConquerorEffect extends OneShotEffect {
    TemporalConquerorEffect() {
        super(Outcome.ReturnToHand);
        staticText = "mill three cards. Then return a land card from your graveyard to your hand. "
                + "If you can't, create a Treasure token. <i>(To mill three cards, put the top three cards of your library into your graveyard.)</i>";
    }
    private TemporalConquerorEffect(TemporalConquerorEffect effect) { super(effect); }
    @Override
    public TemporalConquerorEffect copy() { return new TemporalConquerorEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        player.millCards(3, source, game);
        if (player.getGraveyard().count(StaticFilters.FILTER_CARD_LAND, game) > 0) {
            TargetCardInYourGraveyard target = new TargetCardInYourGraveyard(StaticFilters.FILTER_CARD_LAND);
            target.withNotTarget(true);
            if (player.choose(Outcome.ReturnToHand, target, source, game)) {
                Card card = game.getCard(target.getFirstTarget());
                if (card != null && player.moveCards(card, Zone.HAND, source, game)) return true;
            }
        }
        new TreasureToken().putOntoBattlefield(1, game, source);
        return true;
    }
}
