package mage.cards.e;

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
import mage.ApprovingObject;
import mage.ObjectColor;
import mage.abilities.effects.common.combat.*;
import mage.watchers.Watcher;
import mage.MageObject;
import mage.MageObjectReference;
import mage.abilities.condition.Condition;
import mage.counters.*;
import mage.game.stack.Spell;
import mage.game.events.*;
import mage.game.ExileZone;
import mage.choices.*;
import mage.filter.predicate.mageobject.*;

public final class EnsignPavelChekov extends CardImpl {
    public EnsignPavelChekov(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.power = new MageInt(1);
        this.toughness = new MageInt(5);

        // Strange new worlds -- When Ensign Chekov enters, each opponent exiles the top X cards of their library, where X is the number of differently named lands you control.
        // For each opponent, choose a land card that player owns exiled this way. You may play the chosen cards for as long as they remain exiled.
        this.addAbility(new EntersBattlefieldTriggeredAbility(new EnsignPavelChekovEffect())
                .setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance));
    }

    private EnsignPavelChekov(EnsignPavelChekov card) { super(card); }
    @Override
    public EnsignPavelChekov copy() { return new EnsignPavelChekov(this); }
}

class EnsignPavelChekovEffect extends OneShotEffect {
    EnsignPavelChekovEffect() {
        super(Outcome.PlayForFree);
        staticText = "each opponent exiles the top X cards of their library, where X is the number of differently named lands you control. "
                + "For each opponent, choose a land card that player owns exiled this way. You may play the chosen cards for as long as they remain exiled";
    }
    private EnsignPavelChekovEffect(EnsignPavelChekovEffect effect) { super(effect); }
    @Override
    public EnsignPavelChekovEffect copy() { return new EnsignPavelChekovEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        int x = StrangeNewWorldsValue.instance.calculate(game, source, this);
        for (UUID opponentId : game.getOpponents(source.getControllerId())) {
            Player opponent = game.getPlayer(opponentId);
            if (opponent == null) continue;
            Cards exiled = new CardsImpl(opponent.getLibrary().getTopCards(game, x));
            opponent.moveCards(exiled, Zone.EXILED, source, game);
            Cards lands = new CardsImpl(exiled.getCards(StaticFilters.FILTER_CARD_LAND, game));
            lands.retainZone(Zone.EXILED, game);
            if (lands.isEmpty()) continue;
            TargetCard target = new TargetCard(Zone.EXILED, StaticFilters.FILTER_CARD_LAND);
            if (!player.choose(Outcome.PlayForFree, lands, target, source, game)) continue;
            Card chosen = game.getCard(target.getFirstTarget());
            if (chosen != null) CardUtil.makeCardPlayable(game, source, chosen, false, Duration.EndOfGame, false);
        }
        return true;
    }
}
