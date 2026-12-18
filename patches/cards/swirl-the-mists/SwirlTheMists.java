package mage.cards.s;

import mage.ObjectColor;
import mage.abilities.Ability;
import mage.abilities.common.AsEntersBattlefieldAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.effects.ContinuousEffectImpl;
import mage.abilities.effects.common.ChooseColorEffect;
import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.util.TextChange;

import java.util.*;

public final class SwirlTheMists extends CardImpl {

    public SwirlTheMists(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ENCHANTMENT}, "{2}{U}{U}");

        // As this enchantment enters, choose a color word.
        this.addAbility(new AsEntersBattlefieldAbility(new ChooseColorEffect(Outcome.Neutral)
                .setText("choose a color word")));

        // All instances of color words in the text of spells and permanents are changed to the chosen color word.
        this.addAbility(new SimpleStaticAbility(new SwirlTheMistsEffect()));
    }

    private SwirlTheMists(final SwirlTheMists card) {
        super(card);
    }

    @Override
    public SwirlTheMists copy() {
        return new SwirlTheMists(this);
    }
}

/**
 * Each other color word changed to the chosen one, on every permanent each cycle and on each spell once.
 * shortcut: a spell changed on the stack keeps the change if Swirl the Mists leaves first, upgrade if that matters.
 */
class SwirlTheMistsEffect extends ContinuousEffectImpl {

    private final Map<String, Map<UUID, Ability>> changedAbilities; // color word -> printed ability original id -> its changed copy
    private final Set<UUID> changedSpells;

    SwirlTheMistsEffect() {
        super(Duration.WhileOnBattlefield, Layer.TextChangingEffects_3, SubLayer.NA, Outcome.Neutral);
        this.staticText = "All instances of color words in the text of spells and permanents are changed to the chosen color word";
        this.changedAbilities = new HashMap<>();
        this.changedSpells = new HashSet<>();
    }

    private SwirlTheMistsEffect(final SwirlTheMistsEffect effect) {
        super(effect);
        this.changedAbilities = new HashMap<>();
        effect.changedAbilities.forEach((word, map) -> this.changedAbilities.put(word, new HashMap<>(map)));
        this.changedSpells = new HashSet<>(effect.changedSpells);
    }

    @Override
    public SwirlTheMistsEffect copy() {
        return new SwirlTheMistsEffect(this);
    }

    @Override
    public boolean apply(Layer layer, SubLayer sublayer, Ability source, Game game) {
        ObjectColor color = (ObjectColor) game.getState().getValue(source.getSourceId() + "_color");
        if (color == null || !TextChange.COLORS.contains(color.getDescription())) {
            return false;
        }
        List<TextChange> changes = new ArrayList<>();
        for (String word : TextChange.COLORS) {
            if (!word.equals(color.getDescription())) {
                changes.add(new TextChange(TextChange.Kind.COLOR, word, color.getDescription()));
            }
        }
        for (Permanent permanent : game.getBattlefield().getAllActivePermanents()) {
            for (TextChange change : changes) {
                ChangeTextTargetEffect.changePermanent(permanent, change,
                        changedAbilities.computeIfAbsent(change.getFrom(), k -> new HashMap<>()), source, game);
            }
        }
        for (StackObject stackObject : game.getStack()) {
            if (stackObject instanceof Spell && changedSpells.add(stackObject.getId())) {
                for (TextChange change : changes) {
                    ChangeTextTargetEffect.changeSpell((Spell) stackObject, change);
                }
            }
        }
        return true;
    }

    @Override
    public boolean apply(Game game, Ability source) {
        return false;
    }
}
