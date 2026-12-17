package mage.cards.p;

import mage.abilities.Ability;
import mage.abilities.common.AttacksCreatureYouControlTriggeredAbility;
import mage.abilities.condition.Condition;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.predicate.permanent.EnteredThisTurnPredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.util.CardUtil;
import mage.watchers.common.AttackedThisTurnWatcher;

import java.util.UUID;

/**
 * @author Prism
 */
public final class PickUpThePace extends CardImpl {

    private static final FilterControlledCreaturePermanent filter
            = new FilterControlledCreaturePermanent("creature you control that entered this turn");

    static {
        filter.add(EnteredThisTurnPredicate.instance);
    }

    public PickUpThePace(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{R}");

        // Whenever a creature you control that entered this turn attacks, exile the top card of your library.
        // You may play cards exiled with this enchantment as long as you attacked this turn.
        this.addAbility(new AttacksCreatureYouControlTriggeredAbility(new PickUpThePaceEffect(), false, filter));
    }

    private PickUpThePace(final PickUpThePace card) {
        super(card);
    }

    @Override
    public PickUpThePace copy() {
        return new PickUpThePace(this);
    }
}

enum PickUpThePaceCondition implements Condition {
    instance;

    @Override
    public boolean apply(Game game, Ability source) {
        AttackedThisTurnWatcher watcher = game.getState().getWatcher(AttackedThisTurnWatcher.class);
        // shortcut: a creature that changed controllers mid-turn counts for its last controller, when it matters switch the watcher to record the attacking player
        // the permission comes from the enchantment, so it ends when the enchantment leaves
        return watcher != null && source.getSourcePermanentIfItStillExists(game) != null
                && watcher.getAttackedThisTurnCreaturesPermanentLKI().stream()
                .map(Permanent::getControllerId)
                .anyMatch(source.getControllerId()::equals);
    }

    @Override
    public String toString() {
        return "you attacked this turn and this enchantment is still on the battlefield";
    }
}

class PickUpThePaceEffect extends OneShotEffect {

    PickUpThePaceEffect() {
        super(Outcome.Benefit);
        staticText = "exile the top card of your library. You may play cards exiled with this enchantment as long as you attacked this turn";
    }

    private PickUpThePaceEffect(final PickUpThePaceEffect effect) {
        super(effect);
    }

    @Override
    public PickUpThePaceEffect copy() {
        return new PickUpThePaceEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Card card = controller.getLibrary().getFromTop(game);
        if (card == null) {
            return false;
        }
        controller.moveCardsToExile(card, source, game, true,
                CardUtil.getExileZoneId(game, source), CardUtil.getSourceName(game, source));
        if (game.getState().getZone(card.getId()) == mage.constants.Zone.EXILED) {
            CardUtil.makeCardPlayable(game, source, card, false, Duration.Custom, false, null, PickUpThePaceCondition.instance);
        }
        return true;
    }
}
