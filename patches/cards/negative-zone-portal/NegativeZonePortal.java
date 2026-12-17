package mage.cards.n;

import mage.abilities.Ability;
import mage.abilities.condition.Condition;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.GenericManaCost;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.SacrificeSourceEffect;
import mage.abilities.triggers.BeginningOfUpkeepTriggeredAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.filter.StaticFilters;
import mage.game.ExileZone;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetCardInOpponentsGraveyard;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * @author Prism
 */
public final class NegativeZonePortal extends CardImpl {

    public NegativeZonePortal(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{2}");

        // {2}, {T}: Exile target card from an opponent's graveyard. If it's a creature card, draw a card.
        Ability ability = new SimpleActivatedAbility(new NegativeZonePortalExileEffect(), new GenericManaCost(2));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetCardInOpponentsGraveyard(StaticFilters.FILTER_CARD));
        this.addAbility(ability);

        // At the beginning of your upkeep, if there are four or more creature cards exiled with this artifact,
        // flip a coin. If you lose the flip, sacrifice this artifact and return a card exiled with it at random to its owner's hand.
        this.addAbility(new BeginningOfUpkeepTriggeredAbility(new NegativeZonePortalFlipEffect())
                .withInterveningIf(NegativeZonePortalCondition.instance));
    }

    private NegativeZonePortal(final NegativeZonePortal card) {
        super(card);
    }

    @Override
    public NegativeZonePortal copy() {
        return new NegativeZonePortal(this);
    }

    // The exile zone is keyed to the permanent's current zone change counter, so it ends when the artifact leaves.
    static UUID zoneId(Game game, UUID permanentId) {
        return CardUtil.getExileZoneId(game, permanentId, game.getState().getZoneChangeCounter(permanentId));
    }
}

enum NegativeZonePortalCondition implements Condition {
    instance;

    @Override
    public boolean apply(Game game, Ability source) {
        ExileZone zone = game.getExile().getExileZone(NegativeZonePortal.zoneId(game, source.getSourceId()));
        return zone != null && zone.getCards(game).stream().filter(c -> c.isCreature(game)).count() >= 4;
    }

    @Override
    public String toString() {
        return "there are four or more creature cards exiled with {this}";
    }
}

class NegativeZonePortalExileEffect extends OneShotEffect {

    NegativeZonePortalExileEffect() {
        super(Outcome.Exile);
        staticText = "exile target card from an opponent's graveyard. If it's a creature card, draw a card";
    }

    private NegativeZonePortalExileEffect(final NegativeZonePortalExileEffect effect) {
        super(effect);
    }

    @Override
    public NegativeZonePortalExileEffect copy() {
        return new NegativeZonePortalExileEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Permanent portal = source.getSourcePermanentIfItStillExists(game);
        Card card = game.getCard(source.getFirstTarget());
        if (controller == null || card == null) {
            return false;
        }
        boolean creature = card.isCreature(game);
        if (portal == null) {
            // the card is still exiled, just not "with" anything
            controller.moveCards(card, Zone.EXILED, source, game);
            return true;
        }
        controller.moveCardsToExile(card, source, game, true,
                NegativeZonePortal.zoneId(game, portal.getId()), portal.getIdName());
        if (creature && game.getState().getZone(card.getId()) == Zone.EXILED) {
            controller.drawCards(1, source, game);
        }
        return true;
    }
}

class NegativeZonePortalFlipEffect extends OneShotEffect {

    NegativeZonePortalFlipEffect() {
        super(Outcome.Neutral);
        staticText = "flip a coin. If you lose the flip, sacrifice {this} and return a card exiled with it at random to its owner's hand";
    }

    private NegativeZonePortalFlipEffect(final NegativeZonePortalFlipEffect effect) {
        super(effect);
    }

    @Override
    public NegativeZonePortalFlipEffect copy() {
        return new NegativeZonePortalFlipEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null || controller.flipCoin(source, game, true)) {
            return controller != null;
        }
        // read the zone before the sacrifice changes the artifact's zone change counter
        ExileZone zone = game.getExile().getExileZone(NegativeZonePortal.zoneId(game, source.getSourceId()));
        Card card = zone == null ? null : zone.getRandom(game);
        new SacrificeSourceEffect().apply(game, source);
        if (card != null) {
            controller.moveCards(card, Zone.HAND, source, game);
        }
        return true;
    }
}
