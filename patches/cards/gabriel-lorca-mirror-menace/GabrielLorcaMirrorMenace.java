package mage.cards.g;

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
public final class GabrielLorcaMirrorMenace extends CardImpl {

    public GabrielLorcaMirrorMenace(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{B}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ROGUE);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(5);
        this.toughness = new MageInt(4);

        // Menace
        this.addAbility(new MenaceAbility(false));

        // Whenever you face a dilemma, you may pay {B}. If you do, return this card from your graveyard to your hand.
        this.addAbility(new FacedDilemmaTriggeredAbility(Zone.GRAVEYARD, new DoIfCostPaid(
                new ReturnSourceFromGraveyardToHandEffect().setText("return this card from your graveyard to your hand"),
                new ManaCostsImpl<>("{B}")), false));
    }

    private GabrielLorcaMirrorMenace(final GabrielLorcaMirrorMenace card) {
        super(card);
    }

    @Override
    public GabrielLorcaMirrorMenace copy() {
        return new GabrielLorcaMirrorMenace(this);
    }
}
