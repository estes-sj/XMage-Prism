package mage.cards.u;

import java.util.UUID;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldOrDiesSourceTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.StationAbility;
import mage.abilities.keyword.StationLevelAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.players.Player;

public final class USSEnterpriseCTimeTossed extends CardImpl {
    public USSEnterpriseCTimeTossed(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{5}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPACECRAFT);
        // When U.S.S. Enterprise-C enters or dies, you may discard your hand. If you do, draw a card for each card discarded this way.
        this.addAbility(new EntersBattlefieldOrDiesSourceTriggeredAbility(new EnterpriseCEffect(), false));
        this.addAbility(new StationAbility());
        // 3+ | Flying
        this.addAbility(new StationLevelAbility(3).withLevelAbility(FlyingAbility.getInstance()).withPT(6, 6));
    }

    private USSEnterpriseCTimeTossed(USSEnterpriseCTimeTossed card) { super(card); }
    @Override
    public USSEnterpriseCTimeTossed copy() { return new USSEnterpriseCTimeTossed(this); }
}

class EnterpriseCEffect extends OneShotEffect {
    EnterpriseCEffect() {
        super(Outcome.DrawCard);
        staticText = "you may discard your hand. If you do, draw a card for each card discarded this way";
    }
    private EnterpriseCEffect(EnterpriseCEffect effect) { super(effect); }
    @Override
    public EnterpriseCEffect copy() { return new EnterpriseCEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        if (player == null || player.getHand().isEmpty()
                || !player.chooseUse(Outcome.DrawCard, "Discard your hand?", source, game)) return false;
        int discarded = player.discard(player.getHand().copy(), false, source, game).size();
        player.drawCards(discarded, source, game);
        return true;
    }
}
