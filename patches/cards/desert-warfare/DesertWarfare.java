package mage.cards.d;

import mage.abilities.Ability;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.common.SacrificePermanentTriggeredAbility;
import mage.abilities.common.delayed.AtTheBeginOfNextEndStepDelayedTriggeredAbility;
import mage.abilities.condition.common.PermanentsOnTheBattlefieldCondition;
import mage.abilities.dynamicvalue.common.PermanentsOnBattlefieldCount;
import mage.abilities.effects.Effect;
import mage.abilities.effects.common.CreateDelayedTriggeredAbilityEffect;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.effects.common.ReturnFromGraveyardToBattlefieldTargetEffect;
import mage.abilities.keyword.HasteAbility;
import mage.abilities.triggers.BeginningOfCombatTriggeredAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.ComparisonType;
import mage.constants.SetTargetPointer;
import mage.constants.SubType;
import mage.constants.TargetController;
import mage.constants.Zone;
import mage.filter.FilterPermanent;
import mage.filter.common.FilterControlledPermanent;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.events.ZoneChangeEvent;
import mage.game.permanent.token.SandWarriorToken;
import mage.game.permanent.token.Token;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;

/**
 * @author prism
 */
public final class DesertWarfare extends CardImpl {

    private static final FilterPermanent filter = new FilterPermanent(SubType.DESERT, "a Desert");
    private static final FilterControlledPermanent filterControlled = new FilterControlledPermanent(SubType.DESERT, "Deserts");
    private static final PermanentsOnBattlefieldCount count = new PermanentsOnBattlefieldCount(filterControlled);

    public DesertWarfare(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{G}");

        // Whenever you sacrifice a Desert and whenever a Desert card is put into your graveyard from your hand or library,
        // put that card onto the battlefield under your control at the beginning of your next end step.
        this.addAbility(new SacrificePermanentTriggeredAbility(
                Zone.BATTLEFIELD, makeEffect(), filter, TargetController.YOU, SetTargetPointer.PERMANENT, false
        ));
        this.addAbility(new DesertWarfareGraveyardTriggeredAbility(makeEffect()));

        // At the beginning of combat on your turn, if you control five or more Deserts, create that many 1/1 red, green,
        // and white Sand Warrior creature tokens. They gain haste.
        Token token = new SandWarriorToken();
        token.addAbility(HasteAbility.getInstance());
        this.addAbility(new BeginningOfCombatTriggeredAbility(
                TargetController.YOU, new CreateTokenEffect(token, count)
                .setText("create that many 1/1 red, green, and white Sand Warrior creature tokens. They gain haste"), false
        ).withInterveningIf(new PermanentsOnTheBattlefieldCondition(filterControlled, ComparisonType.MORE_THAN, 4)));
    }

    private static Effect makeEffect() {
        return new CreateDelayedTriggeredAbilityEffect(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(
                new ReturnFromGraveyardToBattlefieldTargetEffect().setText("put that card onto the battlefield under your control"), TargetController.YOU
        )).setText("put that card onto the battlefield under your control at the beginning of your next end step");
    }

    private DesertWarfare(final DesertWarfare card) {
        super(card);
    }

    @Override
    public DesertWarfare copy() {
        return new DesertWarfare(this);
    }
}

class DesertWarfareGraveyardTriggeredAbility extends TriggeredAbilityImpl {

    DesertWarfareGraveyardTriggeredAbility(Effect effect) {
        super(Zone.BATTLEFIELD, effect, false);
        setTriggerPhrase("Whenever a Desert card is put into your graveyard from your hand or library, ");
    }

    private DesertWarfareGraveyardTriggeredAbility(final DesertWarfareGraveyardTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public DesertWarfareGraveyardTriggeredAbility copy() {
        return new DesertWarfareGraveyardTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.ZONE_CHANGE;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        ZoneChangeEvent zEvent = (ZoneChangeEvent) event;
        if (zEvent.getToZone() != Zone.GRAVEYARD
                || (zEvent.getFromZone() != Zone.HAND && zEvent.getFromZone() != Zone.LIBRARY)) {
            return false;
        }
        Card card = game.getCard(event.getTargetId());
        if (card == null || card.isCopy() || !card.isOwnedBy(getControllerId())
                || !card.hasSubtype(SubType.DESERT, game)) {
            return false;
        }
        this.getEffects().setTargetPointer(new FixedTarget(card, game));
        return true;
    }
}
