package mage.server.web;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The other XMage servers a player may play on through this gateway. The gateway connects to them itself, so a host a
 * player types would let anyone use this server to reach machines behind it: only the listed servers are allowed, and
 * when REMOTE_CUSTOM allows other hosts, never one on a loopback, private or link-local address.
 *
 * REMOTE_SERVERS lists them as "Name=host:port,Name=host:port"; unset or empty, it is the public beta server.
 */
final class RemoteServers {

    record Server(String name, String host, int port) {
    }

    static final String DEFAULTS = "XMage beta=beta.xmage.today:17171";

    private RemoteServers() {
    }

    static List<Server> listed() {
        // compose passes an unset variable as empty
        String text = System.getenv("REMOTE_SERVERS");
        return parse(text == null || text.isBlank() ? DEFAULTS : text);
    }

    /** A listed server as the sign-in page gets it; `otherVersion` is its XMage version when that is not ours, so no sign-in works there. */
    record Offer(String name, String host, int port, String otherVersion) {
    }

    /** by host: the version it had when last asked, only while it is not ours */
    private static final java.util.Map<String, String> OTHER = new java.util.concurrent.ConcurrentHashMap<>();

    static List<Offer> offers() {
        return listed().stream().map(s -> new Offer(s.name(), s.host(), s.port(), OTHER.get(s.host()))).toList();
    }

    /** Notes the version a server has, null when it did not say. True when it is another one than ours and that is news. */
    static boolean seen(String host, String version, String ours) {
        if (version == null) return false;
        if (version.equals(ours)) {
            OTHER.remove(host);
            return false;
        }
        return !version.equals(OTHER.put(host, version));
    }

    /** What the list calls this server. An address a player typed is not kept anywhere. */
    static String nameOf(String host, int port) {
        String h = host.trim().toLowerCase(Locale.ROOT);
        return listed().stream().filter(s -> s.host().equals(h) && s.port() == port).map(Server::name).findFirst().orElse("Another server");
    }

    static boolean customAllowed() {
        return "true".equalsIgnoreCase(System.getenv("REMOTE_CUSTOM"));
    }

    static List<Server> parse(String text) {
        List<Server> out = new ArrayList<>();
        for (String part : text.split(",")) {
            String[] nameAndPlace = part.split("=", 2);
            if (nameAndPlace.length != 2) continue;
            String[] hostAndPort = nameAndPlace[1].trim().split(":", 2);
            try {
                out.add(new Server(nameAndPlace[0].trim(), hostAndPort[0].trim().toLowerCase(Locale.ROOT), hostAndPort.length > 1 ? Integer.parseInt(hostAndPort[1].trim()) : 17171));
            } catch (NumberFormatException e) {
                // a wrong entry is left out
            }
        }
        return out;
    }

    /**
     * Refuses a host this gateway may not connect to, with the reason a player can read. Returns the host to connect to:
     * a typed one as the address that was checked, so a second lookup cannot answer with a private one (DNS rebinding).
     */
    static String check(String host, int port) throws UnknownHostException {
        String h = host == null ? "" : host.trim().toLowerCase(Locale.ROOT);
        if (listed().stream().anyMatch(s -> s.host().equals(h) && s.port() == port)) return h;
        if (!customAllowed()) {
            throw new IllegalArgumentException("This server only connects to the XMage servers in its list.");
        }
        if (!h.matches("[a-z0-9.-]{1,253}") || port < 1024 || port > 65535) {
            throw new IllegalArgumentException("That is not a server address (host name, and a port from 1024).");
        }
        InetAddress[] all = InetAddress.getAllByName(h);
        for (InetAddress a : all) {
            if (!isPublic(a)) {
                throw new IllegalArgumentException("That address is on a private network.");
            }
        }
        return all[0] instanceof java.net.Inet6Address ? "[" + all[0].getHostAddress() + "]" : all[0].getHostAddress();
    }

    static boolean isPublic(InetAddress a) {
        if (a.isLoopbackAddress() || a.isAnyLocalAddress() || a.isLinkLocalAddress() || a.isSiteLocalAddress() || a.isMulticastAddress()) {
            return false;
        }
        byte[] b = a.getAddress();
        // carrier-grade NAT 100.64/10 and IPv6 unique local fc00::/7 are private too
        if (b.length == 4 && (b[0] & 0xff) == 100 && (b[1] & 0xc0) == 64) return false;
        // "this network" 0/8, the test network 198.18/15 and the reserved 240/4 are no player's server
        if (b.length == 4 && (b[0] == 0 || (b[0] & 0xff) == 198 && (b[1] & 0xfe) == 18 || (b[0] & 0xf0) == 0xf0)) return false;
        // 64:ff9b::/96 (NAT64) and 2002::/16 (6to4) carry an IPv4 address, which may be a private one
        if (b.length == 16 && (b[0] == 0 && b[1] == 0x64 && (b[2] & 0xff) == 0xff && (b[3] & 0xff) == 0x9b || b[0] == 0x20 && b[1] == 0x02)) return false;
        return !(b.length == 16 && (b[0] & 0xfe) == 0xfc);
    }
}
