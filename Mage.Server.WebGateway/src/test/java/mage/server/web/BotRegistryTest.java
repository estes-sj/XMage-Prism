package mage.server.web;

import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class BotRegistryTest {

    @Test
    void keys() {
        assertThat(BotRegistry.keyValid("abc", "x, abc ,y")).isTrue();
        assertThat(BotRegistry.keyValid("ab", "abc")).isFalse();
        assertThat(BotRegistry.keyValid("", "abc")).isFalse();
        assertThat(BotRegistry.keyValid("abc", null)).isFalse();
        assertThat(BotRegistry.keyValid("abc", " ")).isFalse();
    }

    @Test
    void namesFitTheEngineAndDoNotClash() {
        assertThat(BotRegistry.botName("Oxide", Set.of())).isEqualTo("Oxide_bot");
        assertThat(BotRegistry.botName("Oxide", Set.of("oxide_bot"))).isEqualTo("Oxide2_bot");
        assertThat(BotRegistry.botName("Oxide", Set.of("Oxide_bot", "Oxide2_bot"))).isEqualTo("Oxide3_bot");
        assertThat(BotRegistry.botName("A very long (name)", Set.of())).isEqualTo("Averylong_bot").hasSizeLessThanOrEqualTo(14);
        assertThat(BotRegistry.botName("!!", Set.of())).isEqualTo("Bot_bot");
        assertThat(BotRegistry.isBotName("Oxide2_BOT")).isTrue();
        assertThat(BotRegistry.isBotName("Robot")).isFalse();
    }

    @Test
    void claimHoldAndJoin() {
        BotRegistry<String> r = new BotRegistry<>();
        assertThat(r.claim("")).isNull();
        r.add("b1", "Oxide");
        r.add("b2", "Oxide");
        assertThat(r.idle()).containsExactly("Oxide");
        assertThat(r.claim("")).isEqualTo("b1");
        assertThat(r.idle()).containsExactly("Oxide");

        UUID table = UUID.randomUUID();
        r.hold(table, "b1", "owner", true);
        assertThat(r.mayJoin(table, "someone")).isFalse();
        assertThat(r.mayJoin(table, "b2")).isFalse();
        assertThat(r.mayJoin(table, "b1")).isTrue();
        assertThat(r.mayJoin(UUID.randomUUID(), "someone")).isTrue();
        assertThat(r.drop(table).owner()).isEqualTo("owner");
        assertThat(r.drop(table)).isNull();
        assertThat(r.mayJoin(table, "someone")).isTrue();

        r.release("b1");
        assertThat(r.idle()).containsExactly("Oxide");
        r.release("gone");
        assertThat(r.online()).isEqualTo(2);
    }

    @Test
    void aSeatCanAskForOneOfTheBots() {
        BotRegistry<String> r = new BotRegistry<>();
        r.add("old", "Oxide");
        r.add("new", BotRegistry.kindOf("OxideV2"));
        r.add("new, second seat", "OxideV2");
        assertThat(r.idle()).containsExactly("Oxide", "OxideV2");
        assertThat(r.claim("OxideV2")).isEqualTo("new");
        assertThat(r.claim("OxideV2")).isEqualTo("new, second seat");
        assertThat(r.claim("OxideV2")).isNull();
        assertThat(r.idle()).containsExactly("Oxide");
        assertThat(r.claim("")).isEqualTo("old");
        assertThat(BotRegistry.botName("OxideV2", Set.of("OxideV2_bot"))).isEqualTo("OxideV22_bot").hasSizeLessThanOrEqualTo(14);
    }

    @Test
    void seatsThatSignInTogetherGetDifferentNames() {
        BotRegistry<String> r = new BotRegistry<>();
        assertThat(r.name("b1", "OxideV2")).isEqualTo("OxideV2_bot");
        assertThat(r.name("b2", "OxideV2")).isEqualTo("OxideV22_bot");
        assertThat(r.name("b1", "OxideV2")).as("asked again").isEqualTo("OxideV2_bot");
        r.remove("b1");
        assertThat(r.name("b3", "OxideV2")).isEqualTo("OxideV2_bot");
    }

    @Test
    void aBotThatLeavesFreesItsHolds() {
        BotRegistry<String> r = new BotRegistry<>();
        r.add("b1", "Oxide");
        UUID table = UUID.randomUUID();
        r.hold(table, r.claim(""), "owner", false);
        r.remove("b1");
        assertThat(r.held(table)).isNull();
        assertThat(r.online()).isZero();
    }

    @Test
    void tooManyBots() {
        java.util.Set<String> taken = new java.util.HashSet<>(Set.of("X_bot"));
        for (int i = 2; i < 10; i++) taken.add("X" + i + "_bot");
        assertThatThrownBy(() -> BotRegistry.botName("X", taken)).hasMessageContaining("Too many");
    }
}
