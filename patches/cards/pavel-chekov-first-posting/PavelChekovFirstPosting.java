package mage.cards.p;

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

public final class PavelChekovFirstPosting extends CardImpl {
    public PavelChekovFirstPosting(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{G}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.PILOT);
        this.power = new MageInt(1);
        this.toughness = new MageInt(4);

        // If you would draw a card, you may instead choose land or nonland and reveal cards from the top of your library until you reveal a card of the chosen kind.
        // Put that card into your hand and put all other cards revealed this way on the bottom of your library in a random order.
        this.addAbility(new SimpleStaticAbility(new PavelChekovFirstPostingEffect()));
    }

    private PavelChekovFirstPosting(PavelChekovFirstPosting card) { super(card); }
    @Override
    public PavelChekovFirstPosting copy() { return new PavelChekovFirstPosting(this); }
}

class PavelChekovFirstPostingEffect extends ReplacementEffectImpl {
    PavelChekovFirstPostingEffect() {
        super(Duration.WhileOnBattlefield, Outcome.DrawCard);
        staticText = "If you would draw a card, you may instead choose land or nonland and reveal cards from the top of your library until you reveal a card of the chosen kind. "
                + "Put that card into your hand and put all other cards revealed this way on the bottom of your library in a random order";
    }
    private PavelChekovFirstPostingEffect(PavelChekovFirstPostingEffect effect) { super(effect); }
    @Override
    public PavelChekovFirstPostingEffect copy() { return new PavelChekovFirstPostingEffect(this); }
    @Override
    public boolean checksEventType(GameEvent event, Game game) { return event.getType() == GameEvent.EventType.DRAW_CARD; }
    @Override
    public boolean applies(GameEvent event, Ability source, Game game) { return event.getPlayerId().equals(source.getControllerId()); }
    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || !player.chooseUse(Outcome.DrawCard, "Reveal cards until a land or nonland card instead of drawing?", source, game)) return false;
        boolean land = player.chooseUse(Outcome.DrawCard, "Choose land or nonland", null, "Land", "Nonland", source, game);
        Cards revealed = new CardsImpl();
        Card found = null;
        for (Card card : player.getLibrary().getCards(game)) {
            revealed.add(card);
            if (card.isLand(game) == land) { found = card; break; }
        }
        player.revealCards(source, revealed, game);
        if (found != null) {
            player.moveCards(found, Zone.HAND, source, game);
            revealed.remove(found);
        }
        revealed.retainZone(Zone.LIBRARY, game);
        player.putCardsOnBottomOfLibrary(revealed, game, source, false);
        return true;
    }
}
