package mage.cards.k;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.DealsCombatDamageToAPlayerTriggeredAbility;
import mage.abilities.common.PlayCardTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.ExileFaceDownYouMayPlayAsLongAsExiledTargetEffect;
import mage.abilities.effects.common.continuous.GainAbilitySourceEffect;
import mage.abilities.keyword.DeathtouchAbility;
import mage.abilities.keyword.IndestructibleAbility;
import mage.cards.Card;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.cards.CardsImpl;
import mage.constants.*;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.players.Player;
import mage.target.targetpointer.FixedTarget;

import java.util.UUID;

/**
 * @author Prism
 */
public final class KlawMasterOfSound extends CardImpl {

    public KlawMasterOfSound(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{B}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.ELEMENTAL);
        this.subtype.add(SubType.ROGUE);
        this.subtype.add(SubType.VILLAIN);
        this.power = new MageInt(3);
        this.toughness = new MageInt(3);

        // Deathtouch
        this.addAbility(DeathtouchAbility.getInstance());

        // Whenever you play a card from exile, Klaw gains indestructible until end of turn.
        this.addAbility(new KlawMasterOfSoundPlayAbility());

        // Whenever Klaw deals combat damage to a player, look at the top card of that player's library, then exile it face down.
        // You may play it for as long as it remains exiled. Mana of any type can be spent to cast a spell this way.
        this.addAbility(new DealsCombatDamageToAPlayerTriggeredAbility(new KlawMasterOfSoundEffect(), false, true));
    }

    private KlawMasterOfSound(final KlawMasterOfSound card) {
        super(card);
    }

    @Override
    public KlawMasterOfSound copy() {
        return new KlawMasterOfSound(this);
    }
}

class KlawMasterOfSoundPlayAbility extends PlayCardTriggeredAbility {

    KlawMasterOfSoundPlayAbility() {
        super(TargetController.YOU, Zone.BATTLEFIELD,
                new GainAbilitySourceEffect(IndestructibleAbility.getInstance(), Duration.EndOfTurn));
        setTriggerPhrase("Whenever you play a card from exile, ");
    }

    private KlawMasterOfSoundPlayAbility(final KlawMasterOfSoundPlayAbility ability) {
        super(ability);
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        return super.checkTrigger(event, game) && event.getZone() == Zone.EXILED;
    }

    @Override
    public KlawMasterOfSoundPlayAbility copy() {
        return new KlawMasterOfSoundPlayAbility(this);
    }
}

class KlawMasterOfSoundEffect extends OneShotEffect {

    KlawMasterOfSoundEffect() {
        super(Outcome.Benefit);
        staticText = "look at the top card of that player's library, then exile it face down. "
                + "You may play it for as long as it remains exiled. "
                + "Mana of any type can be spent to cast a spell this way";
    }

    private KlawMasterOfSoundEffect(final KlawMasterOfSoundEffect effect) {
        super(effect);
    }

    @Override
    public KlawMasterOfSoundEffect copy() {
        return new KlawMasterOfSoundEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Player controller = game.getPlayer(source.getControllerId());
        Player damaged = game.getPlayer(getTargetPointer().getFirst(game, source));
        if (controller == null || damaged == null) {
            return false;
        }
        Card card = damaged.getLibrary().getFromTop(game);
        if (card == null) {
            return false;
        }
        controller.lookAtCards(source, null, new CardsImpl(card), game);
        return new ExileFaceDownYouMayPlayAsLongAsExiledTargetEffect(false, CastManaAdjustment.AS_THOUGH_ANY_MANA_TYPE)
                .setTargetPointer(new FixedTarget(card, game))
                .apply(game, source);
    }
}
