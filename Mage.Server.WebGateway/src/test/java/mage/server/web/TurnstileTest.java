package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TurnstileTest {

    @Test
    void acceptsOnlyOurActionAndHosts() throws Exception {
        String hosts = "xmageprism.com, localhost";
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"signin\",\"hostname\":\"xmageprism.com\"}"), hosts)).isTrue();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"signin\",\"hostname\":\"LOCALHOST\"}"), hosts)).isTrue();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"signin\",\"hostname\":\"evil.example\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"login\",\"hostname\":\"localhost\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":false,\"action\":\"signin\",\"hostname\":\"localhost\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"signin\",\"hostname\":\"any.example\"}"), "")).isTrue();
    }

    @Test
    void refusesMissingOrHugeTokensWithoutAsking() {
        assertThat(Turnstile.verify("", "")).isFalse();
        assertThat(Turnstile.verify("x".repeat(2049), "")).isFalse();
    }

    @Test
    void passHoldsForItsAddressUntilItExpires() {
        long now = 1_000_000L;
        String pass = Turnstile.pass("198.51.100.1", now + 60_000);
        assertThat(Turnstile.passValid(pass, "198.51.100.1", now)).isTrue();
        assertThat(Turnstile.passValid(pass, "198.51.100.2", now)).isFalse();
        assertThat(Turnstile.passValid(pass, "198.51.100.1", now + 60_000)).isFalse();
        assertThat(Turnstile.passValid((now + 999_999) + pass.substring(pass.indexOf('.')), "198.51.100.1", now)).isFalse();
        assertThat(Turnstile.passValid("", "198.51.100.1", now)).isFalse();
        assertThat(Turnstile.passValid("x.y", "198.51.100.1", now)).isFalse();
        assertThat(Turnstile.passValid(null, "198.51.100.1", now)).isFalse();
    }
}
