package mage.cards.w;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.delayed.WhenTargetDiesDelayedTriggeredAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.ContinuousRuleModifyingEffectImpl;
import mage.abilities.effects.common.CreateDelayedTriggeredAbilityEffect;
import mage.abilities.effects.common.ExileTargetEffect;
import mage.abilities.effects.common.ruleModifying.CantRegenerateTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SetTargetPointer;
import mage.constants.SubType;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.target.common.TargetCreaturePermanent;

import java.util.UUID;

/**
 * @author Prism
 */
public final class Whippoorwill extends CardImpl {

    public Whippoorwill(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{G}");

        this.subtype.add(SubType.BIRD);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);

        // {G}{G}, {T}: Target creature can't be regenerated this turn. Damage that would be dealt to that creature this turn
        // can't be prevented or dealt instead to another permanent or player. When the creature dies this turn, exile the creature.
        Ability ability = new SimpleActivatedAbility(new CantRegenerateTargetEffect(Duration.EndOfTurn, "target creature"), new ManaCostsImpl<>("{G}{G}"));
        ability.addCost(new TapSourceCost());
        ability.addEffect(new WhippoorwillEffect());
        ability.addEffect(new CreateDelayedTriggeredAbilityEffect(new WhenTargetDiesDelayedTriggeredAbility(
                new ExileTargetEffect().setText("exile the creature"), SetTargetPointer.CARD)));
        ability.addTarget(new TargetCreaturePermanent());
        this.addAbility(ability);
    }

    private Whippoorwill(final Whippoorwill card) {
        super(card);
    }

    @Override
    public Whippoorwill copy() {
        return new Whippoorwill(this);
    }
}

class WhippoorwillEffect extends ContinuousRuleModifyingEffectImpl {

    WhippoorwillEffect() {
        super(Duration.EndOfTurn, Outcome.Detriment);
        staticText = "Damage that would be dealt to that creature this turn can't be prevented or dealt instead to another permanent or player";
    }

    private WhippoorwillEffect(final WhippoorwillEffect effect) {
        super(effect);
    }

    @Override
    public WhippoorwillEffect copy() {
        return new WhippoorwillEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        // REDIRECT_DAMAGE is fired by RedirectionEffect only; a card with its own redirection replacement is not stopped
        return event.getType() == GameEvent.EventType.PREVENT_DAMAGE || event.getType() == GameEvent.EventType.REDIRECT_DAMAGE;
    }

    @Override
    public boolean applies(GameEvent event, mage.abilities.Ability source, Game game) {
        return event.getTargetId().equals(getTargetPointer().getFirst(game, source));
    }
}
