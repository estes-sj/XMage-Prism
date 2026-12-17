package mage.cards.i;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.triggers.BeginningOfUpkeepTriggeredAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.Zone;
import mage.filter.FilterCard;
import mage.filter.FilterPlayer;
import mage.filter.StaticFilters;
import mage.filter.predicate.Predicates;
import mage.filter.predicate.other.PlayerIdPredicate;
import mage.game.Game;
import mage.players.Player;
import mage.target.Target;
import mage.target.TargetCard;
import mage.target.TargetPlayer;
import mage.util.CardUtil;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * @author Prism
 */
public final class ItazuraLingeringWick extends CardImpl {

    public ItazuraLingeringWick(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPIRIT);
        this.power = new MageInt(1);
        this.toughness = new MageInt(5);

        // At the beginning of your upkeep, exile the top three cards of your library. Each opponent secretly chooses a number 0 or greater. Then those numbers are revealed. Choose an opponent with the highest number. Itazura deals that much damage to them, then they may cast a spell from among those cards without paying its mana cost. You put a card from among them that wasn't cast this way into your hand.
        this.addAbility(new BeginningOfUpkeepTriggeredAbility(new ItazuraLingeringWickEffect()));
    }

    private ItazuraLingeringWick(final ItazuraLingeringWick card) {
        super(card);
    }

    @Override
    public ItazuraLingeringWick copy() {
        return new ItazuraLingeringWick(this);
    }
}

class ItazuraLingeringWickEffect extends OneShotEffect {

    ItazuraLingeringWickEffect() {
        super(Outcome.Benefit);
        staticText = "exile the top three cards of your library. Each opponent secretly chooses a number 0 or greater. "
                + "Then those numbers are revealed. Choose an opponent with the highest number. "
                + "{this} deals that much damage to them, then they may cast a spell from among those cards "
                + "without paying its mana cost. You put a card from among them that wasn't cast this way into your hand";
    }

    private ItazuraLingeringWickEffect(final ItazuraLingeringWickEffect effect) {
        super(effect);
    }

    @Override
    public ItazuraLingeringWickEffect copy() {
        return new ItazuraLingeringWickEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Cards cards = new CardsImpl(controller.getLibrary().getTopCards(game, 3));
        controller.moveCardsToExile(cards.getCards(game), source, game, true,
                CardUtil.getExileZoneId(game, source), CardUtil.getSourceIdName(game, source));
        cards.retainZone(Zone.EXILED, game);

        // each opponent secretly chooses a number, then all are revealed
        Map<UUID, Integer> numbers = new LinkedHashMap<>();
        for (UUID opponentId : game.getOpponents(controller.getId())) {
            Player opponent = game.getPlayer(opponentId);
            if (opponent == null) {
                continue;
            }
            // AI hint
            int max = opponent.isComputer() ? Math.max(0, Math.min(3, opponent.getLife() - 1)) : 1000;
            numbers.put(opponentId, opponent.getAmount(0, max, "Choose a number (0 or greater)", source, game));
        }
        if (numbers.isEmpty()) {
            return true;
        }
        for (Map.Entry<UUID, Integer> entry : numbers.entrySet()) {
            game.informPlayers(game.getPlayer(entry.getKey()).getLogName() + " chose " + entry.getValue());
        }
        int highest = numbers.values().stream().mapToInt(x -> x).max().orElse(0);
        List<PlayerIdPredicate> tied = new ArrayList<>();
        for (Map.Entry<UUID, Integer> entry : numbers.entrySet()) {
            if (entry.getValue() == highest) {
                tied.add(new PlayerIdPredicate(entry.getKey()));
            }
        }
        UUID chosenId = tied.size() == 1 ? numbers.entrySet().stream()
                .filter(e -> e.getValue() == highest).findFirst().get().getKey() : null;
        if (chosenId == null) {
            FilterPlayer filter = new FilterPlayer("opponent with the highest number");
            filter.add(Predicates.or(tied));
            Target target = new TargetPlayer(1, 1, true, filter);
            if (controller.chooseTarget(Outcome.Damage, target, source, game)) {
                chosenId = target.getFirstTarget();
            }
        }
        Player chosen = game.getPlayer(chosenId);
        if (chosen != null) {
            game.informPlayers(chosen.getLogName() + " has the highest number: " + highest);
            chosen.damage(highest, source.getSourceId(), source, game);
            cards.retainZone(Zone.EXILED, game);
            CardUtil.castSpellWithAttributesForFree(chosen, source, game, cards, StaticFilters.FILTER_CARD);
        }

        // put a card that wasn't cast into your hand
        cards.retainZone(Zone.EXILED, game);
        if (cards.isEmpty()) {
            return true;
        }
        Card toHand;
        if (cards.size() == 1) {
            toHand = cards.getCards(game).iterator().next();
        } else {
            TargetCard target = new TargetCard(Zone.EXILED, new FilterCard("card to put into your hand"));
            target.withNotTarget(true);
            controller.choose(Outcome.DrawCard, cards, target, source, game);
            toHand = game.getCard(target.getFirstTarget());
        }
        if (toHand != null) {
            controller.moveCards(toHand, Zone.HAND, source, game);
        }
        return true;
    }
}
