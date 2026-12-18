package mage.cards.p;

import mage.abilities.Ability;
import mage.abilities.dynamicvalue.IntPlusDynamicValue;
import mage.abilities.dynamicvalue.common.MultikickerCount;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.KickerAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.TargetPermanent;
import mage.target.targetadjustment.TargetsCountAdjuster;
import mage.target.targetpointer.EachTargetPointer;

import java.util.UUID;

/**
 * @author prism
 */
public final class PrimitiveJustice extends CardImpl {

    public PrimitiveJustice(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{1}{R}");

        // As an additional cost to cast this spell, you may pay {1}{R} and/or {1}{G} any number of times.
        this.addAbility(new PrimitiveJusticeAdditionalCost());

        // Destroy target artifact. For each additional {1}{R} you paid, destroy another target artifact.
        // For each additional {1}{G} you paid, destroy another target artifact, and you gain 1 life.
        this.getSpellAbility().addEffect(new PrimitiveJusticeEffect());
        this.getSpellAbility().addTarget(new TargetPermanent(1, 1, StaticFilters.FILTER_PERMANENT_ARTIFACT, false));
        this.getSpellAbility().setTargetAdjuster(new TargetsCountAdjuster(new IntPlusDynamicValue(1, MultikickerCount.instance)));
    }

    private PrimitiveJustice(final PrimitiveJustice card) {
        super(card);
    }

    @Override
    public PrimitiveJustice copy() {
        return new PrimitiveJustice(this);
    }
}

// Two multikickers with the printed wording; each paid {1}{R} or {1}{G} adds one target.
class PrimitiveJusticeAdditionalCost extends KickerAbility {

    static final String GREEN = "{1}{G}";

    PrimitiveJusticeAdditionalCost() {
        super("Additional cost ", "");
        this.addKickerCost("{1}{R}").setRepeatable(true);
        this.addKickerCost(GREEN).setRepeatable(true);
    }

    private PrimitiveJusticeAdditionalCost(final PrimitiveJusticeAdditionalCost ability) {
        super(ability);
    }

    @Override
    public PrimitiveJusticeAdditionalCost copy() {
        return new PrimitiveJusticeAdditionalCost(this);
    }

    @Override
    public String getRule() {
        return "As an additional cost to cast this spell, you may pay {1}{R} and/or {1}{G} any number of times.";
    }
}

class PrimitiveJusticeEffect extends OneShotEffect {

    PrimitiveJusticeEffect() {
        super(Outcome.DestroyPermanent);
        staticText = "destroy target artifact. For each additional {1}{R} you paid, destroy another target artifact. "
                + "For each additional {1}{G} you paid, destroy another target artifact, and you gain 1 life";
        setTargetPointer(new EachTargetPointer());
    }

    private PrimitiveJusticeEffect(final PrimitiveJusticeEffect effect) {
        super(effect);
    }

    @Override
    public PrimitiveJusticeEffect copy() {
        return new PrimitiveJusticeEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        for (UUID targetId : getTargetPointer().getTargets(game, source)) {
            Permanent permanent = game.getPermanent(targetId);
            if (permanent != null) {
                permanent.destroy(source, game, false);
            }
        }
        int life = KickerAbility.getKickedCounterStrict(game, source, PrimitiveJusticeAdditionalCost.GREEN);
        Player controller = game.getPlayer(source.getControllerId());
        if (life > 0 && controller != null) {
            controller.gainLife(life, game, source);
        }
        return true;
    }
}
