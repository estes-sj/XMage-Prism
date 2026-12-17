package mage.cards.e;

import java.util.*;
import mage.util.functions.CopyApplier;
import mage.game.permanent.PermanentCard;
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

public final class EzriDaxNewlyJoined extends CardImpl {
    public EzriDaxNewlyJoined(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.TRILL);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // Flash
        this.addAbility(FlashAbility.getInstance());
        // You may have Ezri Dax enter as a copy of any creature card in your graveyard that was put there from the battlefield this turn,
        // except her name is Ezri Dax, Newly Joined and she's a legendary Trill in addition to her other types.
        this.addAbility(new EntersBattlefieldAbility(new EzriDaxNewlyJoinedEffect(), true), new EzriDaxNewlyJoinedWatcher());
    }

    private EzriDaxNewlyJoined(EzriDaxNewlyJoined card) { super(card); }
    @Override
    public EzriDaxNewlyJoined copy() { return new EzriDaxNewlyJoined(this); }
}

class EzriDaxNewlyJoinedWatcher extends Watcher {
    private final Map<UUID, Integer> fromBattlefield = new HashMap<>();
    EzriDaxNewlyJoinedWatcher() { super(WatcherScope.GAME); }
    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.ZONE_CHANGE) return;
        ZoneChangeEvent zEvent = (ZoneChangeEvent) event;
        if (zEvent.getFromZone() == Zone.BATTLEFIELD && zEvent.getToZone() == Zone.GRAVEYARD) {
            Card card = game.getCard(zEvent.getTargetId());
            if (card != null) fromBattlefield.put(card.getId(), card.getZoneChangeCounter(game));
        }
    }
    boolean wasPutThere(Card card, Game game) {
        Integer zcc = fromBattlefield.get(card.getId());
        return zcc != null && zcc == card.getZoneChangeCounter(game);
    }
    @Override
    public void reset() { super.reset(); fromBattlefield.clear(); }
}

class EzriDaxNewlyJoinedEffect extends OneShotEffect {
    EzriDaxNewlyJoinedEffect() {
        super(Outcome.Copy);
        staticText = "as a copy of any creature card in your graveyard that was put there from the battlefield this turn, "
                + "except her name is Ezri Dax, Newly Joined and she's a legendary Trill in addition to her other types";
    }
    private EzriDaxNewlyJoinedEffect(EzriDaxNewlyJoinedEffect effect) { super(effect); }
    @Override
    public EzriDaxNewlyJoinedEffect copy() { return new EzriDaxNewlyJoinedEffect(this); }
    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        EzriDaxNewlyJoinedWatcher watcher = game.getState().getWatcher(EzriDaxNewlyJoinedWatcher.class);
        if (player == null || watcher == null) return false;
        Cards options = new CardsImpl();
        for (Card card : player.getGraveyard().getCards(StaticFilters.FILTER_CARD_CREATURE, game)) {
            if (watcher.wasPutThere(card, game)) options.add(card);
        }
        if (options.isEmpty()) return false;
        TargetCard target = new TargetCard(1, 1, Zone.GRAVEYARD, StaticFilters.FILTER_CARD_CREATURE);
        target.withNotTarget(true);
        if (!player.choose(Outcome.Copy, options, target, source, game)) return false;
        Card copyFrom = game.getCard(target.getFirstTarget());
        if (copyFrom == null) return false;
        Permanent blueprint = new PermanentCard(CardUtil.getDefaultCardSideForBattlefield(game, copyFrom), source.getControllerId(), game);
        blueprint.assignNewId();
        new EzriDaxNewlyJoinedApplier().apply(game, blueprint, source, source.getSourceId());
        game.addEffect(new CopyEffect(Duration.Custom, blueprint, source.getSourceId()), source);
        return true;
    }
}

class EzriDaxNewlyJoinedApplier extends CopyApplier {
    @Override
    public boolean apply(Game game, MageObject blueprint, Ability source, UUID targetObjectId) {
        blueprint.setName("Ezri Dax, Newly Joined");
        blueprint.addSuperType(SuperType.LEGENDARY);
        blueprint.addSubType(SubType.TRILL);
        return true;
    }
}
