package mage.cards.s;

import mage.abilities.Ability;
import mage.abilities.effects.common.PreventDamageToTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.stack.StackObject;
import mage.target.Target;
import mage.target.common.TargetCreaturePermanent;

import java.util.UUID;

public final class Silhouette extends CardImpl {

    public Silhouette(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{U}");

        // Choose target creature. If a spell or ability that targets that creature would cause a source to deal damage to that creature this turn, prevent that damage.
        this.getSpellAbility().addEffect(new SilhouetteEffect());
        this.getSpellAbility().addTarget(new TargetCreaturePermanent());
    }

    private Silhouette(final Silhouette card) {
        super(card);
    }

    @Override
    public Silhouette copy() {
        return new Silhouette(this);
    }
}

/**
 * The spell or ability causing the damage is the one resolving, which is the top of the stack. Combat damage has no stack object.
 */
class SilhouetteEffect extends PreventDamageToTargetEffect {

    SilhouetteEffect() {
        super(Duration.EndOfTurn);
        staticText = "choose target creature. If a spell or ability that targets that creature would cause a source "
                + "to deal damage to that creature this turn, prevent that damage";
    }

    private SilhouetteEffect(final SilhouetteEffect effect) {
        super(effect);
    }

    @Override
    public SilhouetteEffect copy() {
        return new SilhouetteEffect(this);
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!super.applies(event, source, game)) {
            return false;
        }
        StackObject resolving = game.getStack().getFirstOrNull();
        if (resolving == null) {
            return false;
        }
        for (UUID modeId : resolving.getStackAbility().getModes().getSelectedModes()) {
            for (Target target : resolving.getStackAbility().getModes().get(modeId).getTargets()) {
                if (target.getTargets().contains(event.getTargetId())) {
                    return true;
                }
            }
        }
        return false;
    }
}
