package mage.cards.o;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldOrAttacksSourceTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.common.counter.AddCountersTargetEffect;
import mage.abilities.effects.common.LoseLifeSourceControllerEffect;
import mage.abilities.triggers.BeginningOfUpkeepTriggeredAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Layer;
import mage.constants.SubLayer;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.counters.Counter;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.Predicate;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;
import mage.target.targetadjustment.ForEachPlayerTargetsAdjuster;
import mage.target.targetpointer.EachTargetPointer;

import java.util.UUID;

/**
 * Analogs: Hapatra, the Desert Frost (for each opponent targets + counters), Grasp of Fate (ForEachPlayerTargetsAdjuster),
 * Ainok Artillerist (ability for as long as it has a counter).
 */
public final class OlindaTheOblivious extends CardImpl {

    private static final FilterCreaturePermanent filter
            = new FilterCreaturePermanent("creature without an odor counter on it");

    static {
        filter.add(Predicates.not(OdorCounterPredicate.instance));
    }

    public OlindaTheOblivious(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SKUNK);
        this.subtype.add(SubType.ROGUE);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Whenever Olinda enters or attacks, for each opponent, put an odor counter on up to one target creature that player controls without an odor counter on it.
        // Each of those creatures has "At the beginning of your upkeep, you lose 2 life" for as long as it has an odor counter on it.
        Ability ability = new EntersBattlefieldOrAttacksSourceTriggeredAbility(
                new AddCountersTargetEffect(new Counter("odor"))
                        .setTargetPointer(new EachTargetPointer())
                        .setText("for each opponent, put an odor counter on up to one target creature that player controls without an odor counter on it")
        );
        ability.addEffect(new OlindaTheObliviousEffect());
        ability.addTarget(new TargetPermanent(0, 1, filter));
        ability.setTargetAdjuster(new ForEachPlayerTargetsAdjuster(false, true));
        this.addAbility(ability);
    }

    private OlindaTheOblivious(final OlindaTheOblivious card) {
        super(card);
    }

    @Override
    public OlindaTheOblivious copy() {
        return new OlindaTheOblivious(this);
    }
}

enum OdorCounterPredicate implements Predicate<Permanent> {
    instance;

    @Override
    public boolean apply(Permanent input, Game game) {
        return input.getCounters(game).getCount("odor") > 0;
    }

    @Override
    public String toString() {
        return "odor counter on it";
    }
}

class OlindaTheObliviousEffect extends OneShotEffect {

    private static final String KEY = "OlindaTheObliviousOdorEffect";
    OlindaTheObliviousEffect() {
        super(Outcome.Detriment);
        staticText = "Each of those creatures has \"At the beginning of your upkeep, you lose 2 life\" "
                + "for as long as it has an odor counter on it";
    }

    private OlindaTheObliviousEffect(final OlindaTheObliviousEffect effect) {
        super(effect);
    }

    @Override
    public OlindaTheObliviousEffect copy() {
        return new OlindaTheObliviousEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        // one game-long effect covers every creature with an odor counter, so a second trigger doesn't stack a second copy
        if (game.getState().getValue(KEY) == null) {
            game.getState().setValue(KEY, true);
            game.addEffect(new OlindaTheObliviousOdorEffect(), source);
        }
        return true;
    }
}

// GainAbilityAllEffect with a game-long duration locks its creatures when it starts, so creatures that get an odor counter later would miss out
class OlindaTheObliviousOdorEffect extends ContinuousEffectImpl {

    private final Ability ability;

    OlindaTheObliviousOdorEffect() {
        super(Duration.EndOfGame, Layer.AbilityAddingRemovingEffects_6, SubLayer.NA, Outcome.LoseLife);
        this.ability = new BeginningOfUpkeepTriggeredAbility(new LoseLifeSourceControllerEffect(2));
    }

    private OlindaTheObliviousOdorEffect(final OlindaTheObliviousOdorEffect effect) {
        super(effect);
        this.ability = effect.ability.copy();
    }

    @Override
    public OlindaTheObliviousOdorEffect copy() {
        return new OlindaTheObliviousOdorEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        for (Permanent permanent : game.getBattlefield().getAllActivePermanents()) {
            if (OdorCounterPredicate.instance.apply(permanent, game)) {
                permanent.addAbility(ability, source.getSourceId(), game);
            }
        }
        return true;
    }
}
