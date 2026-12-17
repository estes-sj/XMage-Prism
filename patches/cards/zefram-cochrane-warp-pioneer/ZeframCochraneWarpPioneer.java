package mage.cards.z;

import mage.MageIdentifier;
import mage.MageInt;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.SpellAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.AsThoughEffectImpl;
import mage.abilities.effects.common.EntersWithCountersControlledEffect;
import mage.abilities.effects.common.continuous.LookAtTopCardOfLibraryAnyTimeEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.StaticFilters;
import mage.filter.common.FilterControlledPermanent;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.watchers.Watcher;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * @author Prism
 */
public final class ZeframCochraneWarpPioneer extends CardImpl {

    private static final FilterControlledPermanent filter = new FilterControlledPermanent(SubType.SPACECRAFT, "Spacecraft");

    public ZeframCochraneWarpPioneer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // You may look at the top card of your library any time.
        this.addAbility(new SimpleStaticAbility(new LookAtTopCardOfLibraryAnyTimeEffect()));

        // Once during each of your turns, you may cast an artifact spell from the top of your library.
        this.addAbility(new SimpleStaticAbility(new ZeframCochraneWarpPioneerEffect()), new ZeframCochraneWarpPioneerWatcher());

        // Spacecraft you control enter with two additional charge counters on them.
        this.addAbility(new SimpleStaticAbility(new EntersWithCountersControlledEffect(
                filter, CounterType.CHARGE.createInstance(2), false
        )));
    }

    private ZeframCochraneWarpPioneer(final ZeframCochraneWarpPioneer card) {
        super(card);
    }

    @Override
    public ZeframCochraneWarpPioneer copy() {
        return new ZeframCochraneWarpPioneer(this);
    }
}

class ZeframCochraneWarpPioneerEffect extends AsThoughEffectImpl {

    ZeframCochraneWarpPioneerEffect() {
        super(AsThoughEffectType.CAST_FROM_NOT_OWN_HAND_ZONE, Duration.WhileOnBattlefield, Outcome.Benefit);
        staticText = "Once during each of your turns, you may cast an artifact spell from the top of your library";
    }

    private ZeframCochraneWarpPioneerEffect(final ZeframCochraneWarpPioneerEffect effect) {
        super(effect);
    }

    @Override
    public ZeframCochraneWarpPioneerEffect copy() {
        return new ZeframCochraneWarpPioneerEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return true;
    }

    @Override
    public boolean applies(UUID objectId, Ability source, UUID affectedControllerId, Game game) {
        throw new IllegalArgumentException("Wrong code usage: can't call applies method on empty affectedAbility");
    }

    @Override
    public boolean applies(UUID objectId, Ability affectedAbility, Ability source, Game game, UUID playerId) {
        Player controller = game.getPlayer(source.getControllerId());
        Permanent sourcePermanent = source.getSourcePermanentIfItStillExists(game);
        ZeframCochraneWarpPioneerWatcher watcher = game.getState().getWatcher(ZeframCochraneWarpPioneerWatcher.class);
        Card cardToCast = game.getCard(objectId);
        if (controller == null || sourcePermanent == null || watcher == null || cardToCast == null
                || !game.isActivePlayer(playerId)
                || !source.isControlledBy(playerId)
                || !(affectedAbility instanceof SpellAbility)
                || watcher.abilityUsed(new MageObjectReference(sourcePermanent, game))) {
            return false;
        }
        SpellAbility spellAbility = (SpellAbility) affectedAbility;
        if (spellAbility.getManaCosts().isEmpty()) {
            return false;
        }
        // main card of the spell must be on top of your library
        Card topCard = controller.getLibrary().getFromTop(game);
        if (topCard == null || !topCard.getId().equals(cardToCast.getMainCard().getId())) {
            return false;
        }
        Set<MageIdentifier> allowedToBeCastNow = spellAbility.spellCanBeActivatedNow(playerId, game);
        return allowedToBeCastNow.contains(MageIdentifier.Default)
                && StaticFilters.FILTER_CARD_ARTIFACT.match(spellAbility.getCharacteristics(game), playerId, source, game);
    }
}

class ZeframCochraneWarpPioneerWatcher extends Watcher {

    // each approving permanent that already approved a cast this turn
    private final Set<MageObjectReference> usedFrom = new HashSet<>();

    ZeframCochraneWarpPioneerWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() == GameEvent.EventType.SPELL_CAST
                && event.getApprovingObject() != null
                && event.getApprovingObject().getApprovingAbility().getEffects().stream()
                .anyMatch(e -> e instanceof ZeframCochraneWarpPioneerEffect)) {
            usedFrom.add(event.getApprovingObject().getApprovingMageObjectReference());
        }
    }

    @Override
    public void reset() {
        super.reset();
        usedFrom.clear();
    }

    boolean abilityUsed(MageObjectReference mor) {
        return usedFrom.contains(mor);
    }
}
