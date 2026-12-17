package mage.cards.t;

import mage.MageInt;
import mage.Mana;
import mage.abilities.Ability;
import mage.abilities.LoyaltyAbility;
import mage.abilities.triggers.BeginningOfUpkeepTriggeredAbility;
import mage.abilities.common.CanBeYourCommanderAbility;
import mage.abilities.costs.common.SacrificeTargetCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.effects.common.DoIfCostPaid;
import mage.abilities.effects.mana.BasicManaEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.TrampleAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.StaticFilters;
import mage.filter.common.FilterControlledCreaturePermanent;
import mage.filter.predicate.mageobject.AnotherPredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.TokenImpl;
import mage.game.permanent.token.ZombieToken;
import mage.players.Player;
import mage.target.TargetPermanent;
import mage.target.common.TargetSacrifice;

import java.util.UUID;

/**
 * @author Prism
 */
public final class ThomilTheDestroyer extends CardImpl {

    public ThomilTheDestroyer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.PLANESWALKER}, "{3}{B}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.THOMIL);
        this.setStartingLoyalty(4);

        // +2: Create a 2/2 black Zombie creature token.
        this.addAbility(new LoyaltyAbility(new CreateTokenEffect(new ZombieToken()), 2));

        // 0: You may sacrifice a creature. If you do, add {B}{B}{B}.
        this.addAbility(new LoyaltyAbility(new DoIfCostPaid(
                new BasicManaEffect(Mana.BlackMana(3)),
                new SacrificeTargetCost(StaticFilters.FILTER_PERMANENT_CREATURE)
        ), 0));

        // -5: Create a Lord of the Pit token.
        this.addAbility(new LoyaltyAbility(new CreateTokenEffect(new ThomilLordOfThePitToken()), -5));

        // Thomil, the Destroyer can be your commander.
        this.addAbility(CanBeYourCommanderAbility.getInstance());
    }

    private ThomilTheDestroyer(final ThomilTheDestroyer card) {
        super(card);
    }

    @Override
    public ThomilTheDestroyer copy() {
        return new ThomilTheDestroyer(this);
    }
}

class ThomilLordOfThePitToken extends TokenImpl {

    ThomilLordOfThePitToken() {
        super("Lord of the Pit", "Lord of the Pit token");
        manaCost = new ManaCostsImpl<>("{4}{B}{B}{B}");
        cardType.add(CardType.CREATURE);
        color.setBlack(true);
        subtype.add(SubType.DEMON);
        power = new MageInt(7);
        toughness = new MageInt(7);
        addAbility(FlyingAbility.getInstance());
        addAbility(TrampleAbility.getInstance());
        addAbility(new BeginningOfUpkeepTriggeredAbility(new ThomilLordOfThePitEffect()));
    }

    private ThomilLordOfThePitToken(final ThomilLordOfThePitToken token) {
        super(token);
    }

    @Override
    public ThomilLordOfThePitToken copy() {
        return new ThomilLordOfThePitToken(this);
    }
}

// same as Lord of the Pit's own upkeep effect, which is package-private in mage.cards.l
class ThomilLordOfThePitEffect extends OneShotEffect {

    private static final FilterControlledCreaturePermanent filter = new FilterControlledCreaturePermanent("another creature");

    static {
        filter.add(AnotherPredicate.instance);
    }

    ThomilLordOfThePitEffect() {
        super(Outcome.Damage);
        staticText = "sacrifice another creature. If you can't, this token deals 7 damage to you";
    }

    private ThomilLordOfThePitEffect(final ThomilLordOfThePitEffect effect) {
        super(effect);
    }

    @Override
    public ThomilLordOfThePitEffect copy() {
        return new ThomilLordOfThePitEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null) {
            return false;
        }
        TargetPermanent target = new TargetSacrifice(filter);
        if (target.canChoose(player.getId(), source, game)) {
            player.choose(Outcome.Sacrifice, target, source, game);
            Permanent permanent = game.getPermanent(target.getFirstTarget());
            if (permanent != null) {
                return permanent.sacrifice(source, game);
            }
        }
        player.damage(7, source.getSourceId(), source, game);
        return true;
    }
}
