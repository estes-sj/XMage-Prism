package mage.cards.l;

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

public final class LtCmdrGeordiLaForge extends CardImpl {
    public LtCmdrGeordiLaForge(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(3);
        this.toughness = new MageInt(2);
        // If you would put one or more charge counters on an artifact you control, put twice that many charge counters on that artifact instead.
        this.addAbility(new SimpleStaticAbility(new LtCmdrGeordiLaForgeEffect()));
    }

    private LtCmdrGeordiLaForge(LtCmdrGeordiLaForge card) { super(card); }
    @Override
    public LtCmdrGeordiLaForge copy() { return new LtCmdrGeordiLaForge(this); }
}

class LtCmdrGeordiLaForgeEffect extends ReplacementEffectImpl {
    LtCmdrGeordiLaForgeEffect() {
        super(Duration.WhileOnBattlefield, Outcome.Benefit, false);
        staticText = "If you would put one or more charge counters on an artifact you control, put twice that many charge counters on that artifact instead";
    }
    private LtCmdrGeordiLaForgeEffect(LtCmdrGeordiLaForgeEffect effect) { super(effect); }
    @Override
    public LtCmdrGeordiLaForgeEffect copy() { return new LtCmdrGeordiLaForgeEffect(this); }

    @Override
    public boolean checksEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.ADD_COUNTERS; }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!CounterType.CHARGE.getName().equals(event.getData()) || event.getAmount() <= 0
                || !source.isControlledBy(event.getPlayerId())) {
            return false;
        }
        Permanent permanent = game.getPermanent(event.getTargetId());
        if (permanent == null) {
            permanent = game.getPermanentEntering(event.getTargetId());
        }
        return permanent != null && permanent.isArtifact(game) && permanent.isControlledBy(source.getControllerId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        event.setAmountForCounters(CardUtil.overflowMultiply(event.getAmount(), 2), true);
        return false;
    }
}
