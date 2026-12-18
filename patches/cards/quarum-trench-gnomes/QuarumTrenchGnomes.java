package mage.cards.q;

import mage.Mana;
import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.filter.common.FilterLandPermanent;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.events.ManaEvent;
import mage.game.events.TappedForManaEvent;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;

/**
 * Analogs: Ritual of Subdual and Contamination (rewrite the mana of TAPPED_FOR_MANA), Duration.Custom effects
 * that name one permanent through a FixedTarget and last for the rest of the game.
 */
public final class QuarumTrenchGnomes extends CardImpl {

    public QuarumTrenchGnomes(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{3}{R}");
        this.subtype.add(SubType.GNOME);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);

        // {T}: If target Plains is tapped for mana, it produces colorless mana instead of white mana. (This effect lasts indefinitely.)
        Ability ability = new SimpleActivatedAbility(new QuarumTrenchGnomesEffect(), new TapSourceCost());
        ability.addTarget(new TargetPermanent(new FilterLandPermanent(SubType.PLAINS, "Plains")));
        this.addAbility(ability);
    }

    private QuarumTrenchGnomes(final QuarumTrenchGnomes card) {
        super(card);
    }

    @Override
    public QuarumTrenchGnomes copy() {
        return new QuarumTrenchGnomes(this);
    }
}

class QuarumTrenchGnomesEffect extends OneShotEffect {

    QuarumTrenchGnomesEffect() {
        super(Outcome.Detriment);
        staticText = "If target Plains is tapped for mana, it produces colorless mana instead of white mana. "
                + "<i>(This effect lasts indefinitely.)</i>";
    }

    private QuarumTrenchGnomesEffect(final QuarumTrenchGnomesEffect effect) {
        super(effect);
    }

    @Override
    public QuarumTrenchGnomesEffect copy() {
        return new QuarumTrenchGnomesEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent plains = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (plains == null) {
            return false;
        }
        QuarumTrenchGnomesReplacementEffect effect = new QuarumTrenchGnomesReplacementEffect();
        effect.setTargetPointer(new FixedTarget(plains, game));
        game.addEffect(effect, source);
        return true;
    }
}

class QuarumTrenchGnomesReplacementEffect extends ReplacementEffectImpl {

    QuarumTrenchGnomesReplacementEffect() {
        super(Duration.Custom, Outcome.Detriment);
        staticText = "If target Plains is tapped for mana, it produces colorless mana instead of white mana";
    }

    private QuarumTrenchGnomesReplacementEffect(final QuarumTrenchGnomesReplacementEffect effect) {
        super(effect);
    }

    @Override
    public QuarumTrenchGnomesReplacementEffect copy() {
        return new QuarumTrenchGnomesReplacementEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.TAPPED_FOR_MANA;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        Permanent permanent = ((TappedForManaEvent) event).getPermanent();
        return permanent != null && getTargetPointer().getTargets(game, source).contains(permanent.getId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        // only white is replaced: a Plains that makes mana of another color keeps it
        Mana mana = ((ManaEvent) event).getMana();
        mana.setColorless(mana.getColorless() + mana.getWhite());
        mana.setWhite(0);
        return false;
    }
}
