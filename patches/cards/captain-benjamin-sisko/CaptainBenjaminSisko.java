package mage.cards.c;

import java.util.*;
import mage.MageInt;
import mage.MageObject;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.condition.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.hint.*;
import mage.abilities.keyword.*;
import mage.abilities.triggers.*;
import mage.cards.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.*;
import mage.filter.common.*;
import mage.filter.predicate.*;
import mage.filter.predicate.mageobject.*;
import mage.filter.predicate.permanent.*;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.OfficerToken;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.util.CardUtil;
import mage.watchers.common.FacedDilemmaWatcher;

/**
 * Prism card (Star Trek).
 */
public final class CaptainBenjaminSisko extends CardImpl {

    public CaptainBenjaminSisko(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // At the beginning of your end step, create a 1/1 red Officer creature token for each dilemma you've faced this turn.
        this.addAbility(new BeginningOfEndStepTriggeredAbility(
                new CreateTokenEffect(new OfficerToken(), CaptainBenjaminSiskoValue.instance)
                        .setText("create a 1/1 red Officer creature token for each dilemma you've faced this turn")
        ).addHint(new ValueHint("Dilemmas you've faced this turn", CaptainBenjaminSiskoValue.instance)),
                new FacedDilemmaWatcher());

        // {2}{W}{U}{B}{R}{G}, {T}: Exile the top five cards of your library. You may cast any number of spells with mana value less than or equal to the number of Officers you control from among those cards without paying their mana costs.
        Ability ability = new SimpleActivatedAbility(new CaptainBenjaminSiskoEffect(), new ManaCostsImpl<>("{2}{W}{U}{B}{R}{G}"));
        ability.addCost(new TapSourceCost());
        this.addAbility(ability);
    }

    private CaptainBenjaminSisko(final CaptainBenjaminSisko card) {
        super(card);
    }

    @Override
    public CaptainBenjaminSisko copy() {
        return new CaptainBenjaminSisko(this);
    }
}

enum CaptainBenjaminSiskoValue implements DynamicValue {
    instance;

    @Override
    public int calculate(Game game, Ability sourceAbility, Effect effect) {
        return FacedDilemmaWatcher.getCount(sourceAbility.getControllerId(), game);
    }

    @Override
    public CaptainBenjaminSiskoValue copy() {
        return this;
    }

    @Override
    public String getMessage() {
        return "dilemma you've faced this turn";
    }

    @Override
    public String toString() {
        return "1";
    }
}

class CaptainBenjaminSiskoEffect extends OneShotEffect {

    private static final FilterControlledPermanent filter = new FilterControlledPermanent(SubType.OFFICER);

    CaptainBenjaminSiskoEffect() {
        super(Outcome.PlayForFree);
        staticText = "exile the top five cards of your library. You may cast any number of spells with mana value "
                + "less than or equal to the number of Officers you control from among those cards without paying their mana costs";
    }

    private CaptainBenjaminSiskoEffect(final CaptainBenjaminSiskoEffect effect) {
        super(effect);
    }

    @Override
    public CaptainBenjaminSiskoEffect copy() {
        return new CaptainBenjaminSiskoEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        Cards cards = new CardsImpl(controller.getLibrary().getTopCards(game, 5));
        controller.moveCards(cards, Zone.EXILED, source, game);
        cards.retainZone(Zone.EXILED, game);
        int officers = game.getBattlefield().count(filter, source.getControllerId(), source, game);
        FilterCard castFilter = new FilterCard();
        castFilter.add(new ManaValuePredicate(ComparisonType.OR_LESS, officers));
        CardUtil.castMultipleWithAttributeForFree(controller, source, game, cards, castFilter);
        return true;
    }
}
