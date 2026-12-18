package mage.cards.s;

import mage.abilities.Mode;
import mage.abilities.effects.common.continuous.ChangeTextTargetEffect;
import mage.abilities.keyword.EntwineAbility;
import mage.cards.CardImpl;
import mage.cards.CardSetInfo;
import mage.constants.CardType;
import mage.constants.Duration;
import mage.target.common.TargetSpellOrPermanent;
import mage.util.TextChange;

import java.util.UUID;

public final class SpectralShift extends CardImpl {
    public SpectralShift(UUID ownerId, CardSetInfo setInfo) {
        super(ownerId, setInfo, new CardType[]{CardType.INSTANT}, "{1}{U}");

        // Choose one --
        // * Change the text of target spell or permanent by replacing all instances of one basic land type with another.
        this.getSpellAbility().addEffect(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.BASIC_LAND_TYPE));
        this.getSpellAbility().addTarget(new TargetSpellOrPermanent());

        // * Change the text of target spell or permanent by replacing all instances of one color word with another.
        Mode mode = new Mode(new ChangeTextTargetEffect(Duration.EndOfGame, TextChange.Kind.COLOR));
        mode.addTarget(new TargetSpellOrPermanent());
        this.getSpellAbility().addMode(mode);

        // Entwine {2}
        this.addAbility(new EntwineAbility("{2}"));
    }

    private SpectralShift(final SpectralShift card) {
        super(card);
    }

    @Override
    public SpectralShift copy() {
        return new SpectralShift(this);
    }
}
