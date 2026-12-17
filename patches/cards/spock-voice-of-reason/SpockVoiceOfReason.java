package mage.cards.s;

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

public final class SpockVoiceOfReason extends CardImpl {
    public SpockVoiceOfReason(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.VULCAN);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.SCIENTIST);
        this.power = new MageInt(3);
        this.toughness = new MageInt(2);
        // {2}, {T}: Draw a card for each nontoken permanent you control that entered this turn.
        Ability ability = new SimpleActivatedAbility(new DrawCardSourceControllerEffect(SpockVoiceOfReasonValue.instance)
                .setText("draw a card for each nontoken permanent you control that entered this turn"), new ManaCostsImpl<>("{2}"));
        ability.addCost(new TapSourceCost());
        this.addAbility(ability, new PermanentsEnteredBattlefieldWatcher());
    }

    private SpockVoiceOfReason(SpockVoiceOfReason card) { super(card); }
    @Override
    public SpockVoiceOfReason copy() { return new SpockVoiceOfReason(this); }
}

enum SpockVoiceOfReasonValue implements DynamicValue {
    instance;

    @Override
    public int calculate(Game game, Ability sourceAbility, Effect effect) {
        PermanentsEnteredBattlefieldWatcher watcher = game.getState().getWatcher(PermanentsEnteredBattlefieldWatcher.class);
        if (watcher == null) return 0;
        int count = 0;
        // the watcher keeps copies, so check each is still the same object on the battlefield under this player's control
        for (UUID playerId : game.getState().getPlayersInRange(sourceAbility.getControllerId(), game)) {
            for (Permanent entered : watcher.getThisTurnEnteringPermanents(playerId)) {
                Permanent current = game.getPermanent(entered.getId());
                if (current != null && !current.isToken() && current.isControlledBy(sourceAbility.getControllerId())
                        && current.getZoneChangeCounter(game) == entered.getZoneChangeCounter(game)) {
                    count++;
                }
            }
        }
        return count;
    }

    @Override
    public SpockVoiceOfReasonValue copy() { return instance; }
    @Override
    public String getMessage() { return "nontoken permanent you control that entered this turn"; }
    @Override
    public String toString() { return "1"; }
}
