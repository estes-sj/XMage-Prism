package mage.cards.w;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.AttacksTriggeredAbility;
import mage.abilities.dynamicvalue.common.CardTypesInGraveyardCount;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.MillCardsControllerEffect;
import mage.abilities.keyword.DeathtouchAbility;
import mage.abilities.triggers.BeginningOfEndStepTriggeredAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.Cards;
import mage.cards.CardsImpl;
import mage.constants.AbilityWord;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.TargetController;
import mage.constants.Zone;
import mage.counters.CounterType;
import mage.counters.Counters;
import mage.filter.StaticFilters;
import mage.filter.common.FilterPermanentCard;
import mage.game.Game;
import mage.players.Player;
import mage.target.TargetCard;
import mage.target.common.TargetCardInYourGraveyard;

import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;

/**
 * @author prism
 */
public final class WinterCynicalOpportunist extends CardImpl {

    public WinterCynicalOpportunist(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{B}{G}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.WARLOCK);
        this.power = new MageInt(2);
        this.toughness = new MageInt(5);

        // Deathtouch
        this.addAbility(DeathtouchAbility.getInstance());

        // Whenever Winter attacks, mill three cards.
        this.addAbility(new AttacksTriggeredAbility(new MillCardsControllerEffect(3)));

        // Delirium -- At the beginning of your end step, you may exile any number of cards from your graveyard with four or more card types among them. If you do, put a permanent card from among them onto the battlefield with a finality counter on it.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(
                TargetController.YOU, new WinterCynicalOpportunistEffect(), true
        ).setAbilityWord(AbilityWord.DELIRIUM).addHint(CardTypesInGraveyardCount.YOU.getHint()));
    }

    private WinterCynicalOpportunist(final WinterCynicalOpportunist card) {
        super(card);
    }

    @Override
    public WinterCynicalOpportunist copy() {
        return new WinterCynicalOpportunist(this);
    }
}

class WinterCynicalOpportunistEffect extends OneShotEffect {

    WinterCynicalOpportunistEffect() {
        super(Outcome.PutCardInPlay);
        staticText = "exile any number of cards from your graveyard with four or more card types among them. "
                + "If you do, put a permanent card from among them onto the battlefield with a finality counter on it";
    }

    private WinterCynicalOpportunistEffect(final WinterCynicalOpportunistEffect effect) {
        super(effect);
    }

    @Override
    public WinterCynicalOpportunistEffect copy() {
        return new WinterCynicalOpportunistEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null || controller.getGraveyard().isEmpty()) {
            return false;
        }
        TargetCard target = new TargetCardInYourGraveyard(0, Integer.MAX_VALUE, StaticFilters.FILTER_CARD_CARDS, true);
        controller.choose(Outcome.Exile, controller.getGraveyard(), target, source, game);
        Cards chosen = new CardsImpl(target.getTargets());
        Set<CardType> types = EnumSet.noneOf(CardType.class);
        for (Card card : chosen.getCards(game)) {
            types.addAll(card.getCardType(game));
        }
        // shortcut: an invalid choice (fewer than four types) is simply ignored, no re-prompt
        if (types.size() < 4) {
            return false;
        }
        controller.moveCards(chosen, Zone.EXILED, source, game);
        Cards exiled = new CardsImpl(chosen.getCards(game));
        exiled.removeIf(id -> game.getState().getZone(id) != Zone.EXILED);
        if (exiled.isEmpty()) {
            return false;
        }
        TargetCard pick = new TargetCard(1, 1, Zone.EXILED, new FilterPermanentCard("permanent card from among the exiled cards"));
        pick.withNotTarget(true);
        controller.choose(outcome, exiled, pick, source, game);
        Card card = game.getCard(pick.getFirstTarget());
        if (card == null) {
            return false;
        }
        game.setEnterWithCounters(card.getId(), new Counters().addCounter(CounterType.FINALITY.createInstance()));
        return controller.moveCards(card, Zone.BATTLEFIELD, source, game);
    }
}
