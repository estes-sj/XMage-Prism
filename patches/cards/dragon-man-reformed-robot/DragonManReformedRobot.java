package mage.cards.d;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.costs.Cost;
import mage.abilities.costs.Costs;
import mage.abilities.costs.CostsImpl;
import mage.abilities.costs.common.DiscardCardCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.dynamicvalue.DynamicValue;
import mage.abilities.effects.AsThoughEffectImpl;
import mage.abilities.effects.Effect;
import mage.abilities.effects.common.continuous.SetBasePowerSourceEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.FilterPermanent;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;

import java.util.UUID;

/**
 * Modeled on Alien Symbiosis (cast from graveyard by discarding a card) and Archpriest of Iona (power CDA in all zones).
 *
 * @author Prism
 */
public final class DragonManReformedRobot extends CardImpl {

    public DragonManReformedRobot(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT, CardType.CREATURE}, "{2}{W}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.DRAGON, SubType.ROBOT);
        this.power = new MageInt(0);
        this.toughness = new MageInt(5);

        // Flying
        this.addAbility(FlyingAbility.getInstance());

        // Dragon Man's power is equal to the greatest mana value among noncreature permanents you control and noncreature cards in your graveyard.
        this.addAbility(new SimpleStaticAbility(Zone.ALL, new SetBasePowerSourceEffect(DragonManValue.instance)
                .setText("{this}'s power is equal to the greatest mana value among noncreature permanents you control and noncreature cards in your graveyard")));

        // You may cast this card from your graveyard by discarding a card in addition to paying its other costs.
        this.addAbility(new SimpleStaticAbility(Zone.GRAVEYARD, new DragonManGraveyardEffect()));
    }

    private DragonManReformedRobot(final DragonManReformedRobot card) {
        super(card);
    }

    @Override
    public DragonManReformedRobot copy() {
        return new DragonManReformedRobot(this);
    }
}

enum DragonManValue implements DynamicValue {
    instance;

    private static final FilterPermanent filter = new FilterPermanent();

    static {
        filter.add(Predicates.not(CardType.CREATURE.getPredicate()));
    }

    @Override
    public int calculate(Game game, Ability sourceAbility, Effect effect) {
        int best = game.getBattlefield()
                .getActivePermanents(filter, sourceAbility.getControllerId(), sourceAbility, game)
                .stream()
                .filter(permanent -> permanent.isControlledBy(sourceAbility.getControllerId()))
                .mapToInt(Permanent::getManaValue)
                .max()
                .orElse(0);
        Player player = game.getPlayer(sourceAbility.getControllerId());
        if (player != null) {
            for (Card card : player.getGraveyard().getCards(game)) {
                if (!card.isCreature(game)) {
                    best = Math.max(best, card.getManaValue());
                }
            }
        }
        return best;
    }

    @Override
    public DragonManValue copy() {
        return this;
    }

    @Override
    public String getMessage() {
        return "";
    }

    @Override
    public String toString() {
        return "X";
    }
}

class DragonManGraveyardEffect extends AsThoughEffectImpl {

    DragonManGraveyardEffect() {
        super(AsThoughEffectType.CAST_FROM_NOT_OWN_HAND_ZONE, Duration.EndOfGame, Outcome.PutCreatureInPlay);
        staticText = "You may cast this card from your graveyard by discarding a card in addition to paying its other costs.";
    }

    private DragonManGraveyardEffect(final DragonManGraveyardEffect effect) {
        super(effect);
    }

    @Override
    public DragonManGraveyardEffect copy() {
        return new DragonManGraveyardEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return true;
    }

    @Override
    public boolean applies(UUID objectId, Ability source, UUID affectedControllerId, Game game) {
        if (!objectId.equals(source.getSourceId()) || !source.isControlledBy(affectedControllerId)
                || game.getState().getZone(source.getSourceId()) != Zone.GRAVEYARD) {
            return false;
        }
        Player controller = game.getPlayer(affectedControllerId);
        if (controller == null || controller.getHand().isEmpty()) {
            // no card to discard, so the extra cost can't be paid
            return false;
        }
        Costs<Cost> costs = new CostsImpl<>();
        costs.add(new DiscardCardCost());
        // shortcut: uses the Default alternate-cast identifier (no new MageIdentifier in the engine), so it would share its cost with another Default alternate cast of this card; upgrade if that ever matters
        controller.setCastSourceIdWithAlternateCosts(objectId, new ManaCostsImpl<>("{2}{W}{U}"), costs);
        return true;
    }
}
