package mage.cards.u;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.common.LandfallAbility;
import mage.abilities.common.delayed.AtTheBeginOfNextEndStepDelayedTriggeredAbility;
import mage.abilities.common.delayed.ReflexiveTriggeredAbility;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.effects.common.continuous.GainAbilityTargetEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.HasteAbility;
import mage.abilities.keyword.StationAbility;
import mage.abilities.keyword.StationLevelAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetCardInHand;
import mage.target.targetpointer.FixedTarget;
import mage.util.CardUtil;

public final class USSFarragutBoldExplorer extends CardImpl {
    public USSFarragutBoldExplorer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{6}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPACECRAFT);
        addAbility(new LandfallAbility(new FarragutEffect()));
        addAbility(new StationAbility());
        addAbility(new StationLevelAbility(7).withLevelAbility(FlyingAbility.getInstance()).withPT(4, 4));
    }

    private USSFarragutBoldExplorer(USSFarragutBoldExplorer card) { super(card); }
    @Override
    public USSFarragutBoldExplorer copy() { return new USSFarragutBoldExplorer(this); }
}

class FarragutEffect extends OneShotEffect {
    FarragutEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "you may put a creature card from your hand onto the battlefield. That creature gains haste. "
                + "At the beginning of the next end step, put it on the bottom of your library. When you do, draw a card";
    }
    private FarragutEffect(FarragutEffect effect) { super(effect); }
    @Override
    public FarragutEffect copy() { return new FarragutEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) return false;
        TargetCardInHand target = new TargetCardInHand(0, 1, StaticFilters.FILTER_CARD_CREATURE);
        player.choose(Outcome.PutCreatureInPlay, target, source, game);
        Card card = game.getCard(target.getFirstTarget());
        if (card == null || !player.moveCards(card, Zone.BATTLEFIELD, source, game)) return true;
        Permanent creature = CardUtil.getPermanentFromCardPutToBattlefield(card, game);
        if (creature == null) return true;
        ContinuousEffect haste = new GainAbilityTargetEffect(HasteAbility.getInstance(), Duration.Custom);
        haste.setTargetPointer(new FixedTarget(creature, game));
        game.addEffect(haste, source);
        OneShotEffect bottom = new FarragutBottomEffect();
        bottom.setTargetPointer(new FixedTarget(creature, game));
        game.addDelayedTriggeredAbility(new AtTheBeginOfNextEndStepDelayedTriggeredAbility(bottom), source);
        return true;
    }
}

class FarragutBottomEffect extends OneShotEffect {
    FarragutBottomEffect() {
        super(Outcome.Benefit);
        staticText = "put it on the bottom of your library. When you do, draw a card";
    }
    private FarragutBottomEffect(FarragutBottomEffect effect) { super(effect); }
    @Override
    public FarragutBottomEffect copy() { return new FarragutBottomEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Permanent creature = game.getPermanent(getTargetPointer().getFirst(game, source));
        // "Your library": only a creature you own can go there.
        if (player == null || creature == null || !creature.isOwnedBy(player.getId())) return false;
        if (!player.putCardsOnBottomOfLibrary(creature, game, source)) return false;
        game.fireReflexiveTriggeredAbility(new ReflexiveTriggeredAbility(
                new DrawCardSourceControllerEffect(1), false, "When you do, draw a card"), source);
        return true;
    }
}
