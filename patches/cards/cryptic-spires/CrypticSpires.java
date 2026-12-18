package mage.cards.c;

import mage.MageObject;
import mage.Mana;
import mage.ObjectColor;
import mage.abilities.Ability;
import mage.abilities.DeckCreationChoice;
import mage.abilities.StaticAbility;
import mage.abilities.common.EntersBattlefieldTappedAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.effects.mana.ManaEffect;
import mage.abilities.hint.Hint;
import mage.abilities.mana.SimpleManaAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.choices.ChoiceColor;
import mage.constants.CardType;
import mage.constants.ColoredManaSymbol;
import mage.constants.Outcome;
import mage.constants.Zone;
import mage.game.Game;
import mage.players.Player;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Prism: the two colors are circled as the game begins (see DeckCreationChoice), not while the deck is built.
 *
 * @author prism
 */
public final class CrypticSpires extends CardImpl {

    public CrypticSpires(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.LAND}, "");

        // As you create your deck, circle two of the colors below.
        this.addAbility(new CrypticSpiresCircleAbility());

        // This land enters tapped.
        this.addAbility(new EntersBattlefieldTappedAbility());

        // {T}: Add one mana of either of the circled colors.
        this.addAbility(new SimpleManaAbility(Zone.BATTLEFIELD, new CrypticSpiresManaEffect(), new TapSourceCost()));
    }

    private CrypticSpires(final CrypticSpires card) {
        super(card);
    }

    @Override
    public CrypticSpires copy() {
        return new CrypticSpires(this);
    }

    static String key(UUID cardId) {
        return cardId + "_crypticSpiresColors";
    }

    /** The circled colors are copiable: a copy of Cryptic Spires makes the colors circled on what it copies. */
    @SuppressWarnings("unchecked")
    static List<ObjectColor> circled(Game game, UUID cardId) {
        MageObject object = game.getPermanentOrLKIBattlefield(cardId);
        for (int depth = 0; depth < 10; depth++) {
            Object value = game.getState().getValue(key(object == null ? cardId : object.getId()));
            if (value != null) {
                return (List<ObjectColor>) value;
            }
            if (object == null || !object.isCopy() || object.getCopyFrom() == null) {
                break;
            }
            object = object.getCopyFrom();
        }
        return new ArrayList<>();
    }
}

class CrypticSpiresCircleAbility extends StaticAbility implements DeckCreationChoice {

    CrypticSpiresCircleAbility() {
        super(Zone.ALL, null);
        this.addHint(CrypticSpiresHint.instance);
    }

    private CrypticSpiresCircleAbility(final CrypticSpiresCircleAbility ability) {
        super(ability);
    }

    @Override
    public CrypticSpiresCircleAbility copy() {
        return new CrypticSpiresCircleAbility(this);
    }

    @Override
    public String getRule() {
        return "As you create your deck, circle two of the colors below. <i>(You circle them as the game begins.)</i>";
    }

    @Override
    public void chooseForDeck(Card card, Player player, Game game) {
        List<ObjectColor> colors = new ArrayList<>();
        ChoiceColor choice = new ChoiceColor();
        for (String message : new String[]{"first", "second"}) {
            choice.clearChoice();
            choice.setMessage(card.getName() + ": circle the " + message + " color");
            if (!player.choose(Outcome.PutManaInPool, choice, game) || choice.getColor() == null) {
                break;
            }
            colors.add(choice.getColor());
            choice.getChoices().remove(choice.getChoice());
        }
        game.getState().setValue(CrypticSpires.key(card.getId()), colors);
    }
}

enum CrypticSpiresHint implements Hint {
    instance;

    @Override
    public String getText(Game game, Ability ability) {
        List<ObjectColor> colors = CrypticSpires.circled(game, ability.getSourceId());
        return colors.isEmpty() ? null : "Circled colors: " + colors.get(0).getDescription()
                + (colors.size() > 1 ? " and " + colors.get(1).getDescription() : "");
    }

    @Override
    public Hint copy() {
        return this;
    }
}

class CrypticSpiresManaEffect extends ManaEffect {

    CrypticSpiresManaEffect() {
        super();
        staticText = "Add one mana of either of the circled colors";
    }

    private CrypticSpiresManaEffect(final CrypticSpiresManaEffect effect) {
        super(effect);
    }

    @Override
    public CrypticSpiresManaEffect copy() {
        return new CrypticSpiresManaEffect(this);
    }

    @Override
    public List<Mana> getNetMana(Game game, Ability source) {
        List<Mana> netMana = new ArrayList<>();
        if (game != null) {
            for (ObjectColor color : CrypticSpires.circled(game, source.getSourceId())) {
                netMana.add(new Mana(ColoredManaSymbol.lookup(color.toString().charAt(0))));
            }
        }
        return netMana;
    }

    @Override
    public Mana produceMana(Game game, Ability source) {
        if (game == null) {
            return new Mana();
        }
        List<Mana> options = getNetMana(game, source);
        if (options.size() <= 1) {
            return options.isEmpty() ? new Mana() : options.get(0);
        }
        Player player = game.getPlayer(source.getControllerId());
        List<ObjectColor> circled = CrypticSpires.circled(game, source.getSourceId());
        ChoiceColor choice = new ChoiceColor(true, "Choose a circled color", game.getObject(source));
        choice.getChoices().removeIf(name -> circled.stream()
                .noneMatch(color -> color.toString().equals(ChoiceColor.getColorFromString(name).toString())));
        if (player == null || !player.choose(Outcome.PutManaInPool, choice, game) || choice.getColor() == null) {
            return new Mana();
        }
        return new Mana(ColoredManaSymbol.lookup(choice.getColor().toString().charAt(0)));
    }
}
