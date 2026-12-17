package mage.cards.u;

import java.util.UUID;
import mage.MageInt;
import mage.abilities.Ability;
import mage.abilities.common.AttacksTriggeredAbility;
import mage.abilities.effects.OneShotEffect;
import mage.abilities.effects.common.CreateTokenEffect;
import mage.abilities.keyword.FlyingAbility;
import mage.abilities.keyword.StationAbility;
import mage.abilities.keyword.StationLevelAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.*;
import mage.game.Game;
import mage.game.permanent.token.TokenImpl;

public final class USSStargazerHereAndThere extends CardImpl {
    public USSStargazerHereAndThere(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.ARTIFACT}, "{3}");
        this.supertype.add(SuperType.LEGENDARY);
        this.subtype.add(SubType.SPACECRAFT);
        this.addAbility(new StationAbility());
        // 6+ | Flying. Picard Maneuver -- Whenever this Spacecraft attacks, create a tapped and attacking 4/3 token. Exile that token at end of combat.
        this.addAbility(new StationLevelAbility(6)
                .withLevelAbility(FlyingAbility.getInstance())
                .withLevelAbility(new AttacksTriggeredAbility(new StargazerEffect()))
                .withPT(4, 3));
    }

    private USSStargazerHereAndThere(USSStargazerHereAndThere card) { super(card); }
    @Override
    public USSStargazerHereAndThere copy() { return new USSStargazerHereAndThere(this); }
}

class StargazerEffect extends OneShotEffect {
    StargazerEffect() {
        super(Outcome.PutCreatureInPlay);
        staticText = "create a tapped and attacking 4/3 colorless Spacecraft Illusion artifact creature token with flying. Exile that token at end of combat";
    }
    private StargazerEffect(StargazerEffect effect) { super(effect); }
    @Override
    public StargazerEffect copy() { return new StargazerEffect(this); }

    @Override
    public boolean apply(Game game, Ability source) {
        CreateTokenEffect effect = new CreateTokenEffect(new StargazerIllusionToken(), 1, true, true);
        effect.apply(game, source);
        effect.removeTokensCreatedAt(game, source, true, PhaseStep.END_COMBAT, TargetController.ANY);
        return true;
    }
}

class StargazerIllusionToken extends TokenImpl {
    StargazerIllusionToken() {
        super("Spacecraft Illusion Token", "4/3 colorless Spacecraft Illusion artifact creature token with flying");
        cardType.add(CardType.ARTIFACT);
        cardType.add(CardType.CREATURE);
        subtype.add(SubType.SPACECRAFT);
        subtype.add(SubType.ILLUSION);
        power = new MageInt(4);
        toughness = new MageInt(3);
        addAbility(FlyingAbility.getInstance());
    }
    private StargazerIllusionToken(StargazerIllusionToken token) { super(token); }
    @Override
    public StargazerIllusionToken copy() { return new StargazerIllusionToken(this); }
}
