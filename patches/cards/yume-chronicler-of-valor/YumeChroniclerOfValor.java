package mage.cards.y;

import mage.game.Controllable;
import mage.MageObject;
import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.AssistAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.CommanderCardType;
import mage.constants.Duration;
import mage.constants.Layer;
import mage.constants.Outcome;
import mage.constants.SubLayer;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.constants.WatcherScope;
import mage.constants.Zone;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.events.ManaPaidEvent;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.players.Player;
import mage.watchers.Watcher;
import mage.watchers.common.SpellsCastWatcher;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * @author Prism
 */
public final class YumeChroniclerOfValor extends CardImpl {

    public YumeChroniclerOfValor(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{W}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.DRUID);
        this.power = new MageInt(1);
        this.toughness = new MageInt(2);

        // The first spell you cast during each of your turns has assist.
        this.addAbility(new SimpleStaticAbility(new YumeChroniclerOfValorGrantEffect()), new YumeChroniclerOfValorWatcher());

        // When you cast that spell, if another player spent mana to cast it, you and that player each draw a card.
        this.addAbility(new YumeChroniclerOfValorTriggeredAbility());
    }

    private YumeChroniclerOfValor(final YumeChroniclerOfValor card) {
        super(card);
    }

    @Override
    public YumeChroniclerOfValor copy() {
        return new YumeChroniclerOfValor(this);
    }
}

class YumeChroniclerOfValorGrantEffect extends ContinuousEffectImpl {

    YumeChroniclerOfValorGrantEffect() {
        super(Duration.WhileOnBattlefield, Layer.AbilityAddingRemovingEffects_6, SubLayer.NA, Outcome.AddAbility);
        staticText = "the first spell you cast during each of your turns has assist";
    }

    private YumeChroniclerOfValorGrantEffect(final YumeChroniclerOfValorGrantEffect effect) {
        super(effect);
    }

    @Override
    public YumeChroniclerOfValorGrantEffect copy() {
        return new YumeChroniclerOfValorGrantEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        SpellsCastWatcher watcher = game.getState().getWatcher(SpellsCastWatcher.class);
        // assist is only used while paying, which happens before the spell counts as cast
        if (player == null || watcher == null
                || !game.isActivePlayer(player.getId())
                || watcher.getCount(player.getId()) > 0) {
            return false;
        }
        Ability assist = new AssistAbility();
        for (Card card : game.getExile().getCardsInRange(game, player.getId())) {
            game.getState().addOtherAbility(card, assist);
        }
        for (Card card : player.getLibrary().getCards(game)) {
            game.getState().addOtherAbility(card, assist);
        }
        for (Card card : player.getHand().getCards(game)) {
            game.getState().addOtherAbility(card, assist);
        }
        for (Card card : player.getGraveyard().getCards(game)) {
            game.getState().addOtherAbility(card, assist);
        }
        // commanders must be playable with assist before they are cast
        game.getCommanderCardsFromCommandZone(player, CommanderCardType.ANY)
                .forEach(card -> game.getState().addOtherAbility(card, assist));
        for (StackObject stackObject : game.getStack()) {
            if (!(stackObject instanceof Spell) || !stackObject.isControlledBy(player.getId())) {
                continue;
            }
            Card card = game.getCard(stackObject.getSourceId());
            if (card != null) {
                game.getState().addOtherAbility(card, assist);
            }
        }
        return true;
    }
}

/**
 * Assist does not record who helped, so remember whose mana (other than the caster's) paid for each spell.
 */
class YumeChroniclerOfValorWatcher extends Watcher {

    private final Map<UUID, Set<UUID>> helpers = new HashMap<>();

    YumeChroniclerOfValorWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        if (event.getType() != GameEvent.EventType.MANA_PAID) {
            return;
        }
        // the mana's source as it was when it made the mana: a Lotus Petal is gone by the time its mana is spent
        MageObject sourceObject = ((ManaPaidEvent) event).getSourceObject();
        UUID payer = sourceObject instanceof Controllable
                ? ((Controllable) sourceObject).getControllerId()
                : game.getControllerId(((ManaPaidEvent) event).getSourceId());
        if (payer != null && !payer.equals(event.getPlayerId())) {
            helpers.computeIfAbsent(event.getTargetId(), x -> new HashSet<>()).add(payer);
        }
    }

    @Override
    public void reset() {
        super.reset();
        helpers.clear();
    }

    static Set<UUID> getHelpers(Game game, UUID spellAbilityId) {
        YumeChroniclerOfValorWatcher watcher = game.getState().getWatcher(YumeChroniclerOfValorWatcher.class);
        if (watcher == null) {
            return new HashSet<>();
        }
        return new HashSet<>(watcher.helpers.getOrDefault(spellAbilityId, new HashSet<>()));
    }
}

class YumeChroniclerOfValorTriggeredAbility extends TriggeredAbilityImpl {

    YumeChroniclerOfValorTriggeredAbility() {
        super(Zone.BATTLEFIELD, new YumeChroniclerOfValorDrawEffect());
        setTriggerPhrase("When you cast that spell, if another player spent mana to cast it, ");
    }

    private YumeChroniclerOfValorTriggeredAbility(final YumeChroniclerOfValorTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public YumeChroniclerOfValorTriggeredAbility copy() {
        return new YumeChroniclerOfValorTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.SPELL_CAST;
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        if (!isControlledBy(event.getPlayerId()) || !game.isActivePlayer(getControllerId())) {
            return false;
        }
        SpellsCastWatcher watcher = game.getState().getWatcher(SpellsCastWatcher.class);
        Spell spell = game.getStack().getSpell(event.getTargetId());
        if (watcher == null || spell == null) {
            return false;
        }
        // the first spell of the turn, whether or not the watcher has already recorded this one
        List<Spell> cast = watcher.getSpellsCastThisTurn(getControllerId());
        if (!cast.isEmpty() && !cast.get(0).getId().equals(spell.getId())) {
            return false;
        }
        Set<UUID> helpers = YumeChroniclerOfValorWatcher.getHelpers(game, spell.getSpellAbility().getId());
        if (helpers.isEmpty()) {
            return false;
        }
        this.getEffects().setValue("helpers", helpers);
        return true;
    }
}

class YumeChroniclerOfValorDrawEffect extends OneShotEffect {

    YumeChroniclerOfValorDrawEffect() {
        super(Outcome.DrawCard);
        staticText = "you and that player each draw a card";
    }

    private YumeChroniclerOfValorDrawEffect(final YumeChroniclerOfValorDrawEffect effect) {
        super(effect);
    }

    @Override
    public YumeChroniclerOfValorDrawEffect copy() {
        return new YumeChroniclerOfValorDrawEffect(this);
    }

    @Override
    @SuppressWarnings("unchecked")
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        controller.drawCards(1, source, game);
        Object helpers = getValue("helpers");
        if (helpers instanceof Set) {
            for (UUID helperId : (Set<UUID>) helpers) {
                Player helper = game.getPlayer(helperId);
                if (helper != null) {
                    helper.drawCards(1, source, game);
                }
            }
        }
        return true;
    }
}
