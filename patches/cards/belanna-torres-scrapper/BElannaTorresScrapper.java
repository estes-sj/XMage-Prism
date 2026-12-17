package mage.cards.b;

import java.util.*;
import mage.MageInt;
import mage.Mana;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.common.delayed.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.dynamicvalue.common.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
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
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.*;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.target.targetadjustment.*;
import mage.target.targetpointer.*;
import mage.util.*;
import mage.watchers.common.*;

public final class BElannaTorresScrapper extends CardImpl {
    public BElannaTorresScrapper(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{U}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ARTIFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);
        // Vigilance, trample
        this.addAbility(VigilanceAbility.getInstance());
        this.addAbility(TrampleAbility.getInstance());
        // {2}, {T}: Surveil 2, then you may reveal the top card of your library. If an artifact card is revealed this way, draw a card. If you don't draw a card this way, put two +1/+1 counters on B'Elanna Torres.
        Ability ability = new SimpleActivatedAbility(new BElannaTorresScrapperEffect(), new ManaCostsImpl<>("{2}"));
        ability.addCost(new TapSourceCost());
        this.addAbility(ability);
    }

    private BElannaTorresScrapper(BElannaTorresScrapper card) { super(card); }
    @Override
    public BElannaTorresScrapper copy() { return new BElannaTorresScrapper(this); }
}

class BElannaTorresScrapperEffect extends OneShotEffect {
    BElannaTorresScrapperEffect() {
        super(Outcome.Benefit);
        staticText = "surveil 2, then you may reveal the top card of your library. If an artifact card is revealed this way, draw a card. "
                + "If you don't draw a card this way, put two +1/+1 counters on {this}";
    }
    private BElannaTorresScrapperEffect(BElannaTorresScrapperEffect effect) { super(effect); }
    @Override
    public BElannaTorresScrapperEffect copy() { return new BElannaTorresScrapperEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        new SurveilEffect(2).apply(game, source);
        boolean drew = false;
        Card top = player.getLibrary().getFromTop(game);
        if (top != null && player.chooseUse(Outcome.DrawCard, "Reveal the top card of your library?", source, game)) {
            player.revealCards(source, new CardsImpl(top), game);
            if (top.isArtifact(game)) {
                player.drawCards(1, source, game);
                drew = true;
            }
        }
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (!drew && self != null) {
            self.addCounters(CounterType.P1P1.createInstance(2), source.getControllerId(), source, game);
        }
        return true;
    }
}
