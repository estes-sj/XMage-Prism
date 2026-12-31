package mage.server.web;

import org.junit.jupiter.api.Test;

import java.net.InetAddress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RemoteServersTest {

    @Test
    void readsTheList() {
        assertThat(RemoteServers.parse(RemoteServers.DEFAULTS)).extracting(RemoteServers.Server::host).containsExactly("beta.xmage.today");
        assertThat(RemoteServers.parse("Mine=Example.org, bad, Other=x.org:abc")).containsExactly(new RemoteServers.Server("Mine", "example.org", 17171));
    }

    @Test
    void anAddressSomebodyTypedHasNoName() {
        assertThat(RemoteServers.nameOf(" Beta.xmage.today", 17171)).isEqualTo("XMage beta");
        assertThat(RemoteServers.nameOf("beta.xmage.today", 4444)).isEqualTo("Another server");
        assertThat(RemoteServers.nameOf("home.example.org", 17171)).isEqualTo("Another server");
    }

    @Test
    void anotherVersionIsNamedInPlainWords() {
        String why = "Remote task error: " + new mage.remote.MageVersionException(mage.server.Main.getVersion(), mage.server.Main.getVersion());
        assertThat(RemoteLink.wrongVersion("beta.example", why, "1")).isEqualTo("beta.example runs another version of XMage (" + mage.server.Main.getVersion().toString(false) + ", here it is 1). Signing in there works again once both run the same version. Until then you can play on this server.");
        assertThat(RemoteLink.wrongVersion("old.example", "mage.remote.MageVersionException: Wrong client version 2, expecting version 1.4.60-V1. Please update", "1")).contains("(1.4.60-V1, here it is 1)");
        assertThat(WebSession.safeMessage("mage.remote.Connection broke", "-")).isEqualTo("-");
        assertThat(RemoteLink.wrongVersion("beta.example", "Name taken", "1")).isEqualTo("Name taken");
    }

    @Test
    void anotherVersionIsNewsOnceAndShownUntilTheServersMatch() {
        String beta = "beta.xmage.today";
        assertThat(RemoteServers.seen(beta, "1.4.65-V1", "1.4.64-V1")).isTrue();
        assertThat(RemoteServers.seen(beta, "1.4.65-V1", "1.4.64-V1")).isFalse();
        assertThat(RemoteServers.seen(beta, null, "1.4.64-V1")).isFalse();
        assertThat(RemoteServers.offers().get(0).otherVersion()).isEqualTo("1.4.65-V1");
        assertThat(RemoteServers.seen(beta, "1.4.64-V1", "1.4.64-V1")).isFalse();
        assertThat(RemoteServers.offers().get(0).otherVersion()).isNull();
    }

    @Test
    void privateAddressesAreNotPublic() throws Exception {
        for (String ip : new String[]{"127.0.0.1", "10.1.2.3", "192.168.1.25", "172.16.0.1", "169.254.1.1", "100.64.0.1", "0.0.0.0", "0.1.2.3", "198.18.0.1", "240.0.0.1",
                "255.255.255.255", "::1", "fd00::1", "::ffff:10.0.0.1", "64:ff9b::a00:1", "2002:a00:1::1"}) {
            assertThat(RemoteServers.isPublic(InetAddress.getByName(ip))).as(ip).isFalse();
        }
        assertThat(RemoteServers.isPublic(InetAddress.getByName("1.1.1.1"))).isTrue();
        assertThat(RemoteServers.isPublic(InetAddress.getByName("198.20.0.1"))).isTrue();
        assertThat(RemoteServers.isPublic(InetAddress.getByName("2606:4700::1111"))).isTrue();
    }

    @Test
    void anUnlistedHostIsRefusedUnlessCustomHostsAreAllowed() {
        // REMOTE_CUSTOM is not set in the test environment
        assertThatThrownBy(() -> RemoteServers.check("192.168.1.25", 17171)).hasMessageContaining("only connects");
    }
}
