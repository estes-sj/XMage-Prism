package mage.cards.m;

import mage.MageInt;
import mage.abilities.BatchTriggeredAbility;
import mage.abilities.TriggeredAbilityImpl;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.keyword.ProwessAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.SubType;
import mage.constants.Zone;
import mage.game.Game;
import mage.game.events.DamagedBatchForPlayersEvent;
import mage.game.events.DamagedPlayerEvent;
import mage.game.events.GameEvent;
import mage.game.permanent.token.RedElementalToken;

import java.util.UUID;

/**
 * @author Prism
 */
public final class MoltenLavamancer extends CardImpl {

    public MoltenLavamancer(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{2}{R}");

        this.subtype.add(SubType.ELEMENTAL);
        this.subtype.add(SubType.WARLOCK);
        this.subtype.add(SubType.VILLAIN);
        this.power = new MageInt(2);
        this.toughness = new MageInt(3);

        // Prowess
        this.addAbility(new ProwessAbility());

        // Whenever a source you control deals noncombat damage to one or more of your opponents during your turn,
        // you create a 1/1 red Elemental creature token. This ability triggers only once each turn.
        this.addAbility(new MoltenLavamancerTriggeredAbility().setTriggersLimitEachTurn(1));
    }

    private MoltenLavamancer(final MoltenLavamancer card) {
        super(card);
    }

    @Override
    public MoltenLavamancer copy() {
        return new MoltenLavamancer(this);
    }
}

class MoltenLavamancerTriggeredAbility extends TriggeredAbilityImpl implements BatchTriggeredAbility<DamagedPlayerEvent> {

    MoltenLavamancerTriggeredAbility() {
        super(Zone.BATTLEFIELD, new CreateTokenEffect(new RedElementalToken()));
        setTriggerPhrase("Whenever a source you control deals noncombat damage to one or more of your opponents during your turn, ");
    }

    private MoltenLavamancerTriggeredAbility(final MoltenLavamancerTriggeredAbility ability) {
        super(ability);
    }

    @Override
    public MoltenLavamancerTriggeredAbility copy() {
        return new MoltenLavamancerTriggeredAbility(this);
    }

    @Override
    public boolean checkEventType(GameEvent event, Game game) {
        return event.getType() == GameEvent.EventType.DAMAGED_BATCH_FOR_PLAYERS;
    }

    @Override
    public boolean checkEvent(DamagedPlayerEvent event, Game game) {
        return !event.isCombatDamage()
                && event.getAmount() > 0
                && game.getOpponents(getControllerId()).contains(event.getTargetId())
                && isControlledBy(game.getControllerId(event.getSourceId()));
    }

    @Override
    public boolean checkTrigger(GameEvent event, Game game) {
        return game.isActivePlayer(getControllerId())
                && !getFilteredEvents((DamagedBatchForPlayersEvent) event, game).isEmpty();
    }
}
