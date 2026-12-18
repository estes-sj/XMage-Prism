package mage.cards.b;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.delayed.AtTheBeginOfNextEndStepDelayedTriggeredAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.ReturnToHandTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilityTargetEffect;
import mage.abilities.keyword.LandwalkAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.choices.Choice;
import mage.choices.ChoiceImpl;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.common.FilterControlledLandPermanent;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetControlledCreaturePermanent;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Analogs: Traveler's Cloak (choose a land type, landwalk of it), Alora, Merry Thief (return to hand at the next end
 * step). The landwalk filter is built from the chosen type when the ability resolves.
 */
public final class BarbarianGuides extends CardImpl {

    public BarbarianGuides(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}");
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.BARBARIAN);
        this.power = new MageInt(1);
        this.toughness = new MageInt(2);

        // {2}{R}, {T}: Choose a land type. Target creature you control gains snow landwalk of the chosen type until end of turn.
        // Return that creature to its owner's hand at the beginning of the next end step.
        Ability ability = new SimpleActivatedAbility(new BarbarianGuidesEffect(), new ManaCostsImpl<>("{2}{R}"));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetControlledCreaturePermanent());
        this.addAbility(ability);
    }

    private BarbarianGuides(final BarbarianGuides card) {
        super(card);
    }

    @Override
    public BarbarianGuides copy() {
        return new BarbarianGuides(this);
    }
}

class BarbarianGuidesEffect extends OneShotEffect {

    BarbarianGuidesEffect() {
        super(Outcome.AddAbility);
        staticText = "choose a land type. Target creature you control gains snow landwalk of the chosen type until end of turn. "
                + "Return that creature to its owner's hand at the beginning of the next end step. "
                + "<i>(It can't be blocked as long as defending player controls a snow land of that type.)</i>";
    }

    private BarbarianGuidesEffect(final BarbarianGuidesEffect effect) {
        super(effect);
    }

    @Override
    public BarbarianGuidesEffect copy() {
        return new BarbarianGuidesEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        // The land type is chosen on resolution, even if the target has become illegal (it then does nothing else).
        Choice typeChoice = new ChoiceImpl(true);
        typeChoice.setMessage("Choose land type");
        typeChoice.setChoices(SubType.getLandTypes().stream().map(SubType::toString).collect(Collectors.toSet()));
        if (!controller.choose(outcome, typeChoice, game)) {
            return false;
        }
        Permanent creature = game.getPermanent(source.getFirstTarget());
        if (creature == null) {
            return false;
        }
        SubType landType = SubType.byDescription(typeChoice.getChoice());
        game.informPlayers(controller.getLogName() + " has chosen " + landType);

        FilterControlledLandPermanent filter = new FilterControlledLandPermanent("snow " + landType.getDescription());
        filter.add(SuperType.SNOW.getPredicate());
        filter.add(landType.getPredicate());
        FixedTarget target = new FixedTarget(creature, game);
        game.addEffect(new GainAbilityTargetEffect(new LandwalkAbility(filter), Duration.EndOfTurn)
                .setTargetPointer(target.copy()), source);

        DelayedTriggeredAbility delayed = new AtTheBeginOfNextEndStepDelayedTriggeredAbility(new ReturnToHandTargetEffect()
                .setTargetPointer(target)
                .setText("return that creature to its owner's hand"));
        game.addDelayedTriggeredAbility(delayed, source);
        return true;
    }
}
