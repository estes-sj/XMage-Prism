package mage.cards.t;

import java.util.*;
import mage.abilities.condition.common.IsStepCondition;
import mage.abilities.meta.OrTriggeredAbility;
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
import mage.ApprovingObject;
import mage.ObjectColor;
import mage.abilities.effects.common.combat.*;
import mage.watchers.Watcher;
import mage.MageObject;
import mage.MageObjectReference;
import mage.abilities.condition.Condition;
import mage.counters.*;
import mage.game.stack.Spell;
import mage.game.events.*;
import mage.game.ExileZone;
import mage.choices.*;
import mage.filter.predicate.mageobject.*;

public final class TuvokChiefTacticalOfficer extends CardImpl {
    private static final Condition condition = new IsStepCondition(PhaseStep.DECLARE_ATTACKERS, false);

    public TuvokChiefTacticalOfficer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.VULCAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // Flash
        this.addAbility(FlashAbility.getInstance());
        // When Tuvok enters during the declare attackers step, choose up to two target attacking creatures.
        // For each of them, you may reselect which player or permanent that creature is attacking.
        Ability ability = new EntersBattlefieldTriggeredAbility(new ReselectDefenderAttackedByTargetEffect(true)
                .setText("choose up to two target attacking creatures. For each of them, you may reselect which player or permanent that creature is attacking. "
                        + "<i>(A creature can't attack its controller.)</i>"))
                .withTriggerCondition(condition);
        ability.addTarget(new TargetAttackingCreature(0, 2));
        this.addAbility(ability);
    }

    private TuvokChiefTacticalOfficer(TuvokChiefTacticalOfficer card) { super(card); }
    @Override
    public TuvokChiefTacticalOfficer copy() { return new TuvokChiefTacticalOfficer(this); }
}
