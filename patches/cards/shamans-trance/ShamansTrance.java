package mage.cards.s;

import mage.abilities.Ability;
import mage.abilities.effects.ContinuousRuleModifyingEffectImpl;
import mage.abilities.effects.OneShotEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.util.OtherGraveyards;

import java.util.UUID;

/**
 * @author Prism
 */
public final class ShamansTrance extends CardImpl {

    public ShamansTrance(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{2}{R}");

        // Other players can't play lands or cast spells from their graveyards this turn.
        this.getSpellAbility().addEffect(new ShamansTranceRestrictionEffect());

        // You may play lands and cast spells from other players' graveyards this turn as though those cards were in your graveyard.
        this.getSpellAbility().addEffect(new ShamansTranceEffect());
    }

    private ShamansTrance(final ShamansTrance card) {
        super(card);
    }

    @Override
    public ShamansTrance copy() {
        return new ShamansTrance(this);
    }
}

class ShamansTranceRestrictionEffect extends ContinuousRuleModifyingEffectImpl {

    ShamansTranceRestrictionEffect() {
        super(Duration.EndOfTurn, Outcome.Detriment);
        staticText = "Other players can't play lands or cast spells from their graveyards this turn";
    }

    private ShamansTranceRestrictionEffect(final ShamansTranceRestrictionEffect effect) {
        super(effect);
    }

    @Override
    public ShamansTranceRestrictionEffect copy() {
        return new ShamansTranceRestrictionEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.PLAY_LAND || event.getType() == GameEvent.EventType.CAST_SPELL;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (source.isControlledBy(event.getPlayerId())) {
            return false;
        }
        Card card = game.getCard(event.getSourceId());
        Zone zone = event.getZone() != null ? event.getZone() : game.getState().getZone(event.getSourceId());
        return card != null && zone == Zone.GRAVEYARD && card.isOwnedBy(event.getPlayerId());
    }
}

class ShamansTranceEffect extends OneShotEffect {

    ShamansTranceEffect() {
        super(Outcome.Benefit);
        staticText = "You may play lands and cast spells from other players' graveyards this turn as though those cards were in your graveyard";
    }

    private ShamansTranceEffect(final ShamansTranceEffect effect) {
        super(effect);
    }

    @Override
    public ShamansTranceEffect copy() {
        return new ShamansTranceEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        OtherGraveyards.allowThisTurn(source.getControllerId(), game);
        return true;
    }
}
