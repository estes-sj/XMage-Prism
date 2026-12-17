package mage.cards.f;

import mage.ObjectColor;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.stack.Spell;
import mage.players.Player;
import mage.watchers.common.SpellsCastWatcher;

import java.util.UUID;

/**
 * Modeled on World War Hulk (spells cast this turn via SpellsCastWatcher) and shared color counting (ObjectColor).
 *
 * @author Prism
 */
public final class FirstFamily extends CardImpl {

    public FirstFamily(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{2}{G}{U}");

        // You draw X cards and gain X life, where X is the number of colors among permanents you control and spells you've cast this turn.
        this.getSpellAbility().addEffect(new FirstFamilyEffect());
    }

    private FirstFamily(final FirstFamily card) {
        super(card);
    }

    @Override
    public FirstFamily copy() {
        return new FirstFamily(this);
    }
}

class FirstFamilyEffect extends OneShotEffect {

    FirstFamilyEffect() {
        super(Outcome.DrawCard);
        staticText = "you draw X cards and gain X life, where X is the number of colors "
                + "among permanents you control and spells you've cast this turn";
    }

    private FirstFamilyEffect(final FirstFamilyEffect effect) {
        super(effect);
    }

    @Override
    public FirstFamilyEffect copy() {
        return new FirstFamilyEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) {
            return false;
        }
        ObjectColor colors = new ObjectColor();
        for (Permanent permanent : game.getBattlefield().getActivePermanents(
                StaticFilters.FILTER_CONTROLLED_PERMANENT, source.getControllerId(), source, game)) {
            colors.addColor(permanent.getColor(game));
        }
        SpellsCastWatcher watcher = game.getState().getWatcher(SpellsCastWatcher.class);
        if (watcher != null) {
            for (Spell spell : watcher.getSpellsCastThisTurn(source.getControllerId())) {
                colors.addColor(spell.getColor(game));
            }
        }
        int x = colors.getColorCount();
        if (x > 0) {
            player.drawCards(x, source, game);
            player.gainLife(x, game, source);
        }
        return true;
    }
}
