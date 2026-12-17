package mage.cards.l;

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

public final class LieutenantNyotaUhura extends CardImpl {
    public LieutenantNyotaUhura(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.OFFICER);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // Strange new worlds -- {4}, {T}: Target opponent exiles the top X cards of their library, where X is the number of differently named lands you control.
        // You may cast an instant or sorcery spell from among them without paying its mana cost. Then that player puts the rest on the bottom of their library in a random order.
        Ability ability = new SimpleActivatedAbility(new LieutenantNyotaUhuraEffect(), new ManaCostsImpl<>("{4}"));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetOpponent());
        this.addAbility(ability.setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance));
    }

    private LieutenantNyotaUhura(LieutenantNyotaUhura card) { super(card); }
    @Override
    public LieutenantNyotaUhura copy() { return new LieutenantNyotaUhura(this); }
}

class LieutenantNyotaUhuraEffect extends OneShotEffect {
    LieutenantNyotaUhuraEffect() {
        super(Outcome.PlayForFree);
        staticText = "Target opponent exiles the top X cards of their library, where X is the number of differently named lands you control. "
                + "You may cast an instant or sorcery spell from among them without paying its mana cost. Then that player puts the rest on the bottom of their library in a random order";
    }
    private LieutenantNyotaUhuraEffect(LieutenantNyotaUhuraEffect effect) { super(effect); }
    @Override
    public LieutenantNyotaUhuraEffect copy() { return new LieutenantNyotaUhuraEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Player opponent = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (player == null || opponent == null) return false;
        int x = StrangeNewWorldsValue.instance.calculate(game, source, this);
        Cards exiled = new CardsImpl(opponent.getLibrary().getTopCards(game, x));
        opponent.moveCards(exiled, Zone.EXILED, source, game);
        FilterCard filter = new FilterCard("instant or sorcery card");
        filter.add(Predicates.or(CardType.INSTANT.getPredicate(), CardType.SORCERY.getPredicate()));
        Cards options = new CardsImpl(exiled.getCards(filter, game));
        if (!options.isEmpty()) {
            TargetCard target = new TargetCard(0, 1, Zone.EXILED, filter);
            if (player.choose(Outcome.PlayForFree, options, target, source, game)) {
                Card card = game.getCard(target.getFirstTarget());
                if (card != null) {
                    player.cast(player.chooseAbilityForCast(card, game, true), game, true, new ApprovingObject(source, game));
                }
            }
        }
        exiled.retainZone(Zone.EXILED, game);
        opponent.putCardsOnBottomOfLibrary(exiled, game, source, false);
        return true;
    }
}
