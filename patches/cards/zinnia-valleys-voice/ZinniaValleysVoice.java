package mage.cards.z;

import mage.MageInt;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.dynamicvalue.common.PermanentsOnBattlefieldCount;
import mage.abilities.dynamicvalue.common.StaticValue;
import mage.abilities.effects.common.continuous.BoostSourceEffect;
import mage.abilities.effects.common.continuous.GainAbilityControlledSpellsEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.OffspringAbility;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.SpellAbility;
import mage.abilities.StaticAbility;
import mage.abilities.costs.Cost;
import mage.abilities.costs.OptionalAdditionalCost;
import mage.abilities.costs.OptionalAdditionalCostImpl;
import mage.abilities.costs.OptionalAdditionalSourceCosts;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.players.Player;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.effects.common.CreateTokenCopyTargetEffect;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.target.targetpointer.FixedTarget;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.ComparisonType;
import mage.constants.Duration;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.FilterPermanent;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.common.FilterNonlandCard;
import mage.filter.predicate.mageobject.AnotherPredicate;
import mage.filter.predicate.mageobject.BasePowerPredicate;

import java.util.UUID;

/**
 * @author prism
 */
public final class ZinniaValleysVoice extends CardImpl {

    private static final FilterPermanent filter = new FilterControlledCreaturePermanent("other creatures you control with base power 1");
    private static final FilterNonlandCard filterSpell = new FilterNonlandCard("creature spells you cast");

    static {
        filterSpell.add(CardType.CREATURE.getPredicate());
        filter.add(AnotherPredicate.instance);
        filter.add(new BasePowerPredicate(ComparisonType.EQUAL_TO, 1));
    }

    public ZinniaValleysVoice(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{U}{R}{W}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BIRD);
        this.subtype.add(SubType.BARD);
        this.power = new MageInt(1);
        this.toughness = new MageInt(3);

        // Flying
        this.addAbility(FlyingAbility.getInstance());

        // Zinnia gets +X/+0, where X is the number of other creatures you control with base power 1.
        this.addAbility(new SimpleStaticAbility(new BoostSourceEffect(
                new PermanentsOnBattlefieldCount(filter), StaticValue.get(0), Duration.WhileOnBattlefield
        )));

        // Creature spells you cast gain offspring {2} as you cast them.
        this.addAbility(new SimpleStaticAbility(new GainAbilityControlledSpellsEffect(
                new ZinniaValleysVoiceOffspringAbility(), filterSpell
        ).setText("creature spells you cast gain offspring {2} as you cast them. <i>(You may pay an additional {2} "
                + "as you cast a creature spell. If you do, when that creature enters, create a 1/1 token copy of it.)</i>")));
    }

    private ZinniaValleysVoice(final ZinniaValleysVoice card) {
        super(card);
    }

    @Override
    public ZinniaValleysVoice copy() {
        return new ZinniaValleysVoice(this);
    }
}

/**
 * Offspring {2} that the spell gains as it is cast, as in OffspringAbility. The creature it becomes doesn't keep the
 * gained ability, so its "when this creature enters" part is a delayed trigger for that creature, set up once the
 * cost is chosen.
 */
class ZinniaValleysVoiceOffspringAbility extends StaticAbility implements OptionalAdditionalSourceCosts {

    private final OptionalAdditionalCost additionalCost;

    ZinniaValleysVoiceOffspringAbility() {
        super(Zone.STACK, null);
        Cost cost = new ManaCostsImpl<>("{2}");
        this.additionalCost = new OptionalAdditionalCostImpl("Offspring {2}", "You may pay an additional {2} as you "
                + "cast this spell. If you do, when this creature enters, create a 1/1 token copy of it.", cost);
        this.additionalCost.setRepeatable(false);
        this.setRuleAtTheTop(true);
    }

    private ZinniaValleysVoiceOffspringAbility(final ZinniaValleysVoiceOffspringAbility ability) {
        super(ability);
        this.additionalCost = ability.additionalCost.copy();
    }

    @Override
    public ZinniaValleysVoiceOffspringAbility copy() {
        return new ZinniaValleysVoiceOffspringAbility(this);
    }

    @Override
    public void addOptionalAdditionalCosts(Ability ability, Game game) {
        if (!(ability instanceof SpellAbility)) {
            return;
        }
        Player player = game.getPlayer(ability.getControllerId());
        if (player == null) {
            return;
        }
        additionalCost.reset();
        if (!additionalCost.canPay(ability, this, ability.getControllerId(), game)
                || !player.chooseUse(Outcome.PutCreatureInPlay, "Pay " + additionalCost.getText(true) + " for offspring?", ability, game)) {
            return;
        }
        additionalCost.activate();
        ability.addCost(additionalCost.copy());
        ability.setCostsTag(OffspringAbility.OFFSPRING_ACTIVATION_VALUE_KEY, null);
        // the card is on the stack already: the creature it becomes is its next object. A cast that is undone rolls
        // this back too
        UUID cardId = ability.getSourceId();
        game.addDelayedTriggeredAbility(new ZinniaValleysVoiceOffspringTriggeredAbility(
                new MageObjectReference(cardId, game.getState().getZoneChangeCounter(cardId) + 1, game)
        ), ability);
    }

    @Override
    public String getCastMessageSuffix() {
        return additionalCost.getCastSuffixMessage(0);
    }

    @Override
    public String getRule() {
        return additionalCost.getName() + ' ' + additionalCost.getReminderText();
    }
}

class ZinniaValleysVoiceOffspringTriggeredAbility extends DelayedTriggeredAbility {

    private final MageObjectReference creature;

    ZinniaValleysVoiceOffspringTriggeredAbility(MageObjectReference creature) {
        super(new CreateTokenCopyTargetEffect(null, null, false, 1, false, false, null, 1, 1, false),
                Duration.Custom, true, false);
        this.creature = creature;
        setTriggerPhrase("When that creature enters, ");
    }

    private ZinniaValleysVoiceOffspringTriggeredAbility(final ZinniaValleysVoiceOffspringTriggeredAbility ability) {
        super(ability);
        this.creature = ability.creature;
    }

    @Override
    public ZinniaValleysVoiceOffspringTriggeredAbility copy() {
        return new ZinniaValleysVoiceOffspringTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.ENTERS_THE_BATTLEFIELD;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        Permanent permanent = game.getPermanent(event.getTargetId());
        if (permanent == null || !creature.refersTo(permanent, game)) {
            return false;
        }
        getEffects().setTargetPointer(new FixedTarget(permanent, game));
        // the token copies the creature even if it has left the battlefield by then, as for offspring
        ((CreateTokenCopyTargetEffect) getEffects().get(0)).setSavedPermanent(permanent);
        return true;
    }
}
