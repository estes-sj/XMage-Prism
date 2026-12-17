package mage.cards.g;

import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.EntersBattlefieldTriggeredAbility;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.costs.mana.GenericManaCost;
import mage.abilities.costs.mana.ManaCostsImpl;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.continuous.BoostEquippedEffect;
import mage.abilities.keyword.EquipAbility;
import mage.abilities.common.SimpleActivatedAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.constants.Outcome;
import mage.constants.SubType;
import mage.constants.SuperType;
import mage.filter.FilterPermanent;
import mage.filter.common.FilterControlledPermanent;
import mage.game.Game;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.TokenImpl;
import mage.target.TargetPermanent;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Analogs: Dain Ironfoot (Equipment token, attach), Assimilation Aegis / Spark Double (copy effects via game.copyPermanent).
 */
public final class GwyndalaTheProgeny extends CardImpl {

    private static final FilterPermanent filter = new FilterControlledPermanent(SubType.EQUIPMENT, "Equipment you control");

    public GwyndalaTheProgeny(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{U}");

        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.VAU_NAKAT);
        this.subtype.add(SubType.ADVISOR);
        this.power = new MageInt(1);
        this.toughness = new MageInt(1);

        // When Gwyndala enters, create a colorless Equipment artifact token named Neuroflux Heirloom with "Equipped creature gets +1/+1" and equip {2}. Attach it to Gwyndala.
        this.addAbility(new EntersBattlefieldTriggeredAbility(new GwyndalaCreateEffect()));

        // {2}: Each Equipment token you control becomes a copy of target Equipment you control until end of turn.
        Ability ability = new SimpleActivatedAbility(new GwyndalaCopyEffect(), new GenericManaCost(2));
        ability.addTarget(new TargetPermanent(filter));
        this.addAbility(ability);
    }

    private GwyndalaTheProgeny(final GwyndalaTheProgeny card) {
        super(card);
    }

    @Override
    public GwyndalaTheProgeny copy() {
        return new GwyndalaTheProgeny(this);
    }
}

class NeurofluxHeirloomToken extends TokenImpl {

    NeurofluxHeirloomToken() {
        super("Neuroflux Heirloom", "colorless Equipment artifact token named Neuroflux Heirloom with \"Equipped creature gets +1/+1\" and equip {2}");
        cardType.add(CardType.ARTIFACT);
        subtype.add(SubType.EQUIPMENT);
        this.addAbility(new SimpleStaticAbility(new BoostEquippedEffect(1, 1)));
        this.addAbility(new EquipAbility(Outcome.BoostCreature, new GenericManaCost(2), false));
    }

    private NeurofluxHeirloomToken(final NeurofluxHeirloomToken token) {
        super(token);
    }

    @Override
    public NeurofluxHeirloomToken copy() {
        return new NeurofluxHeirloomToken(this);
    }
}

class GwyndalaCreateEffect extends OneShotEffect {

    GwyndalaCreateEffect() {
        super(Outcome.Benefit);
        staticText = "create a colorless Equipment artifact token named Neuroflux Heirloom with "
                + "\"Equipped creature gets +1/+1\" and equip {2}. Attach it to {this}";
    }

    private GwyndalaCreateEffect(final GwyndalaCreateEffect effect) {
        super(effect);
    }

    @Override
    public GwyndalaCreateEffect copy() {
        return new GwyndalaCreateEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        NeurofluxHeirloomToken token = new NeurofluxHeirloomToken();
        token.putOntoBattlefield(1, game, source, source.getControllerId());
        Permanent gwyndala = source.getSourcePermanentIfItStillExists(game);
        if (gwyndala == null) {
            return true; // left the battlefield, the token stays unattached
        }
        for (UUID tokenId : token.getLastAddedTokenIds()) {
            Permanent equipment = game.getPermanent(tokenId);
            if (equipment != null) {
                gwyndala.addAttachment(equipment.getId(), source, game);
            }
        }
        return true;
    }
}

class GwyndalaCopyEffect extends OneShotEffect {

    GwyndalaCopyEffect() {
        super(Outcome.Copy);
        staticText = "each Equipment token you control becomes a copy of target Equipment you control until end of turn";
    }

    private GwyndalaCopyEffect(final GwyndalaCopyEffect effect) {
        super(effect);
    }

    @Override
    public GwyndalaCopyEffect copy() {
        return new GwyndalaCopyEffect(this);
    }

    @Override
    public boolean apply(Game game, Ability source) {
        Permanent target = game.getPermanent(getTargetPointer().getFirst(game, source));
        if (target == null) {
            return false;
        }
        List<Permanent> tokens = new ArrayList<>();
        for (Permanent permanent : game.getBattlefield().getAllActivePermanents(source.getControllerId())) {
            if (permanent instanceof mage.game.permanent.PermanentToken && permanent.hasSubtype(SubType.EQUIPMENT, game)) {
                tokens.add(permanent);
            }
        }
        for (Permanent token : tokens) {
            game.copyPermanent(Duration.EndOfTurn, target, token.getId(), source, null);
        }
        return true;
    }
}
