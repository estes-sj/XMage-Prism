package mage.cards.t;

import mage.MageInt;
import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.common.DealsCombatDamageToAPlayerTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.ShadowAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.WatcherScope;
import mage.constants.Zone;
import mage.filter.FilterCard;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.events.ZoneChangeEvent;
import mage.players.Player;
import mage.target.TargetCard;
import mage.watchers.Watcher;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * @author Prism
 */
public final class TheWeaverKing extends CardImpl {

    public TheWeaverKing(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{U}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HORROR);
        this.subtype.add(SubType.WIZARD);
        this.power = new MageInt(3);
        this.toughness = new MageInt(6);

        // Shadow
        this.addAbility(ShadowAbility.getInstance());

        // Whenever The Weaver King deals combat damage to a player, they mill that many cards. Then for each opponent, put a creature card from that player's graveyard that was put there from their library this turn onto the battlefield under your control.
        this.addAbility(new DealsCombatDamageToAPlayerTriggeredAbility(
                new TheWeaverKingEffect(), false, true
        ), new TheWeaverKingWatcher());
    }

    private TheWeaverKing(final TheWeaverKing card) {
        super(card);
    }

    @Override
    public TheWeaverKing copy() {
        return new TheWeaverKing(this);
    }
}

class TheWeaverKingEffect extends OneShotEffect {

    private static final FilterCard filter = new FilterCard("creature card put into the graveyard from the library this turn");

    static {
        filter.add(CardType.CREATURE.getPredicate());
        filter.add(TheWeaverKingWatcher::checkCard);
    }

    TheWeaverKingEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "they mill that many cards. Then for each opponent, put a creature card from that player's graveyard "
                + "that was put there from their library this turn onto the battlefield under your control";
    }

    private TheWeaverKingEffect(final TheWeaverKingEffect effect) {
        super(effect);
    }

    @Override
    public TheWeaverKingEffect copy() {
        return new TheWeaverKingEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player damaged = game.getPlayer(getTargetPointer().getFirst(game, source));
        Object damage = getValue("damage");
        if (controller == null || damaged == null || !(damage instanceof Integer)) {
            return false;
        }
        // the watcher sees these moves only after this effect, as they are simultaneous events
        Cards milled = damaged.millCards((Integer) damage, source, game);
        for (UUID opponentId : game.getOpponents(controller.getId())) {
            Player opponent = game.getPlayer(opponentId);
            if (opponent == null) {
                continue;
            }
            Cards cards = new CardsImpl(opponent.getGraveyard().getCards(filter, game));
            for (Card milledCard : milled.getCards(game)) {
                if (milledCard.isCreature(game) && opponent.getGraveyard().contains(milledCard.getId())) {
                    cards.add(milledCard);
                }
            }
            if (cards.isEmpty()) {
                continue;
            }
            Card card;
            if (cards.size() == 1) {
                card = cards.getCards(game).iterator().next();
            } else {
                TargetCard target = new TargetCard(Zone.GRAVEYARD, StaticFilters.FILTER_CARD_CREATURE);
                target.withNotTarget(true);
                controller.choose(outcome, cards, target, source, game);
                card = game.getCard(target.getFirstTarget());
            }
            if (card != null) {
                controller.moveCards(card, Zone.BATTLEFIELD, source, game);
            }
        }
        return true;
    }
}

class TheWeaverKingWatcher extends Watcher {

    private final Set<MageObjectReference> morSet = new HashSet<>();

    TheWeaverKingWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.ZONE_CHANGE) {
            return;
        }
        ZoneChangeEvent zEvent = (ZoneChangeEvent) event;
        if (zEvent.getFromZone() == Zone.LIBRARY && zEvent.getToZone() == Zone.GRAVEYARD) {
            morSet.add(new MageObjectReference(zEvent.getTargetId(), game));
        }
    }

    @Override
    public void reset() {
        morSet.clear();
        super.reset();
    }

    static boolean checkCard(Card card, Game game) {
        TheWeaverKingWatcher watcher = game.getState().getWatcher(TheWeaverKingWatcher.class);
        return watcher != null && watcher.morSet.stream().anyMatch(mor -> mor.refersTo(card, game));
    }
}
