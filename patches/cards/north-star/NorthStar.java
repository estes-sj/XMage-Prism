package mage.cards.n;

import mage.abilities.Ability;
import mage.abilities.SpellAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.AsThoughEffectImpl;
import mage.abilities.effects.AsThoughManaEffect;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.AsThoughEffectType;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.ManaType;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.game.Game;
import mage.players.ManaPoolItem;
import mage.watchers.common.CastSpellLastTurnWatcher;

import java.util.UUID;

/**
 * Analogs: Chromatic Orrery (spend mana as any type), Mycosynth Lattice. "For one spell" is the first spell the
 * player casts after the ability resolves: the effect remembers how many spells they had cast and stops applying
 * as soon as that count grows (the watcher counts a spell when it is cast, after its costs are paid).
 */
public final class NorthStar extends CardImpl {

    public NorthStar(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{4}");

        // {4}, {T}: For one spell this turn, you may spend mana as though it were mana of any type to pay that spell's mana cost.
        // (Additional costs are still paid normally.)
        Ability ability = new SimpleActivatedAbility(new NorthStarEffect(), new ManaCostsImpl<>("{4}"));
        ability.addCost(new TapSourceCost());
        this.addAbility(ability);
    }

    private NorthStar(final NorthStar card) {
        super(card);
    }

    @Override
    public NorthStar copy() {
        return new NorthStar(this);
    }
}

class NorthStarEffect extends OneShotEffect {

    NorthStarEffect() {
        super(Outcome.Benefit);
        staticText = "for one spell this turn, you may spend mana as though it were mana of any type to pay that spell's mana cost. "
                + "<i>(Additional costs are still paid normally.)</i>";
    }

    private NorthStarEffect(final NorthStarEffect effect) {
        super(effect);
    }

    @Override
    public NorthStarEffect copy() {
        return new NorthStarEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        CastSpellLastTurnWatcher watcher = game.getState().getWatcher(CastSpellLastTurnWatcher.class);
        int cast = watcher == null ? 0 : watcher.getAmountOfSpellsPlayerCastOnCurrentTurn(source.getControllerId());
        game.addEffect(new NorthStarSpendEffect(cast), source);
        return true;
    }
}

class NorthStarSpendEffect extends AsThoughEffectImpl implements AsThoughManaEffect {

    private final int spellsCastBefore;

    NorthStarSpendEffect(int spellsCastBefore) {
        super(AsThoughEffectType.SPEND_OTHER_MANA, Duration.EndOfTurn, Outcome.Benefit);
        this.spellsCastBefore = spellsCastBefore;
    }

    private NorthStarSpendEffect(final NorthStarSpendEffect effect) {
        super(effect);
        this.spellsCastBefore = effect.spellsCastBefore;
    }

    @Override
    public NorthStarSpendEffect copy() {
        return new NorthStarSpendEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return true;
    }

    @Override
    public boolean applies(UUID objectId, Ability source, UUID affectedControllerId, Game game) {
        return false; // needs the paid ability, see below
    }

    @Override
    public boolean applies(UUID objectId, Ability affectedAbility, Ability source, Game game, UUID playerId) {
        if (!(affectedAbility instanceof SpellAbility) || !source.isControlledBy(playerId)) {
            return false;
        }
        CastSpellLastTurnWatcher watcher = game.getState().getWatcher(CastSpellLastTurnWatcher.class);
        return watcher != null && watcher.getAmountOfSpellsPlayerCastOnCurrentTurn(playerId) == spellsCastBefore;
    }

    @Override
    public ManaType getAsThoughManaType(ManaType manaType, ManaPoolItem mana, UUID affectedControllerId, Ability source, Game game) {
        return mana.getFirstAvailable();
    }
}
