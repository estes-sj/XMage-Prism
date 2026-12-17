package mage.cards.t;

import mage.MageInt;
import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.common.continuous.BoostControlledEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Layer;
import mage.constants.Outcome;
import mage.constants.SubLayer;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.common.FilterCreaturePermanent;
import mage.filter.predicate.Predicates;
import mage.filter.predicate.permanent.AttackingPredicate;
import mage.filter.predicate.permanent.BlockingPredicate;
import mage.game.Game;
import mage.game.command.Commander;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.players.Player;
import mage.util.CardUtil;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * @author Prism
 */
public final class TheMuckslingerGang extends CardImpl {

    private static final FilterCreaturePermanent filter = new FilterCreaturePermanent("other creature you control");

    static {
        filter.add(Predicates.not(AttackingPredicate.instance));
        filter.add(Predicates.not(BlockingPredicate.instance));
    }

    public TheMuckslingerGang(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{B}{R}{G}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.GOBLIN);
        this.subtype.add(SubType.LIZARD);
        this.subtype.add(SubType.BEAST);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Each other creature you control gets +3/+3 as long as it's not attacking or blocking.
        this.addAbility(new SimpleStaticAbility(new BoostControlledEffect(
                3, 3, Duration.WhileOnBattlefield, filter, true
        ).setText("each other creature you control gets +3/+3 as long as it's not attacking or blocking")));

        // Creature spells you control and creature cards you own in any zone other than the battlefield or the stack get +3/+3.
        this.addAbility(new SimpleStaticAbility(new TheMuckslingerGangEffect()));
    }

    private TheMuckslingerGang(final TheMuckslingerGang card) {
        super(card);
    }

    @Override
    public TheMuckslingerGang copy() {
        return new TheMuckslingerGang(this);
    }
}

class TheMuckslingerGangEffect extends ContinuousEffectImpl {

    TheMuckslingerGangEffect() {
        super(Duration.WhileOnBattlefield, Layer.PTChangingEffects_7, SubLayer.ModifyPT_7c, Outcome.BoostCreature);
        staticText = "creature spells you control and creature cards you own in any zone "
                + "other than the battlefield or the stack get +3/+3";
    }

    private TheMuckslingerGangEffect(final TheMuckslingerGangEffect effect) {
        super(effect);
    }

    @Override
    public TheMuckslingerGangEffect copy() {
        return new TheMuckslingerGangEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Set<MageObject> objects = new HashSet<>();
        // creature spells you control
        for (StackObject stackObject : game.getStack()) {
            if (stackObject instanceof Spell && stackObject.isControlledBy(controller.getId())
                    && stackObject.isCreature(game)) {
                objects.add(((Spell) stackObject).getCard());
            }
        }
        // creature cards you own in hand, graveyard, library, exile and the command zone
        Set<Card> cards = new HashSet<>(controller.getHand().getCards(game));
        cards.addAll(controller.getGraveyard().getCards(game));
        cards.addAll(controller.getLibrary().getCards(game));
        cards.addAll(game.getExile().getCardsOwned(game, controller.getId()));
        game.getState().getCommand().stream()
                .filter(Commander.class::isInstance)
                .map(commander -> game.getCard(commander.getId()))
                .filter(Objects::nonNull)
                .filter(card -> card.isOwnedBy(controller.getId()))
                .forEach(cards::add);
        for (Card card : cards) {
            // a card's faces (adventure, split, modal) are separate objects
            CardUtil.getObjectParts(card).stream()
                    .map(game::getCard)
                    .filter(Objects::nonNull)
                    .filter(part -> part.isCreature(game))
                    .forEach(objects::add);
            if (card.isCreature(game)) {
                objects.add(card);
            }
        }
        for (MageObject object : objects) {
            object.getPower().increaseBoostedValue(3);
            object.getToughness().increaseBoostedValue(3);
            game.getState().markBoostedOutsideBattlefield(object);
        }
        return true;
    }
}
