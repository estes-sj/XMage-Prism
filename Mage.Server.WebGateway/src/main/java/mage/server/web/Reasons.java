package mage.server.web;

import com.fasterxml.jackson.databind.node.ArrayNode;
import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.Mode;
import mage.abilities.Modes;
import mage.abilities.SpellAbility;
import mage.abilities.keyword.FlashAbility;
import mage.cards.Card;
import mage.constants.CardType;
import mage.constants.TurnPhase;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.stack.StackObject;
import mage.players.Player;
import mage.target.Target;
import mage.target.TargetPermanent;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Why something cannot be chosen, in a sentence for the player. The engine only leaves such things out; the reason is
 * worked out here from the same checks it makes, on a copy where a check could change the game.
 */
final class Reasons {

    private Reasons() {
    }

    /** The modes the engine left out of "Choose mode" because they have no legal target: {@code [{text, reason}]}, or null. */
    static ArrayNode modes(Game game, Set<String> offered) {
        StackObject top = game.getStack().getFirstOrNull();
        Ability source = top == null ? null : top.getStackAbility();
        if (source == null || source.getModes().size() < 2) {
            return null;
        }
        Modes modes = source.getModes();
        // the question must be about this very object: at least one of its modes is on offer
        if (modes.keySet().stream().noneMatch(id -> offered.contains(id.toString()))) {
            return null;
        }
        ArrayNode out = Json.MAPPER.createArrayNode();
        MageObject object = game.getObject(source);
        int index = 0;
        for (Mode mode : modes.getAvailableModes(source, game)) {
            index++;
            if (offered.contains(mode.getId().toString()) || modes.getSelectedModes().contains(mode.getId())
                    || mode.getTargets().canChoose(source.getControllerId(), source, game)) {
                continue;
            }
            String text = mode.getEffects().getText(mode);
            if (object != null) {
                text = text.replace("{this}", object.getName());
            }
            text = text.isEmpty() ? "" : Character.toUpperCase(text.charAt(0)) + text.substring(1);
            out.addObject().put("text", index + ". " + text).put("reason", noTarget(mode.getTargets(), source, game));
        }
        return out.isEmpty() ? null : out;
    }

    /** "No legal target", with the permanents that would fit but cannot be targeted. */
    private static String noTarget(Iterable<Target> targets, Ability source, Game game) {
        List<String> refused = new ArrayList<>();
        MageObject object = game.getObject(source);
        for (Target target : targets) {
            if (!(target instanceof TargetPermanent) || target.canChoose(source.getControllerId(), source, game)) {
                continue;
            }
            for (Permanent p : game.getBattlefield().getActivePermanents(source.getControllerId(), game)) {
                if (refused.size() < 2 && ((TargetPermanent) target).getFilter().match(p, source.getControllerId(), source, game)
                        && !p.canBeTargetedBy(object, source.getControllerId(), source, game)) {
                    refused.add(p.getName() + " " + shield(p, game));
                }
            }
        }
        return "No legal target." + (refused.isEmpty() ? "" : " " + String.join(", ", refused) + ".");
    }

    private static String shield(Permanent p, Game game) {
        for (Ability a : p.getAbilities(game)) {
            String rule = a.getRule().toLowerCase(java.util.Locale.ENGLISH);
            if (rule.startsWith("shroud")) return "has shroud";
            if (rule.startsWith("hexproof")) return "has hexproof";
            if (rule.startsWith("protection from")) return "has protection";
        }
        return "cannot be targeted";
    }

    /** Why this card of the player's hand cannot be played now, or null when no simple reason was found. */
    static String unplayable(Game live, UUID playerId, UUID cardId) {
        Game game = live.createSimulationForPlayableCalc();
        Player player = game.getPlayer(playerId);
        Card card = game.getCard(cardId);
        if (player == null || card == null || !player.getHand().contains(cardId)) {
            return null;
        }
        boolean mine = playerId.equals(game.getActivePlayerId());
        boolean main = game.getTurnPhaseType() == TurnPhase.PRECOMBAT_MAIN || game.getTurnPhaseType() == TurnPhase.POSTCOMBAT_MAIN;
        String when = !mine ? "on your own turn" : !main ? "in one of your main phases" : !game.getStack().isEmpty() ? "while nothing is on the stack" : null;
        String name = card.getName();
        if (card.getCardType(game).contains(CardType.LAND)) {
            if (mine && player.getLandsPlayed() >= player.getLandsPerTurn()) {
                return "You already played " + (player.getLandsPerTurn() == 1 ? "a land" : player.getLandsPerTurn() + " lands") + " this turn.";
            }
            return when == null ? null : "You can only play a land " + when + ".";
        }
        SpellAbility spell = card.getSpellAbility();
        if (spell == null) {
            return name + " cannot be cast from your hand.";
        }
        boolean instant = card.getCardType(game).contains(CardType.INSTANT) || card.getAbilities(game).stream().anyMatch(FlashAbility.class::isInstance);
        if (!instant && when != null) {
            return "You can only cast " + name + " " + when + ".";
        }
        if (!spell.canChooseTarget(game, playerId)) {
            return "No legal target for " + name + ".";
        }
        int most = player.getManaAvailable(game).stream().mapToInt(m -> m.count()).max().orElse(0);
        int cost = spell.getManaCosts().manaValue();
        if (most < cost) {
            return name + " costs " + spell.getManaCosts().getText() + ". You can make " + most + " mana now.";
        }
        if (!player.getManaAvailable(game).enough(spell.getManaCosts().getMana())) {
            return name + " costs " + spell.getManaCosts().getText() + ". Your mana does not have the right colours.";
        }
        return null;
    }
}
