package mage.server;

/**
 * Lives in the server's package only to reach package-private members of {@link Session}.
 * Keep this class tiny: it is the one place the gateway depends on server internals beyond the public API.
 */
public final class WebGatewayAccess {

    private WebGatewayAccess() {
    }

    public static void setHost(Session session, String host) {
        session.setHost(host);
    }
}
