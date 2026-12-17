package mage.cards.t;

import java.util.UUID;
import mage.abilities.costs.common.SacrificeTargetCost;
import mage.abilities.effects.common.ExileSpellEffect;
import mage.abilities.effects.common.PreventDamageToControllerEffect;
import mage.abilities.effects.common.continuous.GainAbilityControllerEffect;
import mage.abilities.effects.common.continuous.GainAbilityControlledEffect;
import mage.abilities.keyword.HexproofAbility;
import mage.abilities.keyword.IndestructibleAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.filter.common.FilterControlledCreaturePermanent;

public final class TheNeedsOfTheMany extends CardImpl {
    public TheNeedsOfTheMany(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{W}");
        // As an additional cost to cast this spell, sacrifice a creature.
        this.getSpellAbility().addCost(new SacrificeTargetCost(new FilterControlledCreaturePermanent("a creature")));
        // Creatures you control gain hexproof and indestructible until end of turn.
        this.getSpellAbility().addEffect(new GainAbilityControlledEffect(HexproofAbility.getInstance(),
                Duration.EndOfTurn, StaticFilters.FILTER_CONTROLLED_CREATURES)
                .setText("creatures you control gain hexproof"));
        this.getSpellAbility().addEffect(new GainAbilityControlledEffect(IndestructibleAbility.getInstance(),
                Duration.EndOfTurn, StaticFilters.FILTER_CONTROLLED_CREATURES)
                .setText("and indestructible until end of turn"));
        // You gain hexproof until end of turn.
        this.getSpellAbility().addEffect(new GainAbilityControllerEffect(HexproofAbility.getInstance(), Duration.EndOfTurn)
                .concatBy("."));
        // Prevent all damage that would be dealt to you this turn.
        this.getSpellAbility().addEffect(new PreventDamageToControllerEffect(Duration.EndOfTurn)
                .setText("Prevent all damage that would be dealt to you this turn").concatBy("."));
        // Exile The Needs of the Many.
        this.getSpellAbility().addEffect(new ExileSpellEffect());
    }

    private TheNeedsOfTheMany(TheNeedsOfTheMany card) { super(card); }
    @Override
    public TheNeedsOfTheMany copy() { return new TheNeedsOfTheMany(this); }
}
