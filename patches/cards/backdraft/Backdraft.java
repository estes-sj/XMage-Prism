package mage.cards.b;

import mage.MageObjectReference;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.choices.Choice;
import mage.choices.ChoiceImpl;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.WatcherScope;
import mage.filter.FilterPlayer;
import mage.filter.predicate.Predicate;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.stack.Spell;
import mage.players.Player;
import mage.target.TargetPlayer;
import mage.watchers.Watcher;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

public final class Backdraft extends CardImpl {

    public Backdraft(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{R}");

        // Choose a player who cast one or more sorcery spells this turn. Backdraft deals damage to that player equal to half the damage dealt by one of those sorcery spells this turn, rounded down.
        this.getSpellAbility().addEffect(new BackdraftEffect());
        this.getSpellAbility().addWatcher(new BackdraftWatcher());
    }

    private Backdraft(final Backdraft card) {
        super(card);
    }

    @Override
    public Backdraft copy() {
        return new Backdraft(this);
    }
}

/**
 * Remembers each sorcery spell cast this turn (not copies), who cast it and how much damage it has dealt.
 */
class BackdraftWatcher extends Watcher {

    private final Map<MageObjectReference, UUID> casters = new HashMap<>();
    private final Map<MageObjectReference, String> names = new HashMap<>();
    private final Map<MageObjectReference, Integer> damage = new HashMap<>();

    BackdraftWatcher() {
        super(WatcherScope.GAME);
    }

    @Override
    public void watch(GameEvent event, Game game) {
        switch (event.getType()) {
            case SPELL_CAST:
                Spell spell = game.getSpell(event.getTargetId());
                if (spell != null && spell.isSorcery(game)) {
                    MageObjectReference mor = new MageObjectReference(spell.getSourceId(), game);
                    casters.put(mor, spell.getControllerId());
                    names.put(mor, spell.getName());
                }
                break;
            case DAMAGED_PERMANENT:
            case DAMAGED_PLAYER:
                MageObjectReference source = new MageObjectReference(event.getSourceId(), game);
                if (casters.containsKey(source)) {
                    damage.merge(source, event.getAmount(), Integer::sum);
                }
                break;
        }
    }

    @Override
    public void reset() {
        super.reset();
        casters.clear();
        names.clear();
        damage.clear();
    }

    /**
     * The sorcery spells a player cast this turn, by name (a repeated name gets a number)
     */
    Map<String, Integer> damageBySorcery(UUID playerId) {
        Map<String, Integer> result = new LinkedHashMap<>();
        for (Map.Entry<MageObjectReference, UUID> entry : casters.entrySet()) {
            if (entry.getValue().equals(playerId)) {
                String name = names.get(entry.getKey());
                String key = name;
                for (int i = 2; result.containsKey(key); i++) {
                    key = name + " (" + i + ")";
                }
                result.put(key, damage.getOrDefault(entry.getKey(), 0));
            }
        }
        return result;
    }

    Set<UUID> casterIds() {
        return new HashSet<>(casters.values());
    }
}

class BackdraftEffect extends OneShotEffect {

    BackdraftEffect() {
        super(Outcome.Damage);
        staticText = "choose a player who cast one or more sorcery spells this turn. {this} deals damage to that player "
                + "equal to half the damage dealt by one of those sorcery spells this turn, rounded down";
    }

    private BackdraftEffect(final BackdraftEffect effect) {
        super(effect);
    }

    @Override
    public BackdraftEffect copy() {
        return new BackdraftEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        BackdraftWatcher watcher = game.getState().getWatcher(BackdraftWatcher.class);
        if (controller == null || watcher == null) {
            return false;
        }
        Set<UUID> candidates = new LinkedHashSet<>();
        for (UUID id : game.getState().getPlayersInRange(controller.getId(), game)) {
            Player player = game.getPlayer(id);
            if (player != null && player.isInGame() && watcher.casterIds().contains(id)) {
                candidates.add(id);
            }
        }
        if (candidates.isEmpty()) {
            return false;
        }
        UUID chosenId;
        if (candidates.size() == 1) {
            chosenId = candidates.iterator().next();
        } else {
            FilterPlayer filter = new FilterPlayer("player who cast a sorcery spell this turn");
            filter.add(new BackdraftPlayerPredicate(candidates));
            TargetPlayer target = new TargetPlayer(1, 1, true, filter);
            if (!controller.chooseTarget(Outcome.Damage, target, source, game)) {
                return false;
            }
            chosenId = target.getFirstTarget();
        }
        Player chosen = game.getPlayer(chosenId);
        Map<String, Integer> sorceries = watcher.damageBySorcery(chosenId);
        if (chosen == null || sorceries.isEmpty()) {
            return false;
        }
        int dealt;
        if (sorceries.size() == 1) {
            dealt = sorceries.values().iterator().next();
        } else {
            Choice choice = new ChoiceImpl(true);
            choice.setMessage("Choose one of " + chosen.getName() + "'s sorcery spells");
            choice.setChoices(new LinkedHashSet<>(sorceries.keySet()));
            if (!controller.choose(Outcome.Damage, choice, game) || !sorceries.containsKey(choice.getChoice())) {
                return false;
            }
            dealt = sorceries.get(choice.getChoice());
        }
        chosen.damage(dealt / 2, source.getSourceId(), source, game);
        return true;
    }
}

class BackdraftPlayerPredicate implements Predicate<Player> {

    private final Set<UUID> ids;

    BackdraftPlayerPredicate(Set<UUID> ids) {
        this.ids = new HashSet<>(ids);
    }

    @Override
    public boolean apply(Player input, Game game) {
        return ids.contains(input.getId());
    }
}
