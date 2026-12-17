package mage.cards.j;

import java.util.*;
import mage.MageInt;
import mage.Mana;
import mage.abilities.*;
import mage.abilities.common.*;
import mage.abilities.common.delayed.*;
import mage.abilities.costs.*;
import mage.abilities.costs.common.*;
import mage.abilities.costs.mana.*;
import mage.abilities.dynamicvalue.*;
import mage.abilities.dynamicvalue.common.*;
import mage.abilities.effects.*;
import mage.abilities.effects.common.*;
import mage.abilities.effects.common.continuous.*;
import mage.abilities.effects.common.counter.*;
import mage.abilities.effects.keyword.*;
import mage.abilities.keyword.*;
import mage.abilities.triggers.*;
import mage.cards.*;
import mage.constants.*;
import mage.counters.CounterType;
import mage.filter.*;
import mage.filter.common.*;
import mage.filter.predicate.*;
import mage.filter.predicate.mageobject.*;
import mage.filter.predicate.permanent.*;
import mage.game.Game;
import mage.game.events.GameEvent;
import mage.abilities.hint.common.StrangeNewWorldsHint;
import mage.game.permanent.Permanent;
import mage.game.permanent.token.*;
import mage.players.Player;
import mage.target.*;
import mage.target.common.*;
import mage.target.targetadjustment.*;
import mage.target.targetpointer.*;
import mage.util.*;
import mage.watchers.common.*;

public final class JadziaDaxLivingLegacy extends CardImpl {
    public JadziaDaxLivingLegacy(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.CREATURE}, "{1}{G}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.TRILL);
        this.subtype.add(SubType.SCIENTIST);
        this.power = new MageInt(0);
        this.toughness = new MageInt(1);
        // At the beginning of your first main phase, put a +1/+1 counter on Jadzia Dax, then add an amount of {G} equal to the number of counters on her.
        this.addAbility(new BeginningOfFirstMainTriggeredAbility(TargetController.YOU, new JadziaDaxLivingLegacyEffect(), false));
        // Transfer Symbiont -- {2}{G}, Discard this card: Put two +1/+1 counters on target creature.
        Ability ability = new SimpleActivatedAbility(Zone.HAND, new AddCountersTargetEffect(CounterType.P1P1.createInstance(2)), new ManaCostsImpl<>("{2}{G}"));
        ability.addCost(new DiscardSourceCost());
        ability.addTarget(new TargetCreaturePermanent());
        this.addAbility(ability.withFlavorWord("Transfer Symbiont"));
    }

    private JadziaDaxLivingLegacy(JadziaDaxLivingLegacy card) { super(card); }
    @Override
    public JadziaDaxLivingLegacy copy() { return new JadziaDaxLivingLegacy(this); }
}

class JadziaDaxLivingLegacyEffect extends OneShotEffect {
    JadziaDaxLivingLegacyEffect() {
        super(Outcome.PutManaInPool);
        staticText = "put a +1/+1 counter on {this}, then add an amount of {G} equal to the number of counters on her";
    }
    private JadziaDaxLivingLegacyEffect(JadziaDaxLivingLegacyEffect effect) { super(effect); }
    @Override
    public JadziaDaxLivingLegacyEffect copy() { return new JadziaDaxLivingLegacyEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        Player player = game.getPlayer(source.getControllerId());
        Permanent self = source.getSourcePermanentIfItStillExists(game);
        if (player == null || self == null) return false;
        self.addCounters(CounterType.P1P1.createInstance(), source.getControllerId(), source, game);
        int amount = self.getCounters(game).values().stream().mapToInt(c -> c.getCount()).sum();
        if (amount > 0) player.getManaPool().addMana(Mana.GreenMana(amount), game, source);
        return true;
    }
}
