package mage.cards.q;

import mage.MageInt;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.ActivateIfConditionActivatedAbility;
import mage.abilities.common.EntersBattlefieldTriggeredAbility;
import mage.abilities.condition.common.MyTurnCondition;
import mage.abilities.costs.common.ExileFromHandCost;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.OneShotEffect;

import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.players.Player;
import mage.target.common.TargetCardInHand;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * @author Prism
 */
public final class QStackingTheDeck extends CardImpl {

    public QStackingTheDeck(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.Q);
        this.power = new MageInt(4);
        this.toughness = new MageInt(4);

        // When Q enters, shuffle your library, then exile cards from the top of your library until you exile a nonland card.
        // That nonland card gains "Exile a card from your hand: Create a copy of this card. You may cast the copy.
        // Activate only during your turn and only if this card is exiled."
        this.addAbility(new EntersBattlefieldTriggeredAbility(new QStackingTheDeckEffect()));
    }

    private QStackingTheDeck(final QStackingTheDeck card) {
        super(card);
    }

    @Override
    public QStackingTheDeck copy() {
        return new QStackingTheDeck(this);
    }
}

class QStackingTheDeckEffect extends OneShotEffect {

    QStackingTheDeckEffect() {
        super(Outcome.Benefit);
        staticText = "shuffle your library, then exile cards from the top of your library until you exile a nonland card. "
                + "That nonland card gains \"Exile a card from your hand: Create a copy of this card. You may cast the copy. "
                + "Activate only during your turn and only if this card is exiled.\"";
    }

    private QStackingTheDeckEffect(final QStackingTheDeckEffect effect) {
        super(effect);
    }

    @Override
    public QStackingTheDeckEffect copy() {
        return new QStackingTheDeckEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        controller.shuffleLibrary(source, game);
        while (controller.getLibrary().hasCards()) {
            Card card = controller.getLibrary().getFromTop(game);
            controller.moveCards(card, Zone.EXILED, source, game);
            if (!card.isLand(game)) {
                // the zone change counter moved on with the exile, so the reference points at the exiled card
                game.addEffect(new QStackingTheDeckGainAbilityEffect(new MageObjectReference(card, game)), source);
                break;
            }
        }
        return true;
    }
}

class QStackingTheDeckGainAbilityEffect extends ContinuousEffectImpl {

    private final MageObjectReference mor;

    QStackingTheDeckGainAbilityEffect(MageObjectReference mor) {
        super(Duration.Custom, Layer.AbilityAddingRemovingEffects_6, SubLayer.NA, Outcome.AddAbility);
        this.mor = mor;
    }

    private QStackingTheDeckGainAbilityEffect(final QStackingTheDeckGainAbilityEffect effect) {
        super(effect);
        this.mor = effect.mor;
    }

    @Override
    public QStackingTheDeckGainAbilityEffect copy() {
        return new QStackingTheDeckGainAbilityEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Card card = mor.getCard(game);
        if (card == null) {
            discard(); // the card left exile
            return true;
        }
        ActivateIfConditionActivatedAbility ability = new ActivateIfConditionActivatedAbility(
                Zone.EXILED, new QStackingTheDeckCopyEffect(),
                new ExileFromHandCost(new TargetCardInHand()), MyTurnCondition.instance
        ).withConditionText("activate only during your turn and only if this card is exiled");
        ability.setSourceId(card.getId());
        ability.setControllerId(source.getControllerId());
        game.getState().addOtherAbility(card, ability);
        return true;
    }
}

class QStackingTheDeckCopyEffect extends OneShotEffect {

    QStackingTheDeckCopyEffect() {
        super(Outcome.PlayForFree);
        staticText = "create a copy of this card. You may cast the copy";
    }

    private QStackingTheDeckCopyEffect(final QStackingTheDeckCopyEffect effect) {
        super(effect);
    }

    @Override
    public QStackingTheDeckCopyEffect copy() {
        return new QStackingTheDeckCopyEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Card card = source.getSourceCardIfItStillExists(game);
        if (controller == null || card == null) {
            return false;
        }
        Card copiedCard = game.copyCard(card, source, controller.getId());
        if (copiedCard != null && controller.chooseUse(outcome, "Cast the copy of " + card.getName() + "?", source, game)) {
            CardUtil.castSingle(controller, source, game, copiedCard);
        }
        return true;
    }
}
