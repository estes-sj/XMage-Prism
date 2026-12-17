package mage.cards.r;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.Mode;
import mage.abilities.effects.ContinuousEffect;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.continuous.GainControlTargetEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.filter.common.FilterControlledPermanent;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.TargetPermanent;
import mage.target.common.TargetControlledPermanent;
import mage.target.common.TargetOpponent;
import mage.target.targetpointer.FixedTarget;

public final class RulesOfAcquisition extends CardImpl {
    private static final FilterControlledPermanent filter = new FilterControlledPermanent("nonland permanent you control");

    static {
        filter.add(Predicates.not(CardType.LAND.getPredicate()));
    }

    public RulesOfAcquisition(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{3}{U}{U}");
        // Choose one --
        // * Follow the 3rd Rule -- Gain control of target nonland permanent an opponent controls. That opponent draws three cards.
        this.getSpellAbility().addEffect(new ThirdRuleEffect());
        this.getSpellAbility().addTarget(new TargetPermanent(StaticFilters.FILTER_OPPONENTS_PERMANENT_NON_LAND));
        this.getSpellAbility().getModes().getMode().withFlavorWord("Follow the 3rd Rule");
        // * Follow the 98th Rule -- Target opponent gains control of target nonland permanent you control. If they do, you draw three cards.
        Mode mode = new Mode(new NinetyEighthRuleEffect());
        mode.addTarget(new TargetOpponent());
        mode.addTarget(new TargetControlledPermanent(filter));
        mode.withFlavorWord("Follow the 98th Rule");
        this.getSpellAbility().addMode(mode);
    }

    private RulesOfAcquisition(RulesOfAcquisition card) { super(card); }
    @Override
    public RulesOfAcquisition copy() { return new RulesOfAcquisition(this); }
}

class ThirdRuleEffect extends OneShotEffect {
    ThirdRuleEffect() {
        super(Outcome.GainControl);
        staticText = "gain control of target nonland permanent an opponent controls. That opponent draws three cards";
    }
    private ThirdRuleEffect(ThirdRuleEffect effect) { super(effect); }
    @Override
    public ThirdRuleEffect copy() { return new ThirdRuleEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent permanent = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (permanent == null) return false;
        UUID opponentId = permanent.getControllerId();
        ContinuousEffect effect = new GainControlTargetEffect(Duration.EndOfGame, true);
        effect.setTargetPointer(new FixedTarget(permanent, game));
        game.addEffect(effect, source);
        Player opponent = game.getPlayer(opponentId);
        if (opponent != null) opponent.drawCards(3, source, game);
        return true;
    }
}

class NinetyEighthRuleEffect extends OneShotEffect {
    NinetyEighthRuleEffect() {
        super(Outcome.Benefit);
        staticText = "target opponent gains control of target nonland permanent you control. If they do, you draw three cards";
    }
    private NinetyEighthRuleEffect(NinetyEighthRuleEffect effect) { super(effect); }
    @Override
    public NinetyEighthRuleEffect copy() { return new NinetyEighthRuleEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player opponent = game.getPlayer(source.getTargets().get(0).getFirstTarget());
        Permanent permanent = game.getPermanent(source.getTargets().get(1).getFirstTarget());
        Player you = game.getPlayer(source.getControllerId());
        if (opponent == null || permanent == null || you == null) return false;
        ContinuousEffect effect = new GainControlTargetEffect(Duration.EndOfGame, true, opponent.getId());
        effect.setTargetPointer(new FixedTarget(permanent, game));
        game.addEffect(effect, source);
        game.applyEffects();
        if (!permanent.isControlledBy(opponent.getId())) return false;
        you.drawCards(3, source, game);
        return true;
    }
}
