package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TurnstileTest {

    @Test
    void acceptsOnlyOurActionAndHosts() throws Exception {
        String hosts = "xmageprism.com, localhost";
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"register\",\"hostname\":\"xmageprism.com\"}"), hosts)).isTrue();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"register\",\"hostname\":\"LOCALHOST\"}"), hosts)).isTrue();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"register\",\"hostname\":\"evil.example\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"login\",\"hostname\":\"localhost\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":false,\"action\":\"register\",\"hostname\":\"localhost\"}"), hosts)).isFalse();
        assertThat(Turnstile.accepted(Json.parse("{\"success\":true,\"action\":\"register\",\"hostname\":\"any.example\"}"), "")).isTrue();
    }

    @Test
    void refusesMissingOrHugeTokensWithoutAsking() {
        assertThat(Turnstile.verify("", "")).isFalse();
        assertThat(Turnstile.verify("x".repeat(2049), "")).isFalse();
    }
}
