package mage.cards.s;

import mage.abilities.Ability;
import mage.abilities.condition.common.WaterbendedCondition;
import mage.abilities.decorator.ConditionalOneShotEffect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.abilities.effects.common.ExileSpellEffect;
import mage.abilities.effects.common.turn.ControlTargetPlayerNextTurnEffect;
import mage.abilities.keyword.WaterbendAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.players.Player;
import mage.target.common.TargetOpponent;

import java.util.UUID;

/**
 * @author prism
 */
public final class SecretOfBloodbending extends CardImpl {

    public SecretOfBloodbending(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{U}{U}{U}{U}");

        this.subtype.add(SubType.LESSON);

        // As an additional cost to cast this spell, you may waterbend {10}.
        this.addAbility(new WaterbendAbility(10));

        // You control target opponent during their next combat phase. If this spell's additional cost was paid, you control that player during their next turn instead.
        this.getSpellAbility().addEffect(new ConditionalOneShotEffect(
                new ControlTargetPlayerNextTurnEffect(), new SecretOfBloodbendingEffect(), WaterbendedCondition.instance,
                "You control target opponent during their next combat phase. If this spell's additional cost was paid, "
                        + "you control that player during their next turn instead. <i>(You see all cards that player "
                        + "could see and make all decisions for them.)</i>"
        ));
        this.getSpellAbility().addTarget(new TargetOpponent());

        // Exile Secret of Bloodbending.
        this.getSpellAbility().addEffect(new ExileSpellEffect().concatBy("<br>"));
    }

    private SecretOfBloodbending(final SecretOfBloodbending card) {
        super(card);
    }

    @Override
    public SecretOfBloodbending copy() {
        return new SecretOfBloodbending(this);
    }
}

class SecretOfBloodbendingEffect extends OneShotEffect {

    SecretOfBloodbendingEffect() {
        super(Outcome.Benefit);
    }

    private SecretOfBloodbendingEffect(final SecretOfBloodbendingEffect effect) {
        super(effect);
    }

    @Override
    public SecretOfBloodbendingEffect copy() {
        return new SecretOfBloodbendingEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        UUID opponentId = getTargetPointer().getFirst(game, source);
        if (opponentId == null || opponentId.equals(source.getControllerId())) {
            return false;
        }
        game.addEffect(new SecretOfBloodbendingControlEffect(opponentId), source);
        return true;
    }
}

/**
 * Takes control as the first step of that player's next combat phase begins (a skipped combat phase has none, so the
 * effect waits for the next one) and gives it back as their next phase begins, an extra combat phase too (or, if the
 * turn ends first, at the next turn, as for any turn control). Step and phase starts are replacement checks, so nothing
 * waits on the stack: the player is controlled for that whole combat phase and no longer.
 */
class SecretOfBloodbendingControlEffect extends ReplacementEffectImpl {

    private final UUID opponentId;
    private boolean controlling = false;

    SecretOfBloodbendingControlEffect(UUID opponentId) {
        super(Duration.Custom, Outcome.Benefit);
        this.opponentId = opponentId;
    }

    private SecretOfBloodbendingControlEffect(final SecretOfBloodbendingControlEffect effect) {
        super(effect);
        this.opponentId = effect.opponentId;
        this.controlling = effect.controlling;
    }

    @Override
    public SecretOfBloodbendingControlEffect copy() {
        return new SecretOfBloodbendingControlEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        switch (event.getType()) {
            case BEGINNING_PHASE:
            case PRECOMBAT_MAIN_PHASE:
            case COMBAT_PHASE:
            case BEGIN_COMBAT_STEP:
            case POSTCOMBAT_MAIN_PHASE:
            case END_PHASE:
                return true;
            default:
                return false;
        }
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (event.getType() == GameEvent.EventType.BEGIN_COMBAT_STEP) {
            return !controlling && opponentId.equals(event.getPlayerId());
        }
        return controlling;
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Player controller = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(opponentId);
        if (controller == null || opponent == null) {
            discard();
            return false;
        }
        if (!controlling) {
            controlling = controller.controlPlayersTurn(game, opponentId, " (Secret of Bloodbending)");
            if (!controlling) {
                discard();
            }
            return false;
        }
        // the combat phase is over
        if (opponent.getTurnControlledBy().equals(controller.getId())) {
            opponent.setGameUnderYourControl(game, true, false);
            controller.getPlayersUnderYourControl().remove(opponentId);
            game.informPlayers(controller.getLogName() + " lost control over " + opponent.getLogName());
        }
        discard();
        return false;
    }
}
