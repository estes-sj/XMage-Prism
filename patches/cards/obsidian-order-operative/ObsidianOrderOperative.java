package mage.cards.o;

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
public final class ObsidianOrderOperative extends CardImpl {

    public ObsidianOrderOperative(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{B}");
        this.subtype.add(SubType.CARDASSIAN);
        this.subtype.add(SubType.OFFICER);
        this.subtype.add(SubType.SPY);
        this.power = new MageInt(2);
        this.toughness = new MageInt(5);

        // Whenever you face a dilemma, each opponent loses 1 life and you gain 1 life.
        Ability ability = new FacedDilemmaTriggeredAbility(new LoseLifeOpponentsEffect(1));
        ability.addEffect(new GainLifeEffect(1).concatBy("and"));
        this.addAbility(ability);
    }

    private ObsidianOrderOperative(final ObsidianOrderOperative card) {
        super(card);
    }

    @Override
    public ObsidianOrderOperative copy() {
        return new ObsidianOrderOperative(this);
    }
}
