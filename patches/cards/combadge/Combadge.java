package mage.cards.c;

import mage.abilities.Ability;
import mage.abilities.common.AttacksTriggeredAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.condition.Condition;
import mage.abilities.effects.common.CastSourceTriggeredAbility;
import mage.abilities.effects.common.CopySourceSpellEffect;
import mage.abilities.effects.common.combat.CantBeBlockedSourceEffect;
import mage.abilities.effects.common.continuous.GainAbilityAttachedEffect;
import mage.abilities.keyword.EquipAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.predicate.Predicate;
import mage.game.Game;
import mage.game.permanent.Permanent;

import java.util.UUID;

/**
 * @author Prism
 */
public final class Combadge extends CardImpl {

    public Combadge(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{3}");

        this.subtype.add(SubType.COMMUNICATOR);
        this.subtype.add(SubType.EQUIPMENT);

        // When you cast this spell, copy it. (The copy becomes a token.)
        this.addAbility(new CastSourceTriggeredAbility(new CopySourceSpellEffect().setText("copy it")));

        // Equipped creature has "Whenever this creature attacks while you control another creature with a Communicator attached to it, this creature can't be blocked this turn."
        Ability granted = new AttacksTriggeredAbility(new CantBeBlockedSourceEffect(Duration.EndOfTurn))
                .withTriggerCondition(CombadgeCondition.instance);
        this.addAbility(new SimpleStaticAbility(new GainAbilityAttachedEffect(
                granted, AttachmentType.EQUIPMENT, Duration.WhileOnBattlefield,
                "equipped creature has \"Whenever this creature attacks while you control another creature "
                        + "with a Communicator attached to it, this creature can't be blocked this turn.\""
        )));

        // Equip {2}
        this.addAbility(new EquipAbility(2));
    }

    private Combadge(final Combadge card) {
        super(card);
    }

    @Override
    public Combadge copy() {
        return new Combadge(this);
    }
}

enum CombadgeCondition implements Condition {
    instance;

    private static final FilterControlledCreaturePermanent filter = new FilterControlledCreaturePermanent();

    static {
        filter.add(CombadgeAttachedPredicate.instance);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        // the ability belongs to the equipped creature, so "another" means any creature except its source
        return game.getBattlefield().getAllActivePermanents(filter, source.getControllerId(), game).stream()
                .anyMatch(creature -> !creature.getId().equals(source.getSourceId()));
    }

    @Override
    public String toString() {
        return "you control another creature with a Communicator attached to it";
    }
}

enum CombadgeAttachedPredicate implements Predicate<Permanent> {
    instance;

    @Override
    public boolean apply(Permanent creature, Game game) {
        return creature.getAttachments().stream()
                .map(game::getPermanent)
                .anyMatch(attachment -> attachment != null && attachment.hasSubtype(SubType.COMMUNICATOR, game));
    }
}
