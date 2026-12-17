package mage.cards.t;

import java.util.*;
import mage.MageInt;
import mage.MageObject;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.condition.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.hint.*;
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
import mage.game.permanent.Permanent;
import mage.game.permanent.token.OfficerToken;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.util.CardUtil;
import mage.watchers.common.FacedDilemmaWatcher;

/**
 * Prism card (Star Trek).
 */
public final class TellMeWhatYouSee extends CardImpl {

    public TellMeWhatYouSee(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{B}");

        // When this enchantment enters, target opponent may have you draw a card. If they don't, they lose 4 life and you surveil 1.
        Ability ability = new EntersBattlefieldTriggeredAbility(new TellMeWhatYouSeeEffect());
        ability.addTarget(new TargetOpponent());
        this.addAbility(ability);

        // Whenever you face a dilemma, you may return this enchantment to its owner's hand.
        this.addAbility(new FacedDilemmaTriggeredAbility(
                new ReturnToHandSourceEffect(true).setText("return this enchantment to its owner's hand"), true));
    }

    private TellMeWhatYouSee(final TellMeWhatYouSee card) {
        super(card);
    }

    @Override
    public TellMeWhatYouSee copy() {
        return new TellMeWhatYouSee(this);
    }
}

class TellMeWhatYouSeeEffect extends OneShotEffect {

    TellMeWhatYouSeeEffect() {
        super(Outcome.Benefit);
        staticText = "target opponent may have you draw a card. If they don't, they lose 4 life and you surveil 1";
    }

    private TellMeWhatYouSeeEffect(final TellMeWhatYouSeeEffect effect) {
        super(effect);
    }

    @Override
    public TellMeWhatYouSeeEffect copy() {
        return new TellMeWhatYouSeeEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (controller == null || opponent == null) {
            return false;
        }
        if (opponent.chooseUse(Outcome.Detriment, "Have " + controller.getLogName() + " draw a card?",
                "If you don't, you lose 4 life and they surveil 1.", "Draw", "Lose 4 life", source, game)) {
            controller.drawCards(1, source, game);
        } else {
            opponent.loseLife(4, game, source, false);
            controller.surveil(1, source, game);
        }
        return true;
    }
}
