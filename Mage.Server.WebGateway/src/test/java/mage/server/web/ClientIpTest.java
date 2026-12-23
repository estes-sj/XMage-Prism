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

    @Test
    void directOnlyFromPrivateAddressesWithoutProxyHeaders() throws Exception {
        assertThat(WebSession.direct(InetAddress.getByName("172.22.0.1"), null, "")).isTrue();
        assertThat(WebSession.direct(InetAddress.getByName("127.0.0.1"), "", null)).isTrue();
        assertThat(WebSession.direct(InetAddress.getByName("172.22.0.1"), null, "198.51.100.2")).isFalse();
        assertThat(WebSession.direct(InetAddress.getByName("172.22.0.1"), "198.51.100.1", null)).isFalse();
        assertThat(WebSession.direct(InetAddress.getByName("203.0.113.7"), null, null)).isFalse();
        assertThat(WebSession.direct(null, null, null)).isFalse();
    }

    @Test
    void aListOfProxiesTrustsOnlyThose() throws Exception {
        assertThat(WebSession.trustedPeer(InetAddress.getByName("172.20.0.1"), "172.20.0.1, 10.0.0.9")).isTrue();
        assertThat(WebSession.trustedPeer(InetAddress.getByName("192.168.1.40"), "172.20.0.1")).isFalse();
        assertThat(WebSession.trustedPeer(InetAddress.getByName("192.168.1.40"), "")).isTrue();
        assertThat(WebSession.trustedPeer(null, "172.20.0.1")).isFalse();
    }

    @Test
    void oneIpv6NetworkCountsAsOneAddress() {
        assertThat(WebSession.network("2001:db8:5:1::1")).isEqualTo(WebSession.network("2001:db8:5:1:ffff::9")).isNotEqualTo(WebSession.network("2001:db8:5:2::1"));
        assertThat(WebSession.network("203.0.113.7")).isEqualTo("203.0.113.7");
        assertThat(WebSession.network("not:an address")).isEqualTo("not:an address");
    }
}
