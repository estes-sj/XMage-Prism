package mage.cards.b;

import mage.MageInt;
import mage.ObjectColor;
import mage.abilities.Ability;
import mage.abilities.common.ActivateAsSorceryActivatedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilityTargetEffect;
import mage.abilities.keyword.CumulativeUpkeepAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.SubType;
import mage.constants.TargetController;
import mage.filter.common.FilterEnchantmentPermanent;
import mage.filter.predicate.Predicates;
import mage.filter.predicate.mageobject.AbilityPredicate;
import mage.filter.predicate.mageobject.ColorPredicate;
import mage.target.TargetPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class BalduvianShaman extends CardImpl {

    private static final FilterEnchantmentPermanent filter = new FilterEnchantmentPermanent("white enchantment you control that doesn't have cumulative upkeep");

    static {
        filter.add(new ColorPredicate(ObjectColor.WHITE));
        filter.add(TargetController.YOU.getControllerPredicate());
        filter.add(Predicates.not(new AbilityPredicate(CumulativeUpkeepAbility.class)));
    }

    public BalduvianShaman(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{U}");

        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.CLERIC);
        this.subtype.add(SubType.SHAMAN);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);

        // {T}: Change the text of target white enchantment you control that doesn't have cumulative upkeep by replacing all instances of one color word with another. That enchantment gains "Cumulative upkeep {1}." Activate only as a sorcery.
        Ability ability = new ActivateAsSorceryActivatedAbility(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.COLOR), new TapSourceCost());
        ability.addEffect(new GainAbilityTargetEffect(new CumulativeUpkeepAbility(new ManaCostsImpl<>("{1}")), Duration.EndOfGame)
                .setText("That enchantment gains \"Cumulative upkeep {1}.\""));
        ability.addTarget(new TargetPermanent(filter));
        this.addAbility(ability);
    }

    private BalduvianShaman(final BalduvianShaman card) {
        super(card);
    }

    @Override
    public BalduvianShaman copy() {
        return new BalduvianShaman(this);
    }
}
