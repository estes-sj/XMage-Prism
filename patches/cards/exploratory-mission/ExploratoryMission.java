package mage.cards.e;

import java.util.UUID;
import mage.Mana;
import mage.abilities.Ability;
import mage.abilities.common.LandfallAbility;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.util.CardUtil;

public final class ExploratoryMission extends CardImpl {
    public ExploratoryMission(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{2}{R}{R}");
        // Landfall -- Whenever a land you control enters, put a quest counter on this enchantment. Then exile cards from the top of your library
        // until you exile a nonland card. You may play that card this turn. If this enchantment has five or more quest counters on it, add {R}{R}.
        this.addAbility(new LandfallAbility(new ExploratoryMissionEffect()));
    }

    private ExploratoryMission(ExploratoryMission card) { super(card); }
    @Override
    public ExploratoryMission copy() { return new ExploratoryMission(this); }
}

class ExploratoryMissionEffect extends OneShotEffect {
    ExploratoryMissionEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "put a quest counter on this enchantment. Then exile cards from the top of your library until you exile a nonland card. "
                + "You may play that card this turn. If this enchantment has five or more quest counters on it, add {R}{R}";
    }
    private ExploratoryMissionEffect(ExploratoryMissionEffect effect) { super(effect); }
    @Override
    public ExploratoryMissionEffect copy() { return new ExploratoryMissionEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (self != null) self.addCounters(CounterType.QUEST.createInstance(), source.getControllerId(), source, game);
        for (Card card : player.getLibrary().getCards(game)) {
            player.moveCards(card, Zone.EXILED, source, game);
            if (!card.isLand(game)) {
                CardUtil.makeCardPlayable(game, source, card, false, Duration.EndOfTurn, false);
                break;
            }
        }
        if (self != null && self.getCounters(game).getCount(CounterType.QUEST) >= 5) {
            player.getManaPool().addMana(Mana.RedMana(2), game, source);
        }
        return true;
    }
}
