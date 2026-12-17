package mage.cards.h;

import mage.MageInt;
import mage.abilities.common.DealtDamageAndDiedTriggeredAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.effects.common.DamageTargetEffect;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.keyword.ReachAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.events.ZoneChangeEvent;
import mage.target.common.TargetAnyTarget;

import java.util.UUID;

/**
 * Modeled on Abattoir Ghoul and Axelrod Gunnarson (dealt damage by this creature this turn, then dies).
 *
 * @author Prism
 */
public final class HawkeyeAvengingArcher extends CardImpl {

    public HawkeyeAvengingArcher(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN, SubType.ARCHER, SubType.HERO);
        this.power = new MageInt(3);
        this.toughness = new MageInt(4);

        // Reach
        this.addAbility(ReachAbility.getInstance());

        // Whenever a creature an opponent controls dies, if Hawkeye dealt damage to it this turn, draw a card.
        this.addAbility(new HawkeyeTriggeredAbility());

        // {T}: Hawkeye deals 1 damage to any target.
        SimpleActivatedAbility ability = new SimpleActivatedAbility(new DamageTargetEffect(1), new TapSourceCost());
        ability.addTarget(new TargetAnyTarget());
        this.addAbility(ability);
    }

    private HawkeyeAvengingArcher(final HawkeyeAvengingArcher card) {
        super(card);
    }

    @Override
    public HawkeyeAvengingArcher copy() {
        return new HawkeyeAvengingArcher(this);
    }
}

class HawkeyeTriggeredAbility extends DealtDamageAndDiedTriggeredAbility {

    HawkeyeTriggeredAbility() {
        super(new DrawCardSourceControllerEffect(1), false, StaticFilters.FILTER_PERMANENT_CREATURE);
        setTriggerPhrase("Whenever a creature an opponent controls dies, if {this} dealt damage to it this turn, ");
    }

    private HawkeyeTriggeredAbility(final HawkeyeTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public HawkeyeTriggeredAbility copy() {
        return new HawkeyeTriggeredAbility(this);
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        return super.checkTrigger(event, game)
                && game.getOpponents(getControllerId()).contains(((ZoneChangeEvent) event).getTarget().getControllerId());
    }
}
