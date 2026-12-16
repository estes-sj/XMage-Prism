package mage.cards.h;

import java.util.*;
import mage.abilities.Ability;
import mage.abilities.common.*;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.effects.common.search.SearchLibraryPutInHandEffect;
import mage.abilities.effects.common.turn.AddExtraTurnControllerEffect;
import mage.abilities.keyword.*;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.FilterCard;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.target.common.TargetCardInLibrary;
import mage.watchers.Watcher;

public final class HMSBountyUnlikelyTimeship extends CardImpl {
    public HMSBountyUnlikelyTimeship(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{4}{U}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPACECRAFT);
        FilterCard filter = new FilterCard("Whale card");
        filter.add(SubType.WHALE.getPredicate());
        addAbility(new EntersBattlefieldTriggeredAbility(new SearchLibraryPutInHandEffect(
                new TargetCardInLibrary(filter), true, true), true), new BountyTurnWatcher());
        addAbility(new StationAbility());
        Ability hit = new DealsCombatDamageToAPlayerTriggeredAbility(new DrawCardSourceControllerEffect(1), false);
        hit.addEffect(new BountyTurnEffect());
        addAbility(new StationLevelAbility(8).withLevelAbility(FlyingAbility.getInstance())
                .withLevelAbility(hit).withPT(3, 4));
    }

    private HMSBountyUnlikelyTimeship(HMSBountyUnlikelyTimeship card) { super(card); }
    @Override
    public HMSBountyUnlikelyTimeship copy() { return new HMSBountyUnlikelyTimeship(this); }
}

class BountyTurnWatcher extends Watcher {
    final Set<UUID> begun = new HashSet<>();
    BountyTurnWatcher() { super(WatcherScope.GAME); }

    @Override
    public void watch(GameEvent event, Game game) {
        // BEGIN_TURN is fired after replacement and skip checks.
        if (event.getType() == GameEvent.EventType.BEGIN_TURN && game.getState().isExtraTurn()) {
            begun.add(event.getPlayerId());
        }
    }
}

class BountyTurnEffect extends AddExtraTurnControllerEffect {
    BountyTurnEffect() {
        staticText = "If you control a Whale and haven't begun an extra turn this game, take an extra turn after this one";
    }
    private BountyTurnEffect(BountyTurnEffect effect) { super(effect); }
    @Override
    public BountyTurnEffect copy() { return new BountyTurnEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        BountyTurnWatcher history = game.getState().getWatcher(BountyTurnWatcher.class);
        UUID id = source.getControllerId();
        if (history == null || history.begun.contains(id)) return false;
        for (mage.game.permanent.Permanent p : game.getBattlefield().getAllActivePermanents(id)) {
            if (p.hasSubtype(SubType.WHALE, game)) return super.apply(game, source);
        }
        return false;
    }
}
