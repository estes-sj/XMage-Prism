package mage.cards.r;

import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.dynamicvalue.common.GetXValue;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.filter.Filter;
import mage.filter.FilterPlayer;
import mage.filter.predicate.Predicate;
import mage.game.Game;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.players.Player;
import mage.target.Target;
import mage.target.TargetPlayer;
import mage.target.TargetSpell;
import mage.target.targetadjustment.GenericTargetAdjuster;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Like Spell Blast, the X is announced first and then narrows the target spell: its mana value is half of X.
 */
public final class ReflectingMirror extends CardImpl {

    public ReflectingMirror(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{4}");

        // {X}, {T}: Change the target of target spell with a single target if that target is you. The new target must be a player. X is twice the mana value of that spell.
        Ability ability = new SimpleActivatedAbility(new ReflectingMirrorEffect(), new ManaCostsImpl<>("{X}"));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetSpell());
        ability.setTargetAdjuster(new ReflectingMirrorAdjuster());
        this.addAbility(ability);
    }

    private ReflectingMirror(final ReflectingMirror card) {
        super(card);
    }

    @Override
    public ReflectingMirror copy() {
        return new ReflectingMirror(this);
    }
}

class ReflectingMirrorAdjuster extends GenericTargetAdjuster {

    @Override
    public void adjustTargets(Ability ability, Game game) {
        Target newTarget = blueprintTarget.copy();
        int x = GetXValue.instance.calculate(game, ability, ability.getEffects().get(0));
        Filter<MageObject> filter = newTarget.getFilter();
        filter.add(new ReflectingMirrorSpellPredicate(ability.getControllerId(), x));
        newTarget.withTargetName("spell with a single target, that target is you, and mana value " + x + "/2");
        ability.getTargets().clear();
        ability.addTarget(newTarget);
    }
}

class ReflectingMirrorSpellPredicate implements Predicate<MageObject> {

    private final UUID controllerId;
    private final int x;

    ReflectingMirrorSpellPredicate(UUID controllerId, int x) {
        this.controllerId = controllerId;
        this.x = x;
    }

    @Override
    public boolean apply(MageObject input, Game game) {
        if (input.getManaValue() * 2 != x) {
            return false;
        }
        StackObject stackObject = game.getStack().getStackObject(input.getId());
        if (stackObject == null) {
            return false;
        }
        List<UUID> targets = new ArrayList<>();
        for (UUID modeId : stackObject.getStackAbility().getModes().getSelectedModes()) {
            for (Target target : stackObject.getStackAbility().getModes().get(modeId).getTargets()) {
                targets.addAll(target.getTargets());
            }
        }
        return targets.size() == 1 && targets.get(0).equals(controllerId);
    }
}

class ReflectingMirrorEffect extends OneShotEffect {

    ReflectingMirrorEffect() {
        super(Outcome.Benefit);
        staticText = "change the target of target spell with a single target if that target is you. "
                + "The new target must be a player. X is twice the mana value of that spell";
    }

    private ReflectingMirrorEffect(final ReflectingMirrorEffect effect) {
        super(effect);
    }

    @Override
    public ReflectingMirrorEffect copy() {
        return new ReflectingMirrorEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Spell spell = game.getStack().getSpell(getTargetPointer().getFirst(game, source));
        if (controller == null || spell == null) {
            return false;
        }
        Ability spellAbility = spell.getSpellAbility();
        Target spellTarget = null;
        for (UUID modeId : spellAbility.getModes().getSelectedModes()) {
            for (Target target : spellAbility.getModes().get(modeId).getTargets()) {
                if (!target.getTargets().isEmpty()) {
                    if (spellTarget != null) {
                        return false; // more than one target
                    }
                    spellTarget = target;
                }
            }
        }
        if (spellTarget == null || spellTarget.getTargets().size() != 1) {
            return false;
        }
        UUID oldTarget = spellTarget.getFirstTarget();
        Set<UUID> options = new HashSet<>();
        for (Player player : game.getPlayers().values()) {
            if (!player.getId().equals(oldTarget)
                    && player.isInGame()
                    && spellTarget.canTarget(spell.getControllerId(), player.getId(), spellAbility, game)) {
                options.add(player.getId());
            }
        }
        if (options.isEmpty()) {
            return false;
        }
        UUID newTarget;
        if (options.size() == 1) {
            newTarget = options.iterator().next();
        } else {
            FilterPlayer filter = new FilterPlayer("player to be the new target");
            filter.add(new ReflectingMirrorPlayerPredicate(options));
            TargetPlayer chooser = new TargetPlayer(1, 1, true, filter);
            if (!controller.chooseTarget(Outcome.Benefit, chooser, source, game)) {
                return false;
            }
            newTarget = chooser.getFirstTarget();
        }
        spellTarget.clearChosen();
        spellTarget.addTarget(newTarget, spellAbility, game);
        game.informPlayers(spell.getLogName() + " now targets " + game.getPlayer(newTarget).getLogName());
        return true;
    }
}

class ReflectingMirrorPlayerPredicate implements Predicate<Player> {

    private final Set<UUID> ids;

    ReflectingMirrorPlayerPredicate(Set<UUID> ids) {
        this.ids = new HashSet<>(ids);
    }

    @Override
    public boolean apply(Player input, Game game) {
        return ids.contains(input.getId());
    }
}
