package mage.cards.m;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.UntapAllControllerEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.combat.Combat;
import mage.game.stack.Spell;
import mage.players.Player;

public final class MercifulMandate extends CardImpl {
    public MercifulMandate(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{W}");
        // Untap all creatures you control. If it's a combat phase, you may end the combat phase.
        this.getSpellAbility().addEffect(new UntapAllControllerEffect(StaticFilters.FILTER_CONTROLLED_CREATURES, "untap all creatures you control"));
        this.getSpellAbility().addEffect(new MercifulMandateEffect());
    }

    private MercifulMandate(MercifulMandate card) { super(card); }
    @Override
    public MercifulMandate copy() { return new MercifulMandate(this); }
}

class MercifulMandateEffect extends OneShotEffect {
    MercifulMandateEffect() {
        super(Outcome.Benefit);
        staticText = "If it's a combat phase, you may end the combat phase. <i>(Remove all attackers and blockers from combat. "
                + "Exile all spells and abilities from the stack, including this spell.)</i>";
    }
    private MercifulMandateEffect(MercifulMandateEffect effect) { super(effect); }
    @Override
    public MercifulMandateEffect copy() { return new MercifulMandateEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || game.getPhase() == null || game.getPhase().getType() != TurnPhase.COMBAT
                || !player.chooseUse(Outcome.Benefit, "End the combat phase?", source, game)) return false;
        Combat combat = game.getCombat();
        Set<UUID> attackerIds = combat.getAttackers();
        Set<UUID> blockerIds = combat.getBlockers();
        Stream.concat(blockerIds.stream(), attackerIds.stream())
                .map(game::getPermanent)
                .filter(p -> p != null)
                .forEach(p -> p.removeFromCombat(game));
        combat.endCombat(game);
        game.getStack().stream()
                .filter(Spell.class::isInstance)
                .forEach(stackObject -> ((Spell) stackObject).moveToExile(null, "", null, game));
        game.getStack().stream()
                .filter(Ability.class::isInstance)
                .forEach(stackObject -> game.getStack().remove(stackObject, game));
        return true;
    }
}
