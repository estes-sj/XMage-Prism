package mage.cards.i;

import mage.ApprovingObject;
import mage.Mana;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.SpellAbility;
import mage.abilities.common.ActivateAsSorceryActivatedAbility;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.abilities.effects.common.continuous.BecomesFaceDownCreatureEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SpellAbilityCastMode;
import mage.constants.SpellAbilityType;
import mage.filter.common.FilterCreatureCard;
import mage.filter.predicate.Predicate;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetCardInHand;

import java.util.UUID;

/**
 * @author Prism
 */
public final class IllusionaryMask extends CardImpl {

    public IllusionaryMask(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{2}");

        // {X}: You may choose a creature card in your hand whose mana cost could be paid by some amount of, or all of,
        // the mana you spent on {X}. If you do, you may cast that card face down as a 2/2 creature spell without paying
        // its mana cost. If the creature that spell becomes as it resolves has not been turned face up and would assign
        // or deal damage, be dealt damage, or become tapped, instead it's turned face up and assigns or deals damage,
        // is dealt damage, or becomes tapped. Activate only as a sorcery.
        this.addAbility(new ActivateAsSorceryActivatedAbility(new IllusionaryMaskEffect(), new ManaCostsImpl<>("{X}")));
    }

    private IllusionaryMask(final IllusionaryMask card) {
        super(card);
    }

    @Override
    public IllusionaryMask copy() {
        return new IllusionaryMask(this);
    }
}

class IllusionaryMaskEffect extends OneShotEffect {

    IllusionaryMaskEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "You may choose a creature card in your hand whose mana cost could be paid by some amount of, or all of, "
                + "the mana you spent on {X}. If you do, you may cast that card face down as a 2/2 creature spell without paying "
                + "its mana cost. If the creature that spell becomes as it resolves has not been turned face up and would assign "
                + "or deal damage, be dealt damage, or become tapped, instead it's turned face up and assigns or deals damage, "
                + "is dealt damage, or becomes tapped";
    }

    private IllusionaryMaskEffect(final IllusionaryMaskEffect effect) {
        super(effect);
    }

    @Override
    public IllusionaryMaskEffect copy() {
        return new IllusionaryMaskEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Mana spent = source.getManaCostsToPay().getUsedManaToPay();
        FilterCreatureCard filter = new FilterCreatureCard("creature card whose mana cost could be paid by the mana spent on {X}");
        filter.add(new CostPaidByPredicate(spent));
        TargetCardInHand target = new TargetCardInHand(0, 1, filter);
        target.withNotTarget(true);
        controller.choose(Outcome.PutCreatureInPlay, controller.getHand(), target, source, game);
        Card card = game.getCard(target.getFirstTarget());
        if (card == null || !controller.chooseUse(Outcome.PutCreatureInPlay, "Cast " + card.getName() + " face down?", source, game)) {
            return true;
        }
        if (!controller.cast(new IllusionaryMaskSpellAbility(card), game, true, new ApprovingObject(source, game))) {
            return true;
        }
        // the spell is on the stack now, the creature it becomes is the next object of the card
        MageObjectReference creature = new MageObjectReference(card.getId(), card.getZoneChangeCounter(game) + 1, game);
        game.addEffect(new BecomesFaceDownCreatureEffect(null, creature, Duration.Custom, BecomesFaceDownCreatureEffect.FaceDownType.MORPHED), source);
        game.addEffect(new IllusionaryMaskTurnFaceUpEffect(creature), source);
        return true;
    }
}

/**
 * The mana cost (any of its options, for hybrid) could be paid by some or all of the mana spent.
 */
class CostPaidByPredicate implements Predicate<Card> {

    private final Mana spent;

    CostPaidByPredicate(Mana spent) {
        this.spent = spent.copy();
    }

    @Override
    public boolean apply(Card input, Game game) {
        return input.getManaCost().getOptions().stream().anyMatch(cost -> cost.enough(spent));
    }
}

/**
 * Casts the card face down as a 2/2, the way a morph spell is cast; it has no cost of its own.
 */
class IllusionaryMaskSpellAbility extends SpellAbility {

    IllusionaryMaskSpellAbility(Card card) {
        super(new ManaCostsImpl<>(""), card.getName());
        // shortcut: uses the morph cast mode for the face-down spell, so the log says "using Morph"; add a cast mode if that matters
        this.setSpellAbilityCastMode(SpellAbilityCastMode.MORPH);
        this.setSpellAbilityType(SpellAbilityType.BASE_ALTERNATE);
        this.setSourceId(card.getId());
    }

    private IllusionaryMaskSpellAbility(final IllusionaryMaskSpellAbility ability) {
        super(ability);
    }

    @Override
    public IllusionaryMaskSpellAbility copy() {
        return new IllusionaryMaskSpellAbility(this);
    }
}

class IllusionaryMaskTurnFaceUpEffect extends ReplacementEffectImpl {

    private final MageObjectReference creature;

    IllusionaryMaskTurnFaceUpEffect(MageObjectReference creature) {
        super(Duration.Custom, Outcome.Neutral);
        this.creature = creature;
    }

    private IllusionaryMaskTurnFaceUpEffect(final IllusionaryMaskTurnFaceUpEffect effect) {
        super(effect);
        this.creature = effect.creature;
    }

    @Override
    public IllusionaryMaskTurnFaceUpEffect copy() {
        return new IllusionaryMaskTurnFaceUpEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        switch (event.getType()) {
            case DAMAGE_PERMANENT:
            case DAMAGE_PLAYER:
            case TAP:
            case COMBAT_DAMAGE_STEP: // it would assign combat damage
                return true;
            default:
                return false;
        }
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        Permanent permanent = creature.getPermanent(game);
        if (permanent == null) {
            // the spell is still on the stack, or the creature is gone
            if (game.getState().getZoneChangeCounter(creature.getSourceId()) >= creature.getZoneChangeCounter()) {
                discard();
            }
            return false;
        }
        if (!permanent.isFaceDown(game)) {
            discard();
            return false;
        }
        switch (event.getType()) {
            case DAMAGE_PERMANENT:
                return permanent.getId().equals(event.getTargetId()) || permanent.getId().equals(event.getSourceId());
            case DAMAGE_PLAYER:
                return permanent.getId().equals(event.getSourceId());
            case TAP:
                return permanent.getId().equals(event.getTargetId());
            case COMBAT_DAMAGE_STEP:
                return permanent.isAttacking() || permanent.getBlocking() > 0;
            default:
                return false;
        }
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Permanent permanent = creature.getPermanent(game);
        if (permanent != null) {
            permanent.turnFaceUp(source, game, permanent.getControllerId());
        }
        discard();
        return false;
    }
}
