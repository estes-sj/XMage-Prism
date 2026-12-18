package mage.cards.t;

import mage.abilities.dynamicvalue.IntPlusDynamicValue;
import mage.abilities.dynamicvalue.MultipliedValue;
import mage.abilities.dynamicvalue.common.MultikickerCount;
import mage.abilities.effects.common.GainLifeEffect;
import mage.abilities.keyword.KickerAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;

import java.util.UUID;

/**
 * @author prism
 */
public final class TasteOfParadise extends CardImpl {

    public TasteOfParadise(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{3}{G}");

        // As an additional cost to cast this spell, you may pay {1}{G} any number of times.
        this.addAbility(new TasteOfParadiseAdditionalCost());

        // You gain 3 life plus an additional 3 life for each additional {1}{G} you paid.
        this.getSpellAbility().addEffect(new GainLifeEffect(
                new IntPlusDynamicValue(3, new MultipliedValue(MultikickerCount.instance, 3)),
                "you gain 3 life plus an additional 3 life for each additional {1}{G} you paid"));
    }

    private TasteOfParadise(final TasteOfParadise card) {
        super(card);
    }

    @Override
    public TasteOfParadise copy() {
        return new TasteOfParadise(this);
    }
}

// A multikicker with the printed wording; the engine counts it like any other kicker.
class TasteOfParadiseAdditionalCost extends KickerAbility {

    TasteOfParadiseAdditionalCost() {
        super("Additional cost ", "");
        this.addKickerCost("{1}{G}").setRepeatable(true);
    }

    private TasteOfParadiseAdditionalCost(final TasteOfParadiseAdditionalCost ability) {
        super(ability);
    }

    @Override
    public TasteOfParadiseAdditionalCost copy() {
        return new TasteOfParadiseAdditionalCost(this);
    }

    @Override
    public String getRule() {
        return "As an additional cost to cast this spell, you may pay {1}{G} any number of times.";
    }
}
