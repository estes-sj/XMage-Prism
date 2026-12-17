package mage.cards.r;

import mage.abilities.Ability;
import mage.abilities.common.SagaAbility;
import mage.abilities.common.delayed.WhenYouAttackDelayedTriggeredAbility;
import mage.abilities.dynamicvalue.common.PermanentsOnBattlefieldCount;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CreateDelayedTriggeredAbilityEffect;
import mage.abilities.effects.common.continuous.BoostTargetEffect;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.*;
import mage.filter.FilterCard;
import mage.filter.common.FilterControlledPermanent;
import mage.game.ExileZone;
import mage.game.Game;
import mage.players.Player;
import mage.target.TargetCard;
import mage.target.common.TargetCardInExile;
import mage.target.common.TargetCardInLibrary;
import mage.target.common.TargetControlledCreaturePermanent;
import mage.util.CardUtil;

import java.util.Objects;
import java.util.UUID;

/**
 * @author Prism
 */
public final class RoadsGoEverEverOn extends CardImpl {

    private static final FilterControlledPermanent filter = new FilterControlledPermanent("Plains you control");

    static {
        filter.add(SubType.PLAINS.getPredicate());
    }

    public RoadsGoEverEverOn(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{W}");

        this.subtype.add(SubType.SAGA);

        // (As this Saga enters and after your draw step, add a lore counter. Sacrifice after IV.)
        SagaAbility sagaAbility = new SagaAbility(this, SagaChapter.CHAPTER_IV);

        // I -- Search your library for up to two basic Plains cards, exile them, then shuffle. You gain 2 life.
        sagaAbility.addChapterEffect(this, SagaChapter.CHAPTER_I, new RoadsGoEverEverOnSearchEffect());

        // II, III -- Put a card exiled with this Saga into its owner's hand.
        sagaAbility.addChapterEffect(this, SagaChapter.CHAPTER_II, SagaChapter.CHAPTER_III, new RoadsGoEverEverOnReturnEffect());

        // IV -- Whenever you attack this turn, target creature you control gets +1/+1 until end of turn for each Plains you control.
        WhenYouAttackDelayedTriggeredAbility delayed = new WhenYouAttackDelayedTriggeredAbility(
                new BoostTargetEffect(new PermanentsOnBattlefieldCount(filter), new PermanentsOnBattlefieldCount(filter), Duration.EndOfTurn)
                        .setText("target creature you control gets +1/+1 until end of turn for each Plains you control"));
        delayed.addTarget(new TargetControlledCreaturePermanent());
        sagaAbility.addChapterEffect(this, SagaChapter.CHAPTER_IV, new CreateDelayedTriggeredAbilityEffect(delayed)
                .setText("whenever you attack this turn, target creature you control gets +1/+1 until end of turn for each Plains you control"));

        this.addAbility(sagaAbility);
    }

    private RoadsGoEverEverOn(final RoadsGoEverEverOn card) {
        super(card);
    }

    @Override
    public RoadsGoEverEverOn copy() {
        return new RoadsGoEverEverOn(this);
    }
}

class RoadsGoEverEverOnSearchEffect extends OneShotEffect {

    private static final FilterCard filter = new FilterCard("basic Plains cards");

    static {
        filter.add(SuperType.BASIC.getPredicate());
        filter.add(SubType.PLAINS.getPredicate());
    }

    RoadsGoEverEverOnSearchEffect() {
        super(Outcome.Benefit);
        staticText = "search your library for up to two basic Plains cards, exile them, then shuffle. You gain 2 life";
    }

    private RoadsGoEverEverOnSearchEffect(final RoadsGoEverEverOnSearchEffect effect) {
        super(effect);
    }

    @Override
    public RoadsGoEverEverOnSearchEffect copy() {
        return new RoadsGoEverEverOnSearchEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) {
            return false;
        }
        TargetCardInLibrary target = new TargetCardInLibrary(0, 2, filter);
        player.searchLibrary(target, source, game);
        Cards cards = new CardsImpl();
        target.getTargets().stream()
                .map(uuid -> player.getLibrary().getCard(uuid, game))
                .filter(Objects::nonNull)
                .forEach(cards::add);
        player.moveCardsToExile(cards.getCards(game), source, game, true,
                CardUtil.getExileZoneId(game, source), CardUtil.getSourceName(game, source));
        player.shuffleLibrary(source, game);
        player.gainLife(2, game, source);
        return true;
    }
}

class RoadsGoEverEverOnReturnEffect extends OneShotEffect {

    RoadsGoEverEverOnReturnEffect() {
        super(Outcome.ReturnToHand);
        staticText = "put a card exiled with {this} into its owner's hand";
    }

    private RoadsGoEverEverOnReturnEffect(final RoadsGoEverEverOnReturnEffect effect) {
        super(effect);
    }

    @Override
    public RoadsGoEverEverOnReturnEffect copy() {
        return new RoadsGoEverEverOnReturnEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        ExileZone zone = game.getExile().getExileZone(CardUtil.getExileZoneId(game, source));
        if (controller == null || zone == null || zone.isEmpty()) {
            return false;
        }
        Card card;
        if (zone.size() == 1) {
            card = zone.getCards(game).iterator().next();
        } else {
            TargetCard target = new TargetCardInExile(1, 1, new FilterCard(), zone.getId());
            target.withNotTarget(true);
            controller.choose(outcome, target, source, game);
            card = game.getCard(target.getFirstTarget());
        }
        return card != null && controller.moveCards(card, Zone.HAND, source, game);
    }
}
