package mage.cards.a;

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

public final class AmbassadorKEhleyr extends CardImpl {
    public AmbassadorKEhleyr(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);
        // Vigilance
        this.addAbility(VigilanceAbility.getInstance());
        // Parley -- At the beginning of combat on your turn, each player reveals the top card of their library, then draws a card. For each nonland card revealed this way, put a +1/+1 counter on Ambassador K'Ehleyr.
        this.addAbility(new BeginningOfCombatTriggeredAbility(TargetController.YOU, new AmbassadorKEhleyrEffect(), false).setAbilityWord(AbilityWord.PARLEY));
    }

    private AmbassadorKEhleyr(AmbassadorKEhleyr card) { super(card); }
    @Override
    public AmbassadorKEhleyr copy() { return new AmbassadorKEhleyr(this); }
}

class AmbassadorKEhleyrEffect extends OneShotEffect {
    AmbassadorKEhleyrEffect() {
        super(Outcome.BoostCreature);
        staticText = "each player reveals the top card of their library, then draws a card. "
                + "For each nonland card revealed this way, put a +1/+1 counter on {this}";
    }
    private AmbassadorKEhleyrEffect(AmbassadorKEhleyrEffect effect) { super(effect); }
    @Override
    public AmbassadorKEhleyrEffect copy() { return new AmbassadorKEhleyrEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        int nonlands = 0;
        List<Player> players = new ArrayList<>();
        for (UUID playerId : game.getState().getPlayersInRange(source.getControllerId(), game)) {
            Player player = game.getPlayer(playerId);
            if (player == null) continue;
            players.add(player);
            Card top = player.getLibrary().getFromTop(game);
            if (top == null) continue;
            player.revealCards(source, new CardsImpl(top), game);
            if (!top.isLand(game)) nonlands++;
        }
        for (Player player : players) player.drawCards(1, source, game);
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (self != null && nonlands > 0) {
            self.addCounters(CounterType.P1P1.createInstance(nonlands), source.getControllerId(), source, game);
        }
        return true;
    }
}
