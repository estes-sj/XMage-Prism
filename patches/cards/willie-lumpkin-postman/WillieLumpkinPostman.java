package mage.cards.w;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.DealsCombatDamageToAPlayerTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.RestrictionEffect;
import mage.abilities.keyword.CantBeBlockedSourceAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;

import java.util.UUID;

/**
 * @author Prism
 */
public final class WillieLumpkinPostman extends CardImpl {

    public WillieLumpkinPostman(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{W}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.CITIZEN);
        this.power = new MageInt(1);
        this.toughness = new MageInt(3);

        // Willie Lumpkin can't be blocked.
        this.addAbility(new CantBeBlockedSourceAbility());

        // Whenever Willie Lumpkin deals combat damage to an opponent, you draw a card and that player may draw a card.
        // If they do, that player can't attack you or permanents you control during their next turn.
        this.addAbility(new DealsCombatDamageToAPlayerTriggeredAbility(new WillieLumpkinPostmanEffect(), false, true)
                .setTriggerPhrase("Whenever {this} deals combat damage to an opponent, "));
    }

    private WillieLumpkinPostman(final WillieLumpkinPostman card) {
        super(card);
    }

    @Override
    public WillieLumpkinPostman copy() {
        return new WillieLumpkinPostman(this);
    }
}

class WillieLumpkinPostmanEffect extends OneShotEffect {

    WillieLumpkinPostmanEffect() {
        super(Outcome.DrawCard);
        staticText = "you draw a card and that player may draw a card. "
                + "If they do, that player can't attack you or permanents you control during their next turn";
    }

    private WillieLumpkinPostmanEffect(final WillieLumpkinPostmanEffect effect) {
        super(effect);
    }

    @Override
    public WillieLumpkinPostmanEffect copy() {
        return new WillieLumpkinPostmanEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (controller == null) {
            return false;
        }
        controller.drawCards(1, source, game);
        if (opponent != null
                && opponent.chooseUse(Outcome.DrawCard, "Draw a card? (you can't attack " + controller.getName()
                + " or their permanents during your next turn)", source, game)
                && opponent.drawCards(1, source, game) > 0) {
            game.addEffect(new WillieLumpkinPostmanRestrictionEffect(opponent.getId()), source);
        }
        return true;
    }
}

class WillieLumpkinPostmanRestrictionEffect extends RestrictionEffect {

    private final UUID opponentId;

    WillieLumpkinPostmanRestrictionEffect(UUID opponentId) {
        super(Duration.UntilEndOfYourNextTurn);
        this.opponentId = opponentId;
        staticText = "that player can't attack you or permanents you control during their next turn";
    }

    private WillieLumpkinPostmanRestrictionEffect(final WillieLumpkinPostmanRestrictionEffect effect) {
        super(effect);
        this.opponentId = effect.opponentId;
    }

    @Override
    public WillieLumpkinPostmanRestrictionEffect copy() {
        return new WillieLumpkinPostmanRestrictionEffect(this);
    }

    @Override
    public void init(Ability source, Game game) {
        super.init(source, game);
        // "their next turn" is the opponent's, so the duration counts turns from their point of view
        setStartingControllerAndTurnNum(game, opponentId, game.getActivePlayerId());
    }

    @Override
    public boolean applies(Permanent permanent, Ability source, Game game) {
        return permanent.isControlledBy(opponentId);
    }

    @Override
    public boolean canAttack(Permanent attacker, UUID defenderId, Ability source, Game game, boolean canUseChooseDialogs) {
        if (defenderId == null) {
            return true;
        }
        Permanent defender = game.getPermanent(defenderId);
        if (defender != null) {
            return !defender.isControlledBy(source.getControllerId());
        }
        return !defenderId.equals(source.getControllerId());
    }
}
