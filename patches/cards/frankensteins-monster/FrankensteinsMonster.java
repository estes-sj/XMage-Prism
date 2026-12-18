package mage.cards.f;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.dynamicvalue.common.GetXValue;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.CardsImpl;
import mage.choices.Choice;
import mage.choices.ChoiceImpl;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.counters.BoostCounter;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetCardInYourGraveyard;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.UUID;

/**
 * Same shape as Mox Diamond: a replacement effect on the enter event that can send the permanent to the graveyard instead.
 */
public final class FrankensteinsMonster extends CardImpl {

    public FrankensteinsMonster(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{X}{B}{B}");
        this.subtype.add(SubType.ZOMBIE);
        this.power = new MageInt(0);
        this.toughness = new MageInt(1);

        // As this creature enters, exile X creature cards from your graveyard. If you can't, put this creature into its owner's graveyard instead of onto the battlefield.
        // For each creature card exiled this way, this creature enters with a +2/+0, +1/+1, or +0/+2 counter on it.
        this.addAbility(new SimpleStaticAbility(Zone.ALL, new FrankensteinsMonsterEffect()));
    }

    private FrankensteinsMonster(final FrankensteinsMonster card) {
        super(card);
    }

    @Override
    public FrankensteinsMonster copy() {
        return new FrankensteinsMonster(this);
    }
}

class FrankensteinsMonsterEffect extends ReplacementEffectImpl {

    private static final String POWER = "+2/+0";
    private static final String BOTH = "+1/+1";
    private static final String TOUGHNESS = "+0/+2";

    FrankensteinsMonsterEffect() {
        super(Duration.WhileOnBattlefield, Outcome.BoostCreature);
        staticText = "As this creature enters, exile X creature cards from your graveyard. "
                + "If you can't, put this creature into its owner's graveyard instead of onto the battlefield. "
                + "For each creature card exiled this way, this creature enters with a +2/+0, +1/+1, or +0/+2 counter on it";
    }

    private FrankensteinsMonsterEffect(final FrankensteinsMonsterEffect effect) {
        super(effect);
    }

    @Override
    public FrankensteinsMonsterEffect copy() {
        return new FrankensteinsMonsterEffect(this);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.ENTERS_THE_BATTLEFIELD;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        return source.getSourceId().equals(event.getTargetId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        Permanent permanent = game.getPermanentEntering(event.getTargetId());
        if (permanent == null) {
            return false;
        }
        Player controller = game.getPlayer(permanent.getControllerId());
        if (controller == null) {
            return false;
        }
        int x = GetXValue.instance.calculate(game, source, this);
        int available = controller.getGraveyard().count(StaticFilters.FILTER_CARD_CREATURE, game);
        if (available < x) {
            controller.moveCards(permanent, Zone.GRAVEYARD, source, game);
            return true;
        }
        if (x < 1) {
            return false;
        }
        TargetCardInYourGraveyard target = new TargetCardInYourGraveyard(x, x, StaticFilters.FILTER_CARD_CREATURES_YOUR_GRAVEYARD);
        target.withNotTarget(true);
        if (!controller.chooseTarget(Outcome.Exile, target, source, game)) {
            controller.moveCards(permanent, Zone.GRAVEYARD, source, game);
            return true;
        }
        int exiled = 0;
        CardsImpl toExile = new CardsImpl();
        for (UUID cardId : target.getTargets()) {
            Card card = game.getCard(cardId);
            if (card != null) {
                toExile.add(card);
                exiled++;
            }
        }
        controller.moveCards(toExile, Zone.EXILED, source, game);
        int power = 0;
        int both = 0;
        int toughness = 0;
        for (int i = 0; i < exiled; i++) {
            Choice choice = new ChoiceImpl(true);
            choice.setMessage("Choose a counter to put on " + permanent.getName());
            choice.setChoices(new LinkedHashSet<>(Arrays.asList(POWER, BOTH, TOUGHNESS)));
            controller.choose(Outcome.BoostCreature, choice, game);
            if (POWER.equals(choice.getChoice())) {
                power++;
            } else if (TOUGHNESS.equals(choice.getChoice())) {
                toughness++;
            } else {
                both++;
            }
        }
        addCounters(permanent, new BoostCounter(2, 0, power), source, game, event);
        addCounters(permanent, new BoostCounter(1, 1, both), source, game, event);
        addCounters(permanent, new BoostCounter(0, 2, toughness), source, game, event);
        return false;
    }

    private static void addCounters(Permanent permanent, BoostCounter counter, Ability source, Game game, GameEvent event) {
        if (counter.getCount() > 0) {
            permanent.addCounters(counter, source.getControllerId(), source, game, event.getAppliedEffects());
        }
    }
}
