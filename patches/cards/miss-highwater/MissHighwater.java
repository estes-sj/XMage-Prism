package mage.cards.m;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.DelayedTriggeredAbility;
import mage.abilities.common.DealsCombatDamageToAPlayerTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CreateTokenCopyTargetEffect;
import mage.abilities.keyword.MenaceAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.counters.Counter;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.players.Player;

import java.util.UUID;

/**
 * @author Prism
 */
public final class MissHighwater extends CardImpl {

    static final String CONTRACT = "contract";

    public MissHighwater(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{B}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.DEMON);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(5);
        this.toughness = new MageInt(3);

        // Menace
        this.addAbility(new MenaceAbility(false));

        // Whenever Miss Highwater deals combat damage to a player who doesn't have a contract counter, they may discard their hand. If they do, they draw seven cards and get a contract counter. For as long as they have a contract counter, when they lose the game, for each artifact and creature they controlled, create a token that's a copy of it.
        this.addAbility(new MissHighwaterTriggeredAbility());
    }

    private MissHighwater(final MissHighwater card) {
        super(card);
    }

    @Override
    public MissHighwater copy() {
        return new MissHighwater(this);
    }
}

class MissHighwaterTriggeredAbility extends DealsCombatDamageToAPlayerTriggeredAbility {

    MissHighwaterTriggeredAbility() {
        super(new MissHighwaterEffect(), false, true);
        setTriggerPhrase("Whenever {this} deals combat damage to a player who doesn't have a contract counter, ");
    }

    private MissHighwaterTriggeredAbility(final MissHighwaterTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public MissHighwaterTriggeredAbility copy() {
        return new MissHighwaterTriggeredAbility(this);
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        Player player = game.getPlayer(event.getTargetId());
        return player != null && player.getCountersCount(MissHighwater.CONTRACT) == 0 && super.checkTrigger(event, game);
    }
}

class MissHighwaterEffect extends OneShotEffect {

    MissHighwaterEffect() {
        super(Outcome.Benefit);
        staticText = "they may discard their hand. If they do, they draw seven cards and get a contract counter. "
                + "For as long as they have a contract counter, when they lose the game, "
                + "for each artifact and creature they controlled, create a token that's a copy of it";
    }

    private MissHighwaterEffect(final MissHighwaterEffect effect) {
        super(effect);
    }

    @Override
    public MissHighwaterEffect copy() {
        return new MissHighwaterEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (player == null || !player.chooseUse(Outcome.DrawCard, "Discard your hand and draw seven cards?", source, game)) {
            return false;
        }
        player.discard(player.getHand(), false, source, game);
        player.drawCards(7, source, game);
        player.addCounters(new Counter(MissHighwater.CONTRACT), source.getControllerId(), source, game);
        game.addDelayedTriggeredAbility(new MissHighwaterDelayedTriggeredAbility(player.getId()), source);
        return true;
    }
}

class MissHighwaterDelayedTriggeredAbility extends DelayedTriggeredAbility {

    private final UUID playerId;

    MissHighwaterDelayedTriggeredAbility(UUID playerId) {
        super(null, Duration.EndOfGame, false);
        this.playerId = playerId;
    }

    private MissHighwaterDelayedTriggeredAbility(final MissHighwaterDelayedTriggeredAbility ability) {
        super(ability);
        this.playerId = ability.playerId;
    }

    @Override
    public MissHighwaterDelayedTriggeredAbility copy() {
        return new MissHighwaterDelayedTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.LOST;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        Player player = game.getPlayer(playerId);
        if (!playerId.equals(event.getPlayerId()) || player == null
                || player.getCountersCount(MissHighwater.CONTRACT) == 0) {
            return false;
        }
        // their permanents leave the game with them, so copy them while they are still on the battlefield
        getEffects().clear();
        for (Permanent permanent : game.getBattlefield().getAllActivePermanents(
                StaticFilters.FILTER_PERMANENT_ARTIFACT_OR_CREATURE, playerId, game)) {
            getEffects().add(new CreateTokenCopyTargetEffect().setSavedPermanent(permanent.copy()));
        }
        return !getEffects().isEmpty();
    }

    @Override
    public String getRule() {
        return "When that player loses the game, for each artifact and creature they controlled, "
                + "create a token that's a copy of it.";
    }
}
