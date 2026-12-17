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

import mage.MageObjectReference;
import mage.abilities.PlayLandAbility;
import mage.game.stack.Spell;
import mage.watchers.Watcher;

/**
 * Prism card (Star Trek). "Outside the game" is the player's sideboard, as for the Wish cards.
 */
public final class TheHolodeck extends CardImpl {

    public TheHolodeck(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{7}");
        this.supertype.add(SuperType.LEGENDARY);

        // Once during each of your turns, you may play a permanent card you own from outside the game or from your graveyard.
        this.addAbility(new SimpleStaticAbility(new TheHolodeckEffect()), new TheHolodeckWatcher());
    }

    private TheHolodeck(final TheHolodeck card) {
        super(card);
    }

    @Override
    public TheHolodeck copy() {
        return new TheHolodeck(this);
    }
}

class TheHolodeckEffect extends AsThoughEffectImpl {

    TheHolodeckEffect() {
        super(AsThoughEffectType.PLAY_FROM_NOT_OWN_HAND_ZONE, Duration.WhileOnBattlefield, Outcome.PutCardInPlay);
        staticText = "once during each of your turns, you may play a permanent card you own from outside the game or from your graveyard";
    }

    private TheHolodeckEffect(final TheHolodeckEffect effect) {
        super(effect);
    }

    @Override
    public TheHolodeckEffect copy() {
        return new TheHolodeckEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return true;
    }

    @Override
    public boolean applies(UUID objectId, Ability source, UUID affectedControllerId, Game game) {
        Player player = game.getPlayer(affectedControllerId);
        Permanent holodeck = source.getSourcePermanentIfItStillExists(game);
        Card card = game.getCard(objectId);
        if (player == null || holodeck == null || card == null
                || !source.isControlledBy(affectedControllerId)
                || !game.isActivePlayer(affectedControllerId)
                || !card.getOwnerId().equals(affectedControllerId)
                || !card.isPermanent(game)
                || TheHolodeckWatcher.used(new MageObjectReference(holodeck, game), game)) {
            return false;
        }
        Zone zone = game.getState().getZone(card.getMainCard().getId());
        return zone == Zone.GRAVEYARD
                || (zone == Zone.OUTSIDE && player.getSideboard().contains(card.getMainCard().getId()));
    }
}

class TheHolodeckWatcher extends Watcher {

    private final Set<MageObjectReference> used = new HashSet<>();

    TheHolodeckWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if ((event.getType() == GameEvent.EventType.SPELL_CAST || event.getType() == GameEvent.EventType.LAND_PLAYED)
                && event.getApprovingObject() != null
                && event.getApprovingObject().getApprovingAbility().getEffects().stream()
                .anyMatch(TheHolodeckEffect.class::isInstance)) {
            used.add(event.getApprovingObject().getApprovingMageObjectReference());
        }
    }

    @Override
    public void reset() {
        super.reset();
        used.clear();
    }

    static boolean used(MageObjectReference holodeck, Game game) {
        TheHolodeckWatcher watcher = game.getState().getWatcher(TheHolodeckWatcher.class);
        return watcher != null && watcher.used.contains(holodeck);
    }
}
