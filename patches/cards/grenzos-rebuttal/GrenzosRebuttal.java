package mage.cards.g;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.effects.OneShotEffect;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.filter.FilterPermanent;
import mage.filter.predicate.permanent.ControllerIdPredicate;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.TokenImpl;
import mage.players.Player;
import mage.players.PlayerList;
import mage.target.TargetPermanent;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * @author prism
 */
public final class GrenzosRebuttal extends CardImpl {

    public GrenzosRebuttal(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.SORCERY}, "{4}{R}{R}");

        this.getSpellAbility().addEffect(new GrenzosRebuttalEffect());
    }

    private GrenzosRebuttal(final GrenzosRebuttal card) {
        super(card);
    }

    @Override
    public GrenzosRebuttal copy() {
        return new GrenzosRebuttal(this);
    }
}

class GrenzosRebuttalEffect extends OneShotEffect {

    GrenzosRebuttalEffect() {
        super(Outcome.DestroyPermanent);
        staticText = "Create a 4/4 red Ogre creature token. Starting with you, each player chooses an artifact, "
                + "a creature, and a land from among the permanents controlled by the player to their left. "
                + "Destroy each permanent chosen this way";
    }

    private GrenzosRebuttalEffect(final GrenzosRebuttalEffect effect) {
        super(effect);
    }

    @Override
    public GrenzosRebuttalEffect copy() {
        return new GrenzosRebuttalEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        new GrenzosRebuttalOgreToken().putOntoBattlefield(1, game, source, source.getControllerId());

        List<Permanent> chosen = new ArrayList<>();
        PlayerList order = game.getState().getPlayersInRange(source.getControllerId(), game, true).copy();
        for (int i = order.size(); i > 0; i--) {
            Player chooser = game.getPlayer(order.get());
            UUID leftId = order.getNext(); // also the next chooser
            if (chooser == null || leftId == null) {
                continue;
            }
            for (CardType type : new CardType[]{CardType.ARTIFACT, CardType.CREATURE, CardType.LAND}) {
                FilterPermanent filter = new FilterPermanent(type.toString().toLowerCase() + " controlled by the player to your left");
                filter.add(type.getPredicate());
                filter.add(new ControllerIdPredicate(leftId));
                TargetPermanent target = new TargetPermanent(1, 1, filter, true);
                while (chooser.canRespond() && !target.isChosen(game) && target.canChoose(chooser.getId(), source, game)) {
                    chooser.choose(Outcome.DestroyPermanent, target, source, game);
                }
                Permanent permanent = game.getPermanent(target.getFirstTarget());
                if (permanent != null && !chosen.contains(permanent)) {
                    chosen.add(permanent);
                }
            }
        }
        for (Permanent permanent : chosen) {
            permanent.destroy(source, game);
        }
        return true;
    }
}

class GrenzosRebuttalOgreToken extends TokenImpl {

    GrenzosRebuttalOgreToken() {
        super("Ogre Token", "4/4 red Ogre creature token");
        cardType.add(CardType.CREATURE);
        color.setRed(true);
        subtype.add(SubType.OGRE);
        power = new MageInt(4);
        toughness = new MageInt(4);
    }

    private GrenzosRebuttalOgreToken(final GrenzosRebuttalOgreToken token) {
        super(token);
    }

    @Override
    public GrenzosRebuttalOgreToken copy() {
        return new GrenzosRebuttalOgreToken(this);
    }
}
