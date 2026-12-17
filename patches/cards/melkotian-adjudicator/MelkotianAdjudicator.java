package mage.cards.m;

import java.util.*;
import mage.MageInt;
import mage.MageObject;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.condition.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.hint.*;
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
import mage.game.permanent.Permanent;
import mage.game.permanent.token.OfficerToken;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.util.CardUtil;
import mage.watchers.common.FacedDilemmaWatcher;

/**
 * Prism card (Star Trek).
 */
public final class MelkotianAdjudicator extends CardImpl {

    public MelkotianAdjudicator(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.subtype.add(SubType.MELKOTIAN);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(1);

        // Flying, vigilance
        this.addAbility(FlyingAbility.getInstance());
        this.addAbility(VigilanceAbility.getInstance());

        // Whenever you face a dilemma, put a +1/+1 counter on this creature.
        this.addAbility(new FacedDilemmaTriggeredAbility(new AddCountersSourceEffect(CounterType.P1P1.createInstance())));
    }

    private MelkotianAdjudicator(final MelkotianAdjudicator card) {
        super(card);
    }

    @Override
    public MelkotianAdjudicator copy() {
        return new MelkotianAdjudicator(this);
    }
}
