package mage.server.web;

import org.junit.jupiter.api.Test;

import java.net.InetAddress;

import static org.assertj.core.api.Assertions.assertThat;

class ClientIpTest {

    @Test
    void forwardedOnlyThroughOwnProxy() throws Exception {
        InetAddress proxy = InetAddress.getByName("172.22.0.5");
        InetAddress outside = InetAddress.getByName("203.0.113.7");
        assertThat(WebSession.clientIp(proxy, "198.51.100.1", "10.0.0.1, 198.51.100.2")).isEqualTo("198.51.100.1");
        assertThat(WebSession.clientIp(proxy, null, "6.6.6.6, 198.51.100.2")).isEqualTo("198.51.100.2");
        assertThat(WebSession.clientIp(proxy, "", null)).isEqualTo("172.22.0.5");
        assertThat(WebSession.clientIp(outside, "1.2.3.4", "1.2.3.4")).isEqualTo("203.0.113.7");
        assertThat(WebSession.clientIp(InetAddress.getByName("fd00::1"), "198.51.100.1", null)).isEqualTo("198.51.100.1");
        assertThat(WebSession.clientIp(null, "1.2.3.4", null)).isEmpty();
    }
}
