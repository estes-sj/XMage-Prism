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
public final class Marooned extends CardImpl {

    public Marooned(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{U}");
        this.subtype.add(SubType.AURA);

        // Enchant artifact or creature
        TargetPermanent auraTarget = new TargetPermanent(StaticFilters.FILTER_PERMANENT_ARTIFACT_OR_CREATURE);
        this.getSpellAbility().addTarget(auraTarget);
        this.getSpellAbility().addEffect(new AttachEffect(Outcome.Detriment));
        this.addAbility(new EnchantAbility(auraTarget));

        // When this Aura enters, you may pay {3}. If you do, tap enchanted permanent.
        this.addAbility(new EntersBattlefieldTriggeredAbility(new DoIfCostPaid(
                new TapEnchantedEffect("permanent"), new GenericManaCost(3))));

        // Enchanted permanent doesn't untap during its controller's untap step and can't be beamed up.
        Ability ability = new SimpleStaticAbility(new DontUntapInControllersUntapStepEnchantedEffect("permanent"));
        ability.addEffect(new GainAbilityAttachedEffect(new CantBeBeamedUpAbility(), AttachmentType.AURA)
                .setText("and can't be beamed up"));
        this.addAbility(ability);
    }

    private Marooned(final Marooned card) {
        super(card);
    }

    @Override
    public Marooned copy() {
        return new Marooned(this);
    }
}
