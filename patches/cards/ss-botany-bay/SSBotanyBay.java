package mage.cards.s;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.common.DealsCombatDamageToAPlayerTriggeredAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.StationAbility;
import mage.abilities.keyword.StationLevelAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.ExileZone;
import mage.game.Game;
import mage.players.Player;
import mage.target.common.TargetCardInYourGraveyard;
import mage.util.CardUtil;

public final class SSBotanyBay extends CardImpl {
    public SSBotanyBay(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{3}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPACECRAFT);
        // {T}: Each opponent exiles a card from their graveyard. You may exile a card from your graveyard.
        addAbility(new SimpleActivatedAbility(new BotanyBayExileEffect(), new TapSourceCost()));
        addAbility(new StationAbility());
        // 8+ | Flying; whenever it deals combat damage to a player, return each creature card you own exiled with it.
        addAbility(new StationLevelAbility(8).withLevelAbility(FlyingAbility.getInstance())
                .withLevelAbility(new DealsCombatDamageToAPlayerTriggeredAbility(new BotanyBayReturnEffect(), false))
                .withPT(3, 5));
    }

    private SSBotanyBay(SSBotanyBay card) { super(card); }
    @Override
    public SSBotanyBay copy() { return new SSBotanyBay(this); }
}

class BotanyBayExileEffect extends OneShotEffect {
    BotanyBayExileEffect() {
        super(Outcome.Exile);
        staticText = "each opponent exiles a card from their graveyard. You may exile a card from your graveyard";
    }
    private BotanyBayExileEffect(BotanyBayExileEffect effect) { super(effect); }
    @Override
    public BotanyBayExileEffect copy() { return new BotanyBayExileEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        for (UUID id : game.getOpponents(source.getControllerId())) {
            exile(game.getPlayer(id), 1, game, source);
        }
        exile(game.getPlayer(source.getControllerId()), 0, game, source);
        return true;
    }

    private void exile(Player player, int min, Game game, Ability source) {
        if (player == null || player.getGraveyard().isEmpty()) return;
        TargetCardInYourGraveyard target = new TargetCardInYourGraveyard(min, 1, StaticFilters.FILTER_CARD, true);
        player.choose(Outcome.Exile, target, source, game);
        Card card = game.getCard(target.getFirstTarget());
        if (card != null) {
            player.moveCardsToExile(card, source, game, true,
                    CardUtil.getExileZoneId(game, source), CardUtil.getSourceName(game, source));
        }
    }
}

class BotanyBayReturnEffect extends OneShotEffect {
    BotanyBayReturnEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "return each creature card you own exiled with {this} to the battlefield";
    }
    private BotanyBayReturnEffect(BotanyBayReturnEffect effect) { super(effect); }
    @Override
    public BotanyBayReturnEffect copy() { return new BotanyBayReturnEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        ExileZone zone = game.getExile().getExileZone(CardUtil.getExileZoneId(game, source));
        if (player == null || zone == null) return false;
        Cards cards = new CardsImpl();
        for (Card card : zone.getCards(StaticFilters.FILTER_CARD_CREATURE, game)) {
            if (card.isOwnedBy(player.getId())) cards.add(card);
        }
        return player.moveCards(cards, Zone.BATTLEFIELD, source, game);
    }
}
