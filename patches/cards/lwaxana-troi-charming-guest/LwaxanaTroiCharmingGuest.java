package mage.cards.l;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.SimpleActivatedAbility;
import mage.abilities.common.SkipUntapOptionalAbility;
import mage.abilities.costs.common.TapSourceCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.ReplacementEffectImpl;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.game.permanent.Permanent;
import mage.target.TargetPermanent;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * @author Prism
 */
public final class LwaxanaTroiCharmingGuest extends CardImpl {

    public LwaxanaTroiCharmingGuest(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.BETAZOID);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(2);
        this.toughness = new MageInt(2);

        // You may choose not to untap Lwaxana Troi during your untap step.
        this.addAbility(new SkipUntapOptionalAbility());

        // {2}, {T}: Choose another target creature you control. For as long as Lwaxana Troi remains tapped,
        // if a triggered ability of that creature triggers, that ability triggers an additional time.
        Ability ability = new SimpleActivatedAbility(new LwaxanaTroiCharmingGuestEffect(), new ManaCostsImpl<>("{2}"));
        ability.addCost(new TapSourceCost());
        ability.addTarget(new TargetPermanent(StaticFilters.FILTER_ANOTHER_TARGET_CREATURE_YOU_CONTROL));
        this.addAbility(ability);
    }

    private LwaxanaTroiCharmingGuest(final LwaxanaTroiCharmingGuest card) {
        super(card);
    }

    @Override
    public LwaxanaTroiCharmingGuest copy() {
        return new LwaxanaTroiCharmingGuest(this);
    }
}

class LwaxanaTroiCharmingGuestEffect extends ReplacementEffectImpl {

    LwaxanaTroiCharmingGuestEffect() {
        super(Duration.Custom, Outcome.Benefit);
        staticText = "choose another target creature you control. For as long as {this} remains tapped, "
                + "if a triggered ability of that creature triggers, that ability triggers an additional time";
    }

    private LwaxanaTroiCharmingGuestEffect(final LwaxanaTroiCharmingGuestEffect effect) {
        super(effect);
    }

    @Override
    public LwaxanaTroiCharmingGuestEffect copy() {
        return new LwaxanaTroiCharmingGuestEffect(this);
    }

    private static boolean remainsTapped(Ability source, Game game) {
        Permanent lwaxana = source.getSourcePermanentIfItStillExists(game);
        return lwaxana != null && lwaxana.isTapped();
    }

    @Override
    public boolean isInactive(Ability source, Game game) {
        return !remainsTapped(source, game) || super.isInactive(source, game);
    }

    @Override
    public boolean checksEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.NUMBER_OF_TRIGGERS;
    }

    @Override
    public boolean applies(GameEvent event, Ability source, Game game) {
        if (!source.isControlledBy(event.getPlayerId()) || !remainsTapped(source, game)) {
            return false;
        }
        Permanent chosen = getTargetPointer().getFirstTargetPermanentOrLKI(game, source);
        return chosen != null && chosen.getId().equals(event.getSourceId());
    }

    @Override
    public boolean replaceEvent(GameEvent event, Ability source, Game game) {
        event.setAmount(CardUtil.overflowInc(event.getAmount(), 1));
        return false;
    }
}
