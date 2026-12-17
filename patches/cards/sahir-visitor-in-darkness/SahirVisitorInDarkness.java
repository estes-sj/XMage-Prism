package mage.cards.s;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.condition.common.SourceOnBattlefieldOrCommandZoneCondition;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.abilities.effects.common.DamageControllerEffect;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.effects.common.IfAbilityHasResolvedXTimesEffect;
import mage.abilities.effects.common.counter.AddCountersSourceEffect;
import mage.abilities.triggers.BeginningOfUpkeepTriggeredAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.AbilityWord;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.TargetController;
import mage.constants.Zone;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.watchers.common.AbilityResolvedWatcher;

import java.util.UUID;

/**
 * @author Prism
 */
public final class SahirVisitorInDarkness extends CardImpl {

    public SahirVisitorInDarkness(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{B}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.WIZARD);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Eminence -- At the beginning of your upkeep, Sahir deals 1 damage to you. This ability triggers only if Sahir is in the command zone or on the battlefield.
        this.addAbility(new BeginningOfUpkeepTriggeredAbility(
                Zone.ALL, TargetController.YOU, new DamageControllerEffect(1), false
        ).withInterveningIf(SourceOnBattlefieldOrCommandZoneCondition.instance).setAbilityWord(AbilityWord.EMINENCE));

        // Whenever a source you control deals exactly 1 damage to you and whenever a spell or ability you control causes you to lose exactly 1 life, put a +1/+1 counter on Sahir. If this is the second time this ability has resolved this turn, draw a card.
        this.addAbility(new SahirVisitorInDarknessTriggeredAbility(), new AbilityResolvedWatcher());

        // hidden: tells the trigger above which life loss was caused by damage
        Ability marker = new SimpleStaticAbility(new SahirVisitorInDarknessMarkerEffect());
        marker.setRuleVisible(false);
        this.addAbility(marker);
    }

    private SahirVisitorInDarkness(final SahirVisitorInDarkness card) {
        super(card);
    }

    @Override
    public SahirVisitorInDarkness copy() {
        return new SahirVisitorInDarkness(this);
    }
}

class SahirVisitorInDarknessTriggeredAbility extends TriggeredAbilityImpl {

    static String markerKey(UUID playerId) {
        return "SahirVisitorInDarknessDamageLoss" + playerId;
    }

    SahirVisitorInDarknessTriggeredAbility() {
        super(Zone.BATTLEFIELD, new AddCountersSourceEffect(CounterType.P1P1.createInstance()));
        this.addEffect(new IfAbilityHasResolvedXTimesEffect(2, new DrawCardSourceControllerEffect(1))
                .setText("If this is the second time this ability has resolved this turn, draw a card"));
        setTriggerPhrase("Whenever a source you control deals exactly 1 damage to you and whenever a spell or ability "
                + "you control causes you to lose exactly 1 life, ");
    }

    private SahirVisitorInDarknessTriggeredAbility(final SahirVisitorInDarknessTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public SahirVisitorInDarknessTriggeredAbility copy() {
        return new SahirVisitorInDarknessTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGED_PLAYER
                || event.getType() == GameEvent.EventType.LOST_LIFE;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        // damage fires LOST_LIFE first and DAMAGED_PLAYER right after; the life loss it caused is not a spell or ability's doing
        String key = markerKey(getControllerId());
        boolean causedByDamage = Boolean.TRUE.equals(game.getState().getValue(key));
        if (event.getType() == GameEvent.EventType.DAMAGED_PLAYER || causedByDamage) {
            game.getState().setValue(key, false);
        }
        if (event.getType() == GameEvent.EventType.LOST_LIFE && causedByDamage) {
            return false;
        }
        return isControlledBy(event.getTargetId())
                && event.getAmount() == 1
                && event.getSourceId() != null
                && isControlledBy(game.getControllerId(event.getSourceId()));
    }
}

class SahirVisitorInDarknessMarkerEffect extends ReplacementEffectImpl {

    SahirVisitorInDarknessMarkerEffect() {
        super(Duration.WhileOnBattlefield, Outcome.Neutral);
    }

    private SahirVisitorInDarknessMarkerEffect(final SahirVisitorInDarknessMarkerEffect effect) {
        super(effect);
    }

    @Override
    public SahirVisitorInDarknessMarkerEffect copy() {
        return new SahirVisitorInDarknessMarkerEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGE_CAUSES_LIFE_LOSS;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        // only records the event; it never replaces anything, so it never asks for an order of replacement
        if (source.isControlledBy(event.getTargetId())) {
            game.getState().setValue(SahirVisitorInDarknessTriggeredAbility.markerKey(source.getControllerId()), true);
        }
        return false;
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        return false;
    }
}
