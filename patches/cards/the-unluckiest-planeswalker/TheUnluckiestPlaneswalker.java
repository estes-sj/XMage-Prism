package mage.cards.t;

import mage.target.TargetPlayer;
import mage.target.Target;
import mage.filter.predicate.other.PlayerIdPredicate;
import mage.filter.FilterPlayer;
import mage.abilities.Ability;
import mage.abilities.LoyaltyAbility;
import mage.abilities.common.CanBeYourCommanderAbility;
import mage.abilities.common.delayed.ManaSpentDelayedTriggeredAbility;
import mage.abilities.dynamicvalue.MultipliedValue;
import mage.abilities.dynamicvalue.common.PermanentsOnBattlefieldCount;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CreateDelayedTriggeredAbilityEffect;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.effects.common.DrawCardSourceControllerEffect;
import mage.abilities.effects.common.discard.DiscardHandControllerEffect;
import mage.abilities.effects.mana.AddManaOfAnyColorEffect;
import mage.abilities.keyword.RulebreakerAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.FilterCard;
import mage.filter.FilterSpell;
import mage.filter.common.FilterControlledPermanent;
import mage.filter.predicate.Predicates;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.Gremlin11Token;
import mage.players.Player;
import mage.target.common.TargetOpponent;

import java.util.Objects;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * @author Prism
 */
public final class TheUnluckiestPlaneswalker extends CardImpl {

    private static final FilterCard filterDeck = new FilterCard("can have Aura cards of any color identity and any basic land cards.");
    private static final FilterSpell filterSpell = new FilterSpell("an Aura spell");
    private static final FilterControlledPermanent filterAuras = new FilterControlledPermanent(SubType.AURA, "Auras you control");

    static {
        filterDeck.add(Predicates.or(SubType.AURA.getPredicate(), SuperType.BASIC.getPredicate()));
        filterSpell.add(SubType.AURA.getPredicate());
    }

    public TheUnluckiestPlaneswalker(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.PLANESWALKER}, "{2}{R}");

        this.supertype.add(SuperType.LEGENDARY);
        this.setStartingLoyalty(4);

        // Rulebreaker -- A deck with this commander can have Aura cards of any color identity and any basic land cards.
        this.addAbility(new RulebreakerAbility(filterDeck));

        // +1: Add one mana of any color. When you spend this mana to cast an Aura spell this turn, create a 1/1 red Gremlin creature token.
        Ability ability = new LoyaltyAbility(new AddManaOfAnyColorEffect(), 1);
        ability.addEffect(new CreateDelayedTriggeredAbilityEffect(
                new ManaSpentDelayedTriggeredAbility(new CreateTokenEffect(new Gremlin11Token()), filterSpell)
        ));
        this.addAbility(ability);

        // -3: Discard your hand, then draw cards equal to twice the number of Auras you control. For each Aura attached to you, attach it to an opponent of your choice.
        ability = new LoyaltyAbility(new DiscardHandControllerEffect(), -3);
        ability.addEffect(new DrawCardSourceControllerEffect(
                new MultipliedValue(new PermanentsOnBattlefieldCount(filterAuras), 2)
        ).setText(", then draw cards equal to twice the number of Auras you control"));
        ability.addEffect(new TheUnluckiestPlaneswalkerEffect());
        this.addAbility(ability);

        // The Unluckiest Planeswalker can be your commander.
        this.addAbility(CanBeYourCommanderAbility.getInstance());
    }

    private TheUnluckiestPlaneswalker(final TheUnluckiestPlaneswalker card) {
        super(card);
    }

    @Override
    public TheUnluckiestPlaneswalker copy() {
        return new TheUnluckiestPlaneswalker(this);
    }
}

class TheUnluckiestPlaneswalkerEffect extends OneShotEffect {

    TheUnluckiestPlaneswalkerEffect() {
        super(Outcome.Detriment);
        staticText = "For each Aura attached to you, attach it to an opponent of your choice";
    }

    private TheUnluckiestPlaneswalkerEffect(final TheUnluckiestPlaneswalkerEffect effect) {
        super(effect);
    }

    @Override
    public TheUnluckiestPlaneswalkerEffect copy() {
        return new TheUnluckiestPlaneswalkerEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        if (controller == null) {
            return false;
        }
        List<Permanent> auras = game.getBattlefield().getAllActivePermanents().stream()
                .filter(permanent -> permanent.hasSubtype(SubType.AURA, game))
                .filter(permanent -> permanent.isAttachedTo(controller.getId()))
                .collect(Collectors.toList());
        for (Permanent aura : auras) {
            // an Aura moves only to an opponent it could legally enchant; with none, it stays on you
            List<UUID> legal = game.getOpponents(controller.getId()).stream()
                    .map(game::getPlayer)
                    .filter(Objects::nonNull)
                    .filter(player -> canEnchant(aura, player, source, game))
                    .map(Player::getId)
                    .collect(Collectors.toList());
            if (legal.isEmpty()) {
                continue;
            }
            FilterPlayer filter = new FilterPlayer("an opponent " + aura.getLogName() + " can enchant");
            filter.add(Predicates.or(legal.stream().map(PlayerIdPredicate::new).collect(Collectors.toList())));
            TargetPlayer target = new TargetPlayer(1, 1, true, filter);
            if (!controller.chooseTarget(outcome, target, source, game)) {
                continue;
            }
            Player opponent = game.getPlayer(target.getFirstTarget());
            if (opponent == null) {
                continue;
            }
            controller.removeAttachment(aura, source, game);
            opponent.addAttachment(aura.getId(), source, game);
            game.informPlayers(aura.getLogName() + " is now attached to " + opponent.getLogName() + ".");
        }
        return !auras.isEmpty();
    }

    private static boolean canEnchant(Permanent aura, Player player, Ability source, Game game) {
        if (player.hasProtectionFrom(aura, game)) {
            return false;
        }
        // the Aura's enchant ability is the target of its spell ability ("Enchant player", "Enchant opponent", ...)
        for (Target target : aura.getSpellAbility().getTargets()) {
            if (target.getFilter() instanceof FilterPlayer) {
                return ((FilterPlayer) target.getFilter()).match(player, aura.getControllerId(), source, game);
            }
        }
        return false;
    }
}
