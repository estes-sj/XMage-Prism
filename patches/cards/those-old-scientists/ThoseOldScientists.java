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

public final class ThoseOldScientists extends CardImpl {
    private static final FilterCard filter = new FilterCard("artifact, instant, or sorcery card from your graveyard");
    static {
        filter.add(Predicates.or(CardType.ARTIFACT.getPredicate(), CardType.INSTANT.getPredicate(), CardType.SORCERY.getPredicate()));
    }
    private static final FilterCard filterAny = new FilterCard("cards in graveyards");

    public ThoseOldScientists(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{2}{U}");
        this.subtype.add(SubType.SAGA);
        SagaAbility saga = new SagaAbility(this);
        // I -- Draw two cards, then discard two cards.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_I, new DrawDiscardControllerEffect(2, 2));
        // II -- Return up to one target artifact, instant, or sorcery card from your graveyard to your hand.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_II, new ReturnFromGraveyardToHandTargetEffect(), new TargetCardInYourGraveyard(0, 1, filter));
        // III -- Choose up to two target cards in graveyards. The owners of those cards shuffle them into their libraries.
        saga.addChapterEffect(this, SagaChapter.CHAPTER_III, new ShuffleIntoLibraryTargetEffect(), new TargetCardInGraveyard(0, 2, filterAny));
        this.addAbility(saga);
    }

    private ThoseOldScientists(ThoseOldScientists card) { super(card); }
    @Override
    public ThoseOldScientists copy() { return new ThoseOldScientists(this); }
}
