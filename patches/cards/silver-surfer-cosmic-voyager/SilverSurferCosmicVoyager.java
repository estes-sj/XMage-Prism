package mage.cards.s;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldTriggeredAbility;
import mage.abilities.common.delayed.AtTheBeginOfNextEndStepDelayedTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.FlashAbility;
import mage.abilities.keyword.FlyingAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.Zone;
import mage.filter.common.FilterControlledPermanent;
import mage.filter.predicate.mageobject.AnotherPredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetControlledPermanent;
import mage.target.targetpointer.FixedTargets;
import mage.util.CardUtil;

import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * @author Prism
 */
public final class SilverSurferCosmicVoyager extends CardImpl {

    private static final FilterControlledPermanent filter = new FilterControlledPermanent("other permanents you control");

    static {
        filter.add(AnotherPredicate.instance);
    }

    public SilverSurferCosmicVoyager(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{U}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.ALIEN);
        this.subtype.add(SubType.HERO);
        this.power = new MageInt(5);
        this.toughness = new MageInt(5);

        // Flash
        this.addAbility(FlashAbility.getInstance());

        // Flying
        this.addAbility(FlyingAbility.getInstance());

        // When Silver Surfer enters, exile any number of other target permanents you control. Return those cards to the
        // battlefield under their owner's control at the beginning of the next end step. If a land enters this way, it enters tapped.
        Ability ability = new EntersBattlefieldTriggeredAbility(new SilverSurferCosmicVoyagerEffect());
        ability.addTarget(new TargetControlledPermanent(0, Integer.MAX_VALUE, filter, false));
        this.addAbility(ability);
    }

    private SilverSurferCosmicVoyager(final SilverSurferCosmicVoyager card) {
        super(card);
    }

    @Override
    public SilverSurferCosmicVoyager copy() {
        return new SilverSurferCosmicVoyager(this);
    }
}

class SilverSurferCosmicVoyagerEffect extends OneShotEffect {

    SilverSurferCosmicVoyagerEffect() {
        super(Outcome.Neutral);
        staticText = "exile any number of other target permanents you control. Return those cards to the battlefield "
                + "under their owner's control at the beginning of the next end step. If a land enters this way, it enters tapped";
    }

    private SilverSurferCosmicVoyagerEffect(final SilverSurferCosmicVoyagerEffect effect) {
        super(effect);
    }

    @Override
    public SilverSurferCosmicVoyagerEffect copy() {
        return new SilverSurferCosmicVoyagerEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Set<Permanent> toExile = source.getTargets().get(0).getTargets().stream()
                .map(game::getPermanent)
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (toExile.isEmpty()) {
            return false;
        }
        controller.moveCardsToExile(toExile, source, game, true, CardUtil.getExileZoneId(game, source), CardUtil.getSourceName(game, source));
        OneShotEffect back = new SilverSurferCosmicVoyagerReturnEffect();
        back.setTargetPointer(new FixedTargets(CardUtil.getAllCardsFromPermanentsLeftBattlefield(toExile, game), game));
        game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(back), source);
        return true;
    }
}

class SilverSurferCosmicVoyagerReturnEffect extends OneShotEffect {

    SilverSurferCosmicVoyagerReturnEffect() {
        super(Outcome.Benefit);
        staticText = "return those cards to the battlefield under their owner's control. If a land enters this way, it enters tapped";
    }

    private SilverSurferCosmicVoyagerReturnEffect(final SilverSurferCosmicVoyagerReturnEffect effect) {
        super(effect);
    }

    @Override
    public SilverSurferCosmicVoyagerReturnEffect copy() {
        return new SilverSurferCosmicVoyagerReturnEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Set<Card> lands = new LinkedHashSet<>();
        Set<Card> others = new LinkedHashSet<>();
        for (UUID id : getTargetPointer().getTargets(game, source)) {
            Card card = game.getCard(id);
            if (card == null || !game.getExile().containsId(id, game)) {
                continue;
            }
            (card.isLand(game) ? lands : others).add(card);
        }
        if (!others.isEmpty()) {
            controller.moveCards(others, Zone.BATTLEFIELD, source, game, false, false, true, null);
        }
        if (!lands.isEmpty()) {
            controller.moveCards(lands, Zone.BATTLEFIELD, source, game, true, false, true, null);
        }
        return true;
    }
}
