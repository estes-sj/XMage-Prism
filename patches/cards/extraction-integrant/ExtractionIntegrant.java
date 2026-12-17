package mage.cards.e;

import java.util.UUID;
import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.BecomesBlockedByCreatureTriggeredAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.common.continuous.BoostTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilityControlledEffect;
import mage.abilities.keyword.MenaceAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.common.FilterControlledCreaturePermanent;

public final class ExtractionIntegrant extends CardImpl {
    private static final FilterControlledCreaturePermanent filter = new FilterControlledCreaturePermanent("artifact creatures");

    static {
        filter.add(CardType.ARTIFACT.getPredicate());
    }

    public ExtractionIntegrant(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT, CardType.CREATURE}, "{1}{B}");
        this.subtype.add(SubType.BORG);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);
        // Artifact creatures you control have menace and "Whenever a creature blocks this creature, that creature gets -1/-1 until end of turn."
        Ability ability = new SimpleStaticAbility(new GainAbilityControlledEffect(
                new MenaceAbility(false), Duration.WhileOnBattlefield, filter));
        ability.addEffect(new GainAbilityControlledEffect(
                new BecomesBlockedByCreatureTriggeredAbility(new BoostTargetEffect(-1, -1, Duration.EndOfTurn)
                        .setText("that creature gets -1/-1 until end of turn"), false),
                Duration.WhileOnBattlefield, filter)
                .withForceQuotes().setText("and \"Whenever a creature blocks this creature, that creature gets -1/-1 until end of turn.\""));
        this.addAbility(ability);
    }

    private ExtractionIntegrant(ExtractionIntegrant card) { super(card); }
    @Override
    public ExtractionIntegrant copy() { return new ExtractionIntegrant(this); }
}
