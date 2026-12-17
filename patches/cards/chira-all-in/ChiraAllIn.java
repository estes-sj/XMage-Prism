package mage.cards.c;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.Mode;
import mage.abilities.Modes;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.effects.common.counter.AddCountersSourceEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.Zone;
import mage.counters.CounterType;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.token.TreasureToken;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.target.Target;

import java.util.UUID;

/**
 * @author Prism
 */
public final class ChiraAllIn extends CardImpl {

    public ChiraAllIn(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ROGUE);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Whenever you discard one or more cards at random, select one or more targets at random, choose one or more modes at random, flip one or more coins, or roll one or more dice, put a +1/+1 counter on Chira and create a tapped Treasure token.
        this.addAbility(new ChiraAllInTriggeredAbility());
    }

    private ChiraAllIn(final ChiraAllIn card) {
        super(card);
    }

    @Override
    public ChiraAllIn copy() {
        return new ChiraAllIn(this);
    }
}

class ChiraAllInTriggeredAbility extends TriggeredAbilityImpl {

    ChiraAllInTriggeredAbility() {
        super(Zone.BATTLEFIELD, new AddCountersSourceEffect(CounterType.P1P1.createInstance()));
        addEffect(new CreateTokenEffect(new TreasureToken(), 1, true).concatBy("and"));
        setTriggerPhrase("Whenever you discard one or more cards at random, select one or more targets at random, "
                + "choose one or more modes at random, flip one or more coins, or roll one or more dice, ");
    }

    private ChiraAllInTriggeredAbility(final ChiraAllInTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public ChiraAllInTriggeredAbility copy() {
        return new ChiraAllInTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        switch (event.getType()) {
            case DISCARDED_CARDS:
            case COINS_FLIPPED:
            case DICE_ROLLED:
            case SPELL_CAST:
            case ACTIVATED_ABILITY:
            case TRIGGERED_ABILITY:
                return true;
            default:
                return false;
        }
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        switch (event.getType()) {
            case DISCARDED_CARDS:
                // the flag marks a discard at random
                return event.getFlag() && isControlledBy(event.getPlayerId());
            case COINS_FLIPPED:
                return isControlledBy(event.getPlayerId());
            case DICE_ROLLED:
                // the roller is the target, the player is the source's controller
                return isControlledBy(event.getTargetId());
            case SPELL_CAST:
                Spell spell = game.getSpell(event.getTargetId());
                return spell != null && spell.isControlledBy(getControllerId())
                        && spell.getSpellAbilities().stream().anyMatch(ChiraAllInTriggeredAbility::choseAtRandom);
            default:
                // ACTIVATED_ABILITY and TRIGGERED_ABILITY: the target is the ability on the stack
                StackObject stackObject = game.getStack().getStackObject(event.getTargetId());
                return stackObject != null && stackObject.isControlledBy(getControllerId())
                        && choseAtRandom(stackObject.getStackAbility());
        }
    }

    private static boolean choseAtRandom(Ability ability) {
        Modes modes = ability.getModes();
        if (modes.isChosenAtRandom()) {
            return true;
        }
        for (UUID modeId : modes.getSelectedModes()) {
            Mode mode = modes.get(modeId);
            if (mode == null) {
                continue;
            }
            for (Target target : mode.getTargets()) {
                if (target.isRandom() && !target.getTargets().isEmpty()) {
                    return true;
                }
            }
        }
        return false;
    }
}
