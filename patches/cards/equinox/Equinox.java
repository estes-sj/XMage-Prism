package mage.cards.e;

import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.effects.Effect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.AttachEffect;
import mage.abilities.effects.common.DestroyAllEffect;
import mage.abilities.effects.common.DestroyTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilityAttachedEffect;
import mage.abilities.keyword.EnchantAbility;
import mage.abilities.keyword.IndestructibleAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.AttachmentType;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.filter.FilterPermanent;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.stack.Spell;
import mage.target.TargetPermanent;
import mage.target.TargetSpell;
import mage.target.common.TargetLandPermanent;

import java.lang.reflect.Field;
import java.util.UUID;

/**
 * Analogs: Caustic Tar (Aura that gives a land a tap ability), Spell Pierce-style conditional counters.
 * The spell is judged by its own effects when the ability resolves: a destroy effect that targets a land you
 * control, or a "destroy all" whose filter takes one. Indirect destruction (sacrifice, damage, choices) is not counted.
 * shortcut: DestroyAllEffect keeps its filter private, so it is read by reflection; a getter upstream would replace it.
 */
public final class Equinox extends CardImpl {

    public Equinox(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{W}");
        this.subtype.add(SubType.AURA);

        // Enchant land
        TargetPermanent auraTarget = new TargetLandPermanent();
        this.getSpellAbility().addTarget(auraTarget);
        this.getSpellAbility().addEffect(new AttachEffect(Outcome.AddAbility));
        this.addAbility(new EnchantAbility(auraTarget));

        // Enchanted land has "{T}: Counter target spell if it would destroy a land you control."
        Ability gained = new SimpleActivatedAbility(new EquinoxEffect(), new TapSourceCost());
        gained.addTarget(new TargetSpell());
        this.addAbility(new SimpleStaticAbility(new GainAbilityAttachedEffect(gained, AttachmentType.AURA,
                Duration.WhileOnBattlefield,
                "Enchanted land has \"{T}: Counter target spell if it would destroy a land you control.\"")));
    }

    private Equinox(final Equinox card) {
        super(card);
    }

    @Override
    public Equinox copy() {
        return new Equinox(this);
    }
}

class EquinoxEffect extends OneShotEffect {

    EquinoxEffect() {
        super(Outcome.Detriment);
        staticText = "Counter target spell if it would destroy a land you control";
    }

    private EquinoxEffect(final EquinoxEffect effect) {
        super(effect);
    }

    @Override
    public EquinoxEffect copy() {
        return new EquinoxEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Spell spell = game.getStack().getSpell(getTargetPointer().getFirst(game, source));
        if (spell == null || !wouldDestroyLand(spell, source.getControllerId(), game)) {
            return false;
        }
        return game.getStack().counter(spell.getId(), source, game);
    }

    private static boolean wouldDestroyLand(Spell spell, UUID playerId, Game game) {
        Ability ability = spell.getSpellAbility();
        for (Effect effect : ability.getEffects()) {
            if (effect instanceof DestroyTargetEffect) {
                for (UUID id : effect.getTargetPointer().getTargets(game, ability)) {
                    if (isDestroyableLand(game.getPermanent(id), playerId, game)) {
                        return true;
                    }
                }
            } else if (effect instanceof DestroyAllEffect) {
                FilterPermanent filter = filterOf((DestroyAllEffect) effect);
                if (filter == null) {
                    continue;
                }
                for (Permanent permanent : game.getBattlefield().getActivePermanents(filter, spell.getControllerId(), ability, game)) {
                    if (isDestroyableLand(permanent, playerId, game)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private static boolean isDestroyableLand(Permanent permanent, UUID playerId, Game game) {
        return permanent != null
                && permanent.isLand(game)
                && permanent.isControlledBy(playerId)
                && permanent.isPhasedIn()
                && !permanent.getAbilities(game).containsKey(IndestructibleAbility.getInstance().getId());
    }

    private static FilterPermanent filterOf(DestroyAllEffect effect) {
        try {
            Field field = DestroyAllEffect.class.getDeclaredField("filter");
            field.setAccessible(true);
            return (FilterPermanent) field.get(effect);
        } catch (ReflectiveOperationException e) {
            return null;
        }
    }
}
