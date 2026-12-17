package mage.cards.s;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.token.FoodAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.watchers.common.CardsPutIntoGraveyardWatcher;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Modeled on Cry of the Carnarium (cards put into a graveyard from the battlefield this turn)
 * and Ygra, Eater of All (Food type change).
 *
 * @author Prism
 */
public final class SupperForSpiders extends CardImpl {

    public SupperForSpiders(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{B}");

        // Put onto the battlefield under your control all creature cards in your opponents' graveyards that were put there from the battlefield this turn. They are Food artifacts with "{2}, {T}, Sacrifice this artifact: You gain 3 life." (They lose all other types and subtypes.)
        this.getSpellAbility().addEffect(new SupperForSpidersEffect());
        this.getSpellAbility().addWatcher(new CardsPutIntoGraveyardWatcher());
    }

    private SupperForSpiders(final SupperForSpiders card) {
        super(card);
    }

    @Override
    public SupperForSpiders copy() {
        return new SupperForSpiders(this);
    }
}

class SupperForSpidersEffect extends OneShotEffect {

    SupperForSpidersEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "put onto the battlefield under your control all creature cards in your opponents' graveyards "
                + "that were put there from the battlefield this turn. They are Food artifacts with "
                + "\"{2}, {T}, Sacrifice this artifact: You gain 3 life.\" (They lose all other types and subtypes.)";
    }

    private SupperForSpidersEffect(final SupperForSpidersEffect effect) {
        super(effect);
    }

    @Override
    public SupperForSpidersEffect copy() {
        return new SupperForSpidersEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        CardsPutIntoGraveyardWatcher watcher = game.getState().getWatcher(CardsPutIntoGraveyardWatcher.class);
        if (controller == null || watcher == null) {
            return false;
        }
        List<Card> cards = new ArrayList<>();
        for (Card card : watcher.getCardsPutIntoGraveyardFromBattlefield(game)) {
            if (card.isCreature(game)
                    && game.getState().getZone(card.getId()) == Zone.GRAVEYARD
                    && game.getOpponents(controller.getId()).contains(card.getOwnerId())) {
                cards.add(card);
            }
        }
        if (cards.isEmpty()) {
            return true;
        }
        // add the effect first, keyed to the next zone change, so the cards already enter as Food (ruling)
        SupperForSpidersFoodEffect effect = new SupperForSpidersFoodEffect();
        for (Card card : cards) {
            effect.addPermanent(new MageObjectReference(card, game, 1));
        }
        game.addEffect(effect, source);
        controller.moveCards(new java.util.LinkedHashSet<>(cards), Zone.BATTLEFIELD, source, game);
        return true;
    }
}

class SupperForSpidersFoodEffect extends ContinuousEffectImpl {

    private boolean applied; // the effect exists before the cards enter, so only discard once they have left

    SupperForSpidersFoodEffect() {
        super(Duration.EndOfGame, Outcome.Neutral);
        setAffectedObjectsSet(true);
    }

    private SupperForSpidersFoodEffect(final SupperForSpidersFoodEffect effect) {
        super(effect);
        this.applied = effect.applied;
    }

    @Override
    public SupperForSpidersFoodEffect copy() {
        return new SupperForSpidersFoodEffect(this);
    }

    void addPermanent(MageObjectReference mor) {
        affectedObjectList.add(mor);
    }

    @Override
    public boolean apply(Layer layer, SubLayer sublayer, Ability source, Game game) {
        boolean found = false;
        for (MageObjectReference mor : affectedObjectList) {
            Permanent permanent = mor.getPermanent(game);
            if (permanent == null) {
                continue;
            }
            found = true;
            switch (layer) {
                case TypeChangingEffects_4:
                    permanent.removeAllCardTypes(game);
                    permanent.addCardType(game, CardType.ARTIFACT);
                    permanent.removeAllSubTypes(game);
                    permanent.addSubType(game, SubType.FOOD);
                    break;
                case AbilityAddingRemovingEffects_6:
                    permanent.addAbility(new FoodAbility(), source.getSourceId(), game);
                    break;
            }
        }
        if (found) {
            applied = true;
        } else if (applied) {
            discard();
        }
        return found;
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return false;
    }

    @Override
    public boolean hasLayer(Layer layer) {
        return layer == Layer.TypeChangingEffects_4 || layer == Layer.AbilityAddingRemovingEffects_6;
    }
}
