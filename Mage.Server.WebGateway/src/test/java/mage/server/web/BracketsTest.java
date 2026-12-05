package mage.server.web;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class BracketsTest {

    private static Brackets.Card card(String name, String... rules) {
        return new Brackets.Card(name, List.of(rules));
    }

    private static final Brackets.Card BEARS = card("Grizzly Bears");
    private static final Brackets.Card TIME_WARP = card("Time Warp", "Target player takes an extra turn after this one.");

    @Test
    void aCleanListIsBracketOneToTwo() {
        assertThat(Brackets.classify(List.of(BEARS, card("Sol Ring", "{T}: Add {C}{C}."))).bracket()).isEqualTo(2);
    }

    @Test
    void oneToThreeGameChangersOrOneExtraTurnIsBracketThree() {
        assertThat(Brackets.classify(List.of(BEARS, card("Rhystic Study"), card("Cyclonic Rift"))).bracket()).isEqualTo(3);
        assertThat(Brackets.classify(List.of(BEARS, TIME_WARP)).bracket()).isEqualTo(3);
    }

    @Test
    void moreGameChangersLandDenialOrChainedTurnsIsBracketFour() {
        assertThat(Brackets.classify(List.of(card("Rhystic Study"), card("Cyclonic Rift"), card("Mana Vault"), card("Demonic Tutor"))).bracket()).isEqualTo(4);
        assertThat(Brackets.classify(List.of(card("Armageddon", "Destroy all lands."))).bracket()).isEqualTo(4);
        assertThat(Brackets.classify(List.of(card("Not On The List", "Destroy all artifacts, creatures, and lands."), BEARS)).landDenial()).containsExactly("Not On The List");
        assertThat(Brackets.classify(List.of(card("Tragic Arrogance", "Then each player sacrifices all other nonland permanents they control."))).landDenial()).isEmpty();
        assertThat(Brackets.classify(List.of(card("Not Listed Either", "Each player sacrifices half the lands they control, rounded up."))).bracket()).isEqualTo(4);
        assertThat(Brackets.classify(List.of(card("Wrath of God", "Destroy all creatures. They can't be regenerated."))).landDenial()).isEmpty();
        assertThat(Brackets.classify(List.of(TIME_WARP, card("Temporal Manipulation", "Take an extra turn after this one."))).bracket()).isEqualTo(4);
    }

    @Test
    void theReasonsNameTheCards() {
        Brackets.Result r = Brackets.classify(List.of(card("The One Ring"), card("Demonic Tutor", "Search your library for a card, put that card into your hand, then shuffle.")));
        assertThat(r.why()).contains("2 Game Changers").contains("The One Ring");
        assertThat(r.tutors()).containsExactly("Demonic Tutor");
    }
}
