package mage.cards.m;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.AttacksAllTriggeredAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.GenericManaCost;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.RequirementEffect;
import mage.abilities.effects.RestrictionEffect;
import mage.abilities.effects.common.counter.AddCountersTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SetTargetPointer;
import mage.counters.Counter;
import mage.filter.StaticFilters;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.Predicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.target.common.TargetCreaturePermanent;
import mage.watchers.common.BlockedAttackerWatcher;

import java.util.UUID;

/**
 * Analogs: War's Toll (all creatures attack if one does, checked after attackers are declared with
 * canAttackCheckAfter), Rimehorn Aurochs (a creature blocks a given attacker this turn if able).
 */
public final class MagneticWeb extends CardImpl {

    static final String COUNTER = "magnet";

    private static final FilterCreaturePermanent filter = new FilterCreaturePermanent("creature with a magnet counter on it");

    static {
        filter.add(MagnetPredicate.instance);
    }

    public MagneticWeb(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{2}");

        // If a creature with a magnet counter on it attacks, all creatures with magnet counters on them attack if able.
        this.addAbility(new SimpleStaticAbility(new MagneticWebAttackEffect()));

        // Whenever a creature with a magnet counter on it attacks, all creatures with magnet counters on them block that creature this turn if able.
        this.addAbility(new AttacksAllTriggeredAbility(new MagneticWebBlockEffect(), false, filter, SetTargetPointer.PERMANENT, false));

        // {1}, {T}: Put a magnet counter on target creature.
        Ability ability = new SimpleActivatedAbility(new AddCountersTargetEffect(new Counter(COUNTER)), new GenericManaCost(1));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetCreaturePermanent());
        this.addAbility(ability);
    }

    private MagneticWeb(final MagneticWeb card) {
        super(card);
    }

    @Override
    public MagneticWeb copy() {
        return new MagneticWeb(this);
    }
}

enum MagnetPredicate implements Predicate<Permanent> {
    instance;

    @Override
    public boolean apply(Permanent input, Game game) {
        return input.getCounters(game).getCount(MagneticWeb.COUNTER) > 0;
    }
}

class MagneticWebAttackEffect extends RestrictionEffect {

    MagneticWebAttackEffect() {
        super(Duration.WhileOnBattlefield);
        staticText = "If a creature with a magnet counter on it attacks, all creatures with magnet counters on them attack if able";
    }

    private MagneticWebAttackEffect(final MagneticWebAttackEffect effect) {
        super(effect);
    }

    @Override
    public MagneticWebAttackEffect copy() {
        return new MagneticWebAttackEffect(this);
    }

    @Override
    public boolean applies(Permanent permanent, Ability source, Game game) {
        return MagnetPredicate.instance.apply(permanent, game);
    }

    @Override
    public boolean canAttackCheckAfter(int numberOfAttackers, Ability source, Game game, boolean canUseChooseDialogs) {
        // called for each attacking creature with a counter: it is only legal if every other one that is able attacks too
        for (Permanent creature : game.getBattlefield().getAllActivePermanents(StaticFilters.FILTER_PERMANENT_CREATURE, game.getActivePlayerId(), game)) {
            if (MagnetPredicate.instance.apply(creature, game) && !creature.isAttacking() && creature.canAttack(null, game)) {
                return false;
            }
        }
        return true;
    }
}

class MagneticWebBlockEffect extends OneShotEffect {

    MagneticWebBlockEffect() {
        super(Outcome.Detriment);
        staticText = "all creatures with magnet counters on them block that creature this turn if able";
    }

    private MagneticWebBlockEffect(final MagneticWebBlockEffect effect) {
        super(effect);
    }

    @Override
    public MagneticWebBlockEffect copy() {
        return new MagneticWebBlockEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent attacker = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (attacker == null) {
            return false;
        }
        game.addEffect(new MagneticWebMustBlockEffect(new MageObjectReference(attacker, game)), source);
        return true;
    }
}

class MagneticWebMustBlockEffect extends RequirementEffect {

    private final MageObjectReference attacker;

    MagneticWebMustBlockEffect(MageObjectReference attacker) {
        super(Duration.EndOfTurn);
        this.attacker = attacker;
        staticText = "all creatures with magnet counters on them block that creature this turn if able";
    }

    private MagneticWebMustBlockEffect(final MagneticWebMustBlockEffect effect) {
        super(effect);
        this.attacker = effect.attacker;
    }

    @Override
    public MagneticWebMustBlockEffect copy() {
        return new MagneticWebMustBlockEffect(this);
    }

    @Override
    public boolean applies(Permanent permanent, Ability source, Game game) {
        Permanent attackingCreature = attacker.getPermanent(game);
        if (attackingCreature == null || !MagnetPredicate.instance.apply(permanent, game)
                || !permanent.canBlock(attackingCreature.getId(), game)) {
            return false;
        }
        BlockedAttackerWatcher watcher = game.getState().getWatcher(BlockedAttackerWatcher.class);
        // already blocked it (for example in an earlier combat phase), so no need to do it again
        return watcher == null || !watcher.creatureHasBlockedAttacker(attackingCreature, permanent, game);
    }

    @Override
    public boolean mustAttack(Game game) {
        return false;
    }

    @Override
    public boolean mustBlock(Game game) {
        return true;
    }

    @Override
    public UUID mustBlockAttacker(Ability source, Game game) {
        Permanent attackingCreature = attacker.getPermanent(game);
        return attackingCreature == null ? null : attackingCreature.getId();
    }
}
