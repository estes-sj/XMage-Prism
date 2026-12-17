package mage.cards.c;

import java.util.*;
import mage.game.stack.StackObject;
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

public final class CmdrTroiOutgoingEmpath extends CardImpl {
    private static final FilterPlayer filter = new FilterPlayer("opponent whose turn it is");
    static {
        filter.add(TargetController.OPPONENT.getPlayerPredicate());
        filter.add(TargetController.ACTIVE.getPlayerPredicate());
    }

    public CmdrTroiOutgoingEmpath(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}{R}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BETAZOID);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Vigilance
        this.addAbility(VigilanceAbility.getInstance());
        // {T}: Target opponent whose turn it is may cast a spell from their hand without paying its mana cost. If they do, you copy that spell. You may choose new targets for the copy. If they don't, you draw a card.
        Ability ability = new SimpleActivatedAbility(new CmdrTroiOutgoingEmpathEffect(), new TapSourceCost());
        ability.addTarget(new TargetPlayer(1, 1, false, filter));
        this.addAbility(ability);
    }

    private CmdrTroiOutgoingEmpath(CmdrTroiOutgoingEmpath card) { super(card); }
    @Override
    public CmdrTroiOutgoingEmpath copy() { return new CmdrTroiOutgoingEmpath(this); }
}

class CmdrTroiOutgoingEmpathEffect extends OneShotEffect {
    CmdrTroiOutgoingEmpathEffect() {
        super(Outcome.Benefit);
        staticText = "Target opponent whose turn it is may cast a spell from their hand without paying its mana cost. If they do, you copy that spell. "
                + "You may choose new targets for the copy. If they don't, you draw a card";
    }
    private CmdrTroiOutgoingEmpathEffect(CmdrTroiOutgoingEmpathEffect effect) { super(effect); }
    @Override
    public CmdrTroiOutgoingEmpathEffect copy() { return new CmdrTroiOutgoingEmpathEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (controller == null || opponent == null) return false;
        if (opponent.getHand().count(StaticFilters.FILTER_CARD_NON_LAND, game) > 0
                && opponent.chooseUse(Outcome.PlayForFree, "Cast a spell from your hand without paying its mana cost?", source, game)) {
            TargetCardInHand target = new TargetCardInHand(StaticFilters.FILTER_CARD_NON_LAND);
            target.withNotTarget(true);
            if (opponent.choose(Outcome.PlayForFree, opponent.getHand(), target, source, game)) {
                Card card = game.getCard(target.getFirstTarget());
                if (card != null && CardUtil.castSingle(opponent, source, game, card, true)) {
                    for (StackObject stackObject : game.getStack()) {
                        if (stackObject instanceof Spell && stackObject.getSourceId().equals(card.getId())) {
                            stackObject.createCopyOnStack(game, source, controller.getId(), true);
                            break;
                        }
                    }
                    return true;
                }
            }
        }
        controller.drawCards(1, source, game);
        return true;
    }
}
