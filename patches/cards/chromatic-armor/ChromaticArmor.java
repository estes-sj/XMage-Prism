package mage.cards.c;

import mage.MageObject;
import mage.ObjectColor;
import mage.abilities.Ability;
import mage.abilities.common.AsEntersBattlefieldAbility;
import mage.abilities.common.EntersBattlefieldAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.costs.CostAdjuster;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.PreventionEffectImpl;
import mage.abilities.effects.common.AttachEffect;
import mage.abilities.effects.common.ChooseColorEffect;
import mage.abilities.effects.common.InfoEffect;
import mage.abilities.effects.common.counter.AddCountersSourceEffect;
import mage.abilities.keyword.EnchantAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.counters.Counter;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;
import mage.target.common.TargetCreaturePermanent;

import java.util.UUID;

/**
 * Analogs: Prismatic Ward (prevent damage by sources of the chosen color; ChooseColorEffect keeps only the last
 * choice, which is what "the last chosen color" needs), Bargaining Table (an {X} cost the adjuster fixes).
 */
public final class ChromaticArmor extends CardImpl {

    static final String COUNTER = "sleight";

    public ChromaticArmor(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{1}{W}{U}");
        this.subtype.add(SubType.AURA);

        // Enchant creature
        TargetPermanent auraTarget = new TargetCreaturePermanent();
        this.getSpellAbility().addTarget(auraTarget);
        this.getSpellAbility().addEffect(new AttachEffect(Outcome.Protect));
        this.addAbility(new EnchantAbility(auraTarget));

        // As this Aura enters, choose a color.
        this.addAbility(new AsEntersBattlefieldAbility(new ChooseColorEffect(Outcome.Protect)));

        // This Aura enters with a sleight counter on it.
        this.addAbility(new EntersBattlefieldAbility(new AddCountersSourceEffect(new Counter(COUNTER)),
                "with a sleight counter on it"));

        // Prevent all damage that would be dealt to enchanted creature by sources of the last chosen color.
        this.addAbility(new SimpleStaticAbility(new ChromaticArmorPreventEffect()));

        // {X}: Put a sleight counter on this Aura and choose a color. X is the number of sleight counters on this Aura.
        Ability ability = new SimpleActivatedAbility(new AddCountersSourceEffect(new Counter(COUNTER)), new ManaCostsImpl<>("{X}"));
        ability.addEffect(new ChooseColorEffect(Outcome.Protect).concatBy("and"));
        ability.addEffect(new InfoEffect("X is the number of sleight counters on {this}"));
        this.addAbility(ability.setCostAdjuster(ChromaticArmorAdjuster.instance));
    }

    private ChromaticArmor(final ChromaticArmor card) {
        super(card);
    }

    @Override
    public ChromaticArmor copy() {
        return new ChromaticArmor(this);
    }
}

enum ChromaticArmorAdjuster implements CostAdjuster {
    instance;

    @Override
    public void prepareX(Ability ability, Game game) {
        Permanent aura = ability.getSourcePermanentIfItStillExists(game);
        ability.setVariableCostsValue(aura == null ? 0 : aura.getCounters(game).getCount(ChromaticArmor.COUNTER));
    }
}

class ChromaticArmorPreventEffect extends PreventionEffectImpl {

    ChromaticArmorPreventEffect() {
        super(Duration.WhileOnBattlefield, Integer.MAX_VALUE, false);
        staticText = "Prevent all damage that would be dealt to enchanted creature by sources of the last chosen color";
    }

    private ChromaticArmorPreventEffect(final ChromaticArmorPreventEffect effect) {
        super(effect);
    }

    @Override
    public ChromaticArmorPreventEffect copy() {
        return new ChromaticArmorPreventEffect(this);
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!super.applies(event, source, game)) {
            return false;
        }
        Permanent aura = game.getPermanent(source.getSourceId());
        if (aura == null || aura.getAttachedTo() == null || !event.getTargetId().equals(aura.getAttachedTo())) {
            return false;
        }
        ObjectColor color = (ObjectColor) game.getState().getValue(aura.getId() + "_color");
        MageObject damageSource = game.getObject(event.getSourceId());
        return color != null && damageSource != null && damageSource.getColor(game).shares(color);
    }
}
