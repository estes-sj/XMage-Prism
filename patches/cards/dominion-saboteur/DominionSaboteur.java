package mage.cards.d;

import mage.MageInt;
import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CopyPermanentEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.counters.Counter;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.TargetPermanent;
import mage.util.functions.CopyApplier;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Analogs: Spark Double (copy applier, not legendary), Altered Ego (enters-as-copy with extra counters).
 */
public final class DominionSaboteur extends CardImpl {

    public DominionSaboteur(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{U}");

        this.subtype.add(SubType.SHAPESHIFTER);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // You may have this creature enter as a copy of any artifact or creature on the battlefield, except it isn't legendary.
        // If you do, it enters with additional counters on it equal to the same number and kinds of counters the copied permanent has on it.
        this.addAbility(new EntersBattlefieldAbility(new DominionSaboteurEffect(), true));
    }

    private DominionSaboteur(final DominionSaboteur card) {
        super(card);
    }

    @Override
    public DominionSaboteur copy() {
        return new DominionSaboteur(this);
    }
}

class DominionSaboteurNotLegendaryApplier extends CopyApplier {

    @Override
    public boolean apply(Game game, MageObject blueprint, Ability source, UUID copyToObjectId) {
        blueprint.removeSuperType(SuperType.LEGENDARY);
        return true;
    }
}

class DominionSaboteurEffect extends OneShotEffect {

    DominionSaboteurEffect() {
        super(Outcome.Copy);
        staticText = "{this} enter as a copy of any artifact or creature on the battlefield, except it isn't legendary. "
                + "If you do, it enters with additional counters on it equal to the same number and kinds of counters the copied permanent has on it";
    }

    private DominionSaboteurEffect(final DominionSaboteurEffect effect) {
        super(effect);
    }

    @Override
    public DominionSaboteurEffect copy() {
        return new DominionSaboteurEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Permanent entering = game.getPermanentEntering(source.getSourceId());
        if (controller == null || entering == null) {
            return false;
        }
        TargetPermanent target = new TargetPermanent(StaticFilters.FILTER_PERMANENT_ARTIFACT_OR_CREATURE);
        target.withNotTarget(true);
        if (!target.canChoose(controller.getId(), source, game)) {
            return true;
        }
        controller.choose(Outcome.Copy, target, source, game);
        Permanent copied = game.getPermanent(target.getFirstTarget());
        if (copied == null) {
            return true;
        }
        // read the counters before the copy effect is registered
        List<Counter> counters = new ArrayList<>();
        for (Counter counter : copied.getCounters(game).values()) {
            counters.add(counter.copy());
        }
        // same copy mechanism as CopyPermanentEffect (the permanent is chosen above because the counters are needed)
        CopyPermanentEffect copyEffect = new CopyPermanentEffect(
                StaticFilters.FILTER_PERMANENT_ARTIFACT_OR_CREATURE, new DominionSaboteurNotLegendaryApplier(), true);
        copyEffect.setTargetPointer(new mage.target.targetpointer.FixedTarget(copied, game));
        copyEffect.apply(game, source);
        for (Counter counter : counters) {
            if (counter.getCount() > 0) {
                entering.addCounters(counter, source.getControllerId(), source, game);
            }
        }
        return true;
    }
}
