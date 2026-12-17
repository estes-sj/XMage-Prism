package mage.cards.t;

import java.util.*;
import mage.MageInt;
import mage.Mana;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.common.delayed.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.dynamicvalue.common.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.keyword.*;
import mage.abilities.triggers.*;
import mage.cards.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.*;
import mage.filter.common.*;
import mage.filter.predicate.*;
import mage.filter.predicate.mageobject.*;
import mage.filter.predicate.permanent.*;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.*;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.target.targetadjustment.*;
import mage.target.targetpointer.*;
import mage.util.*;
import mage.watchers.common.*;

public final class TheMeasureOfAMan extends CardImpl {
    private static final FilterPermanent filter = new FilterPermanent("nontoken artifact or creature");
    static {
        filter.add(TokenPredicate.FALSE);
        filter.add(Predicates.or(CardType.ARTIFACT.getPredicate(), CardType.CREATURE.getPredicate()));
    }

    public TheMeasureOfAMan(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{2}{W}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- Exile up to one target nontoken artifact or creature.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new ExileTargetForSourceEffect(), new TargetPermanent(0, 1, filter));
        // II -- Investigate.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new InvestigateEffect());
        // III -- Return the exiled card to the battlefield under its owner's control. You gain 2 life.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III, new ReturnFromExileForSourceEffect(Zone.BATTLEFIELD), new GainLifeEffect(2));
        this.addAbility(saga);
    }

    private TheMeasureOfAMan(TheMeasureOfAMan card) { super(card); }
    @Override
    public TheMeasureOfAMan copy() { return new TheMeasureOfAMan(this); }
}
