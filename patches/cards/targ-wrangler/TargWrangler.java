package mage.cards.t;

import java.util.UUID;
import mage.MageInt;
import mage.abilities.condition.common.AttackedThisTurnSourceCondition;
import mage.abilities.effects.common.SacrificeControllerEffect;
import mage.abilities.keyword.MenaceAbility;
import mage.abilities.triggers.BeginningOfEndStepTriggeredAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.common.FilterNonlandPermanent;

public final class TargWrangler extends CardImpl {
    public TargWrangler(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}");
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.WARRIOR);
        this.power = new MageInt(5);
        this.toughness = new MageInt(3);
        this.addAbility(new MenaceAbility());
        // At the beginning of your end step, if this creature attacked this turn, sacrifice a nonland permanent.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(TargetController.YOU,
                new SacrificeControllerEffect(new FilterNonlandPermanent("nonland permanent"), 1, ""),
                false, AttackedThisTurnSourceCondition.instance));
    }

    private TargWrangler(TargWrangler card) { super(card); }
    @Override
    public TargWrangler copy() { return new TargWrangler(this); }
}
