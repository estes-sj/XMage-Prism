package mage.cards.o;

import mage.MageInt;
import mage.MageIdentifier;
import mage.MageObject;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.CastFromGraveyardOnceDuringEachOfYourTurnAbility;
import mage.abilities.effects.common.InfoEffect;
import mage.abilities.effects.common.counter.AddCounterEnteringCreatureEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.WatcherScope;
import mage.counters.CounterType;
import mage.filter.FilterCard;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.stack.Spell;
import mage.watchers.Watcher;

import java.util.UUID;

/**
 * @author Prism
 */
public final class OverflowSubmatrix extends CardImpl {

    private static final FilterCard filter = new FilterCard("an artifact creature spell");

    static {
        filter.add(CardType.ARTIFACT.getPredicate());
        filter.add(CardType.CREATURE.getPredicate());
    }

    public OverflowSubmatrix(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT, CardType.CREATURE}, "{2}{B}");

        this.subtype.add(SubType.BORG);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Once during each of your turns, you may cast an artifact creature spell from your graveyard.
        // If you cast a spell this way, that artifact creature enters with a finality counter on it.
        Ability ability = new CastFromGraveyardOnceDuringEachOfYourTurnAbility(filter);
        ability.addEffect(new InfoEffect("If you cast a spell this way, that artifact creature enters with a finality counter on it. "
                + "<i>(If a creature with a finality counter on it would die, exile it instead.)</i>"));
        this.addAbility(ability, new OverflowSubmatrixWatcher());
    }

    private OverflowSubmatrix(final OverflowSubmatrix card) {
        super(card);
    }

    @Override
    public OverflowSubmatrix copy() {
        return new OverflowSubmatrix(this);
    }
}

class OverflowSubmatrixWatcher extends Watcher {

    OverflowSubmatrixWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.SPELL_CAST
                || !event.hasApprovingIdentifier(MageIdentifier.OnceOnYourTurnCastFromGraveyard)) {
            return;
        }
        // other once-per-turn graveyard casters (Lurrus, Karador) share the identifier: only Overflow Submatrix adds the counter
        MageObject approver = game.getObject(event.getApprovingObject().getApprovingAbility().getSourceId());
        Spell spell = game.getSpell(event.getTargetId());
        if (approver != null && approver.getName().equals("Overflow Submatrix") && spell != null) {
            game.getState().addEffect(new AddCounterEnteringCreatureEffect(
                    new MageObjectReference(spell.getCard(), game), CounterType.FINALITY.createInstance(),
                    Outcome.Detriment, "a finality counter"
            ), spell.getSpellAbility());
        }
    }
}
