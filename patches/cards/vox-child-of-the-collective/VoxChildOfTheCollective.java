package mage.cards.v;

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

public final class VoxChildOfTheCollective extends CardImpl {
    private static final FilterCard artifactCreature = new FilterCard("artifact creature spell");
    private static final FilterCard spacecraft = new FilterCard("Spacecraft spell");
    static {
        artifactCreature.add(CardType.ARTIFACT.getPredicate());
        artifactCreature.add(CardType.CREATURE.getPredicate());
        spacecraft.add(SubType.SPACECRAFT.getPredicate());
    }

    public VoxChildOfTheCollective(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT, CardType.CREATURE}, "{4}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BORG);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // When Võx enters and at the beginning of your first main phase, the next artifact creature spell and the next Spacecraft spell you cast this turn have undaunted.
        Ability ability = new OrTriggeredAbility(Zone.BATTLEFIELD,
                new NextSpellCastHasAbilityEffect(new UndauntedAbility(), artifactCreature).setText("the next artifact creature spell"),
                false, "When {this} enters and at the beginning of your first main phase, ",
                new EntersBattlefieldTriggeredAbility(null), new BeginningOfFirstMainTriggeredAbility(null));
        ability.addEffect(new NextSpellCastHasAbilityEffect(new UndauntedAbility(), spacecraft)
                .setText("and the next Spacecraft spell you cast this turn have undaunted. <i>(They cost {1} less to cast for each opponent.)</i>"));
        this.addAbility(ability);
    }

    private VoxChildOfTheCollective(VoxChildOfTheCollective card) { super(card); }
    @Override
    public VoxChildOfTheCollective copy() { return new VoxChildOfTheCollective(this); }
}
