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

public final class AlexanderShipsFool extends CardImpl {
    public AlexanderShipsFool(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.KLINGON);
        this.subtype.add(SubType.HUMAN);
        this.power = new MageInt(3);
        this.toughness = new MageInt(5);
        // Vigilance, haste
        this.addAbility(VigilanceAbility.getInstance());
        this.addAbility(HasteAbility.getInstance());
        // {T}: Each player reveals the top card of their library, then draws a card. Alexander deals X damage to a random opponent, where X is the greatest mana value among cards revealed this way.
        this.addAbility(new SimpleActivatedAbility(new AlexanderShipsFoolEffect(), new TapSourceCost()));
    }

    private AlexanderShipsFool(AlexanderShipsFool card) { super(card); }
    @Override
    public AlexanderShipsFool copy() { return new AlexanderShipsFool(this); }
}

class AlexanderShipsFoolEffect extends OneShotEffect {
    AlexanderShipsFoolEffect() {
        super(Outcome.Damage);
        staticText = "each player reveals the top card of their library, then draws a card. {this} deals X damage to a random opponent, "
                + "where X is the greatest mana value among cards revealed this way";
    }
    private AlexanderShipsFoolEffect(AlexanderShipsFoolEffect effect) { super(effect); }
    @Override
    public AlexanderShipsFoolEffect copy() { return new AlexanderShipsFoolEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        int x = 0;
        List<Player> players = new ArrayList<>();
        for (UUID playerId : game.getState().getPlayersInRange(source.getControllerId(), game)) {
            Player player = game.getPlayer(playerId);
            if (player == null) continue;
            players.add(player);
            Card top = player.getLibrary().getFromTop(game);
            if (top == null) continue;
            player.revealCards(source, new CardsImpl(top), game);
            x = Math.max(x, top.getManaValue());
        }
        for (Player player : players) player.drawCards(1, source, game);
        List<UUID> opponents = new ArrayList<>(game.getOpponents(source.getControllerId()));
        if (x > 0 && !opponents.isEmpty()) {
            Player target = game.getPlayer(RandomUtil.randomFromCollection(opponents));
            if (target != null) target.damage(x, source.getSourceId(), source, game);
        }
        return true;
    }
}
