package mage.cards.c;

import java.util.UUID;
import mage.MageInt;
import mage.MageObject;
import mage.abilities.Ability;
import mage.abilities.common.SimpleStaticAbility;
import mage.abilities.dynamicvalue.common.StrangeNewWorldsValue;
import mage.abilities.effects.common.continuous.SetBasePowerToughnessSourceEffect;
import mage.abilities.effects.EntersBattlefieldEffect;
import mage.abilities.effects.common.CopyPermanentEffect;
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.filter.StaticFilters;
import mage.game.Game;
import mage.util.functions.CopyApplier;

public final class ColossalCloneMaster extends CardImpl {
    private static final CopyApplier applier = new CopyApplier() {
        @Override
        public boolean apply(Game game, MageObject blueprint, Ability source, UUID copyToObjectId) {
            blueprint.removeSuperType(SuperType.LEGENDARY);
            blueprint.getAbilities().add(new SimpleStaticAbility(Zone.ALL,
                    new SetBasePowerToughnessSourceEffect(StrangeNewWorldsValue.instance)));
            return true;
        }
    };

    public ColossalCloneMaster(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{5}{U}");
        this.subtype.add(SubType.GIANT);
        this.power = new MageInt(0);
        this.toughness = new MageInt(0);
        // Strange new worlds -- You may have this creature enter as a copy of any creature on the battlefield, except it isn't legendary
        // and it has "This creature's power and toughness are each equal to the number of differently named lands you control."
        this.addAbility(new SimpleStaticAbility(Zone.ALL, new EntersBattlefieldEffect(
                new CopyPermanentEffect(StaticFilters.FILTER_PERMANENT_CREATURE, applier)
                        .setText("you may have this creature enter as a copy of any creature on the battlefield, except it isn't legendary "
                                + "and it has \"This creature's power and toughness are each equal to the number of differently named lands you control.\""),
                "", true)).setAbilityWord(AbilityWord.STRANGE_NEW_WORLDS).addHint(StrangeNewWorldsHint.instance));
    }

    private ColossalCloneMaster(ColossalCloneMaster card) { super(card); }
    @Override
    public ColossalCloneMaster copy() { return new ColossalCloneMaster(this); }
}
