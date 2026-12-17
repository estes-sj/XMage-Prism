package mage.cards.u;

import mage.Mana;
import mage.abilities.Ability;
import mage.abilities.common.SpellCastControllerTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.stack.Spell;
import mage.players.Player;

import java.util.UUID;

/**
 * Modeled on Aetherflux Conduit (mana spent on the cast spell via "spellCast").
 *
 * @author Prism
 */
public final class UncoverTheMoonLetters extends CardImpl {

    public UncoverTheMoonLetters(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{3}{U}");

        // Whenever you cast a noncreature spell, you may draw X cards, where X is the amount of mana spent to cast that spell. If you do, discard two cards.
        this.addAbility(new SpellCastControllerTriggeredAbility(
                new UncoverTheMoonLettersEffect(), StaticFilters.FILTER_SPELL_A_NON_CREATURE, true));
    }

    private UncoverTheMoonLetters(final UncoverTheMoonLetters card) {
        super(card);
    }

    @Override
    public UncoverTheMoonLetters copy() {
        return new UncoverTheMoonLetters(this);
    }
}

class UncoverTheMoonLettersEffect extends OneShotEffect {

    UncoverTheMoonLettersEffect() {
        super(Outcome.DrawCard);
        staticText = "draw X cards, where X is the amount of mana spent to cast that spell. If you do, discard two cards";
    }

    private UncoverTheMoonLettersEffect(final UncoverTheMoonLettersEffect effect) {
        super(effect);
    }

    @Override
    public UncoverTheMoonLettersEffect copy() {
        return new UncoverTheMoonLettersEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Spell spell = (Spell) getValue("spellCast");
        if (controller == null || spell == null) {
            return false;
        }
        Mana spent = spell.getStackAbility().getManaCostsToPay().getUsedManaToPay();
        int x = spent.count();
        // shortcut: drawing zero cards (a free spell) counts as not drawing, so no discard
        if (x > 0 && controller.drawCards(x, source, game) > 0) {
            controller.discard(2, false, false, source, game);
        }
        return true;
    }
}
