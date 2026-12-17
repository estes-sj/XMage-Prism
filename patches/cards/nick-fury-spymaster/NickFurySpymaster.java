package mage.cards.n;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.AttacksAloneControlledTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.continuous.GainAbilityTargetEffect;
import mage.abilities.keyword.FirstStrikeAbility;
import mage.abilities.keyword.IndestructibleAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.common.FilterCreatureCard;
import mage.filter.predicate.mageobject.ManaValuePredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.players.Player;
import mage.target.common.TargetCardInHand;
import mage.target.targetpointer.FixedTarget;
import mage.util.CardUtil;

import java.util.UUID;

/**
 * @author Prism
 */
public final class NickFurySpymaster extends CardImpl {

    public NickFurySpymaster(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{4}{W}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.HUMAN);
        this.subtype.add(SubType.SPY);
        this.subtype.add(SubType.HERO);
        this.power = new MageInt(4);
        this.toughness = new MageInt(4);

        // First strike
        this.addAbility(FirstStrikeAbility.getInstance());

        // Whenever a creature you control attacks alone, draw a card. Then you may put a creature card with mana value 3 or less
        // from your hand onto the battlefield. It enters tapped and attacking and gains indestructible until end of turn.
        this.addAbility(new AttacksAloneControlledTriggeredAbility(new NickFurySpymasterEffect()));
    }

    private NickFurySpymaster(final NickFurySpymaster card) {
        super(card);
    }

    @Override
    public NickFurySpymaster copy() {
        return new NickFurySpymaster(this);
    }
}

class NickFurySpymasterEffect extends OneShotEffect {

    private static final FilterCreatureCard filter
            = new FilterCreatureCard("creature card with mana value 3 or less from your hand");

    static {
        filter.add(new ManaValuePredicate(ComparisonType.FEWER_THAN, 4));
    }

    NickFurySpymasterEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "draw a card. Then you may put a creature card with mana value 3 or less from your hand "
                + "onto the battlefield. It enters tapped and attacking and gains indestructible until end of turn";
    }

    private NickFurySpymasterEffect(final NickFurySpymasterEffect effect) {
        super(effect);
    }

    @Override
    public NickFurySpymasterEffect copy() {
        return new NickFurySpymasterEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) {
            return false;
        }
        player.drawCards(1, source, game);
        TargetCardInHand target = new TargetCardInHand(0, 1, filter);
        if (!target.canChoose(player.getId(), source, game)) {
            return true;
        }
        player.choose(outcome, target, source, game);
        Card card = game.getCard(target.getFirstTarget());
        if (card == null || !player.moveCards(card, Zone.BATTLEFIELD, source, game, true, false, false, null)) {
            return true;
        }
        Permanent creature = CardUtil.getPermanentFromCardPutToBattlefield(card, game);
        if (creature != null) {
            game.getCombat().addAttackingCreature(creature.getId(), game);
            game.addEffect(new GainAbilityTargetEffect(IndestructibleAbility.getInstance(), Duration.EndOfTurn)
                    .setTargetPointer(new FixedTarget(creature, game)), source);
        }
        return true;
    }
}
