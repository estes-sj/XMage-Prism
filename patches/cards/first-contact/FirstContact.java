package mage.cards.f;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.players.Player;
import mage.target.TargetCard;
import mage.watchers.Watcher;

public final class FirstContact extends CardImpl {
    public FirstContact(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{G}");
        // Mill four cards. You may put a permanent card from among them into your hand. If this spell is the first spell you've cast this game, you gain 2 life.
        this.getSpellAbility().addEffect(new FirstContactEffect());
        this.getSpellAbility().addWatcher(new FirstContactWatcher());
    }

    private FirstContact(FirstContact card) { super(card); }
    @Override
    public FirstContact copy() { return new FirstContact(this); }
}

class FirstContactEffect extends OneShotEffect {
    FirstContactEffect() {
        super(Outcome.DrawCard);
        staticText = "mill four cards. You may put a permanent card from among them into your hand. "
                + "If this spell is the first spell you've cast this game, you gain 2 life. "
                + "<i>(To mill four cards, put the top four cards of your library into your graveyard.)</i>";
    }
    private FirstContactEffect(FirstContactEffect effect) { super(effect); }
    @Override
    public FirstContactEffect copy() { return new FirstContactEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        Cards milled = player.millCards(4, source, game);
        TargetCard target = new TargetCard(0, 1, Zone.GRAVEYARD, StaticFilters.FILTER_CARD_PERMANENT);
        if (!milled.isEmpty() && player.choose(Outcome.ReturnToHand, milled, target, source, game)) {
            Card card = game.getCard(target.getFirstTarget());
            if (card != null) player.moveCards(card, Zone.HAND, source, game);
        }
        FirstContactWatcher watcher = game.getState().getWatcher(FirstContactWatcher.class);
        if (watcher != null && watcher.spellsCast(player.getId()) == 1) {
            player.gainLife(2, game, source);
        }
        return true;
    }
}

class FirstContactWatcher extends Watcher {
    private final Map<UUID, Integer> casts = new HashMap<>();
    FirstContactWatcher() { super(WatcherScope.GAME); }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() == GameEvent.EventType.SPELL_CAST) casts.merge(event.getPlayerId(), 1, Integer::sum);
    }

    int spellsCast(UUID playerId) { return casts.getOrDefault(playerId, 0); }
}
