package mage.cards.w;

import mage.MageInt;
import mage.abilities.TriggeredAbility;
import mage.abilities.Ability;
import mage.abilities.common.AttacksPlayerWithCreaturesTriggeredAbility;
import mage.abilities.effects.common.combat.CantBlockTargetEffect;
import mage.abilities.keyword.HasteAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.ObjectSourcePlayer;
import mage.filter.predicate.ObjectSourcePlayerPredicate;
import mage.filter.predicate.permanent.EnteredThisTurnPredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;

import java.util.UUID;

/**
 * @author Prism
 */
public final class WhirlwindKillerCyclone extends CardImpl {

    private static final FilterControlledCreaturePermanent attackerFilter
            = new FilterControlledCreaturePermanent("creatures you control that entered this turn");
    private static final FilterCreaturePermanent targetFilter
            = new FilterCreaturePermanent("creature that player controls");

    static {
        attackerFilter.add(EnteredThisTurnPredicate.instance);
        targetFilter.add(WhirlwindKillerCycloneAttackedPlayerPredicate.instance);
    }

    public WhirlwindKillerCyclone(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.MUTANT);
        this.subtype.add(SubType.VILLAIN);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // Haste
        this.addAbility(HasteAbility.getInstance());

        // Whenever one or more creatures you control that entered this turn attack a player,
        // target creature that player controls can't block this turn.
        TriggeredAbility ability = new AttacksPlayerWithCreaturesTriggeredAbility(
                Zone.BATTLEFIELD, new CantBlockTargetEffect(Duration.EndOfTurn), 1,
                attackerFilter, SetTargetPointer.NONE, false, false);
        ability.setTriggerPhrase("Whenever one or more creatures you control that entered this turn attack a player, ");
        ability.addTarget(new TargetPermanent(targetFilter));
        this.addAbility(ability);
    }

    private WhirlwindKillerCyclone(final WhirlwindKillerCyclone card) {
        super(card);
    }

    @Override
    public WhirlwindKillerCyclone copy() {
        return new WhirlwindKillerCyclone(this);
    }
}

/**
 * The trigger stores the attacked player on its effects before the target is chosen.
 */
enum WhirlwindKillerCycloneAttackedPlayerPredicate implements ObjectSourcePlayerPredicate<Permanent> {
    instance;

    @Override
    public boolean apply(ObjectSourcePlayer<Permanent> input, Game game) {
        Ability source = input.getSource();
        Object attacked = source.getEffects().isEmpty() ? null : source.getEffects().get(0).getValue("playerAttacked");
        return attacked instanceof UUID && input.getObject().isControlledBy((UUID) attacked);
    }
}
