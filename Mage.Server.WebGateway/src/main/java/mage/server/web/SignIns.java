package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;

/**
 * "Stay signed in": random tokens that stand in for a registered name's password, one JSON file per name under saved/signins.
 * Only their hashes are kept. Each use gives a new token and ends the old one, and a new password ends them all.
 */
final class SignIns {

    static final long DAYS_30 = 30 * 24 * 3_600_000L;
    /** a used token works a little longer: the answer with the new one can get lost with the connection */
    static final long GRACE = 3_600_000L;
    /** browsers per name; the one that ends soonest makes room, so used tokens go first */
    static final int MAX = 10;
    static final String ENDED = "Your saved sign-in has ended. Enter your password.";
    /** not final for the tests */
    static Path dir = Paths.get("saved", "signins");
    private static final SecureRandom RANDOM = new SecureRandom();

    record Kept(String hash, long until) {
    }

    private SignIns() {
    }

    private static Path file(String user) {
        return dir.resolve(NameFiles.hex(user) + ".json");
    }

    // a plain hash is enough: a token is 256 random bits, nobody can guess through them
    private static String hash(String token) {
        try {
            return Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static List<Kept> of(String user, long now) throws IOException {
        List<Kept> list = new ArrayList<>(Json.loadShared(file(user), new TypeReference<List<Kept>>() {
        }, List.of()));
        list.removeIf(k -> k.until() <= now);
        return list;
    }

    private static void write(String user, List<Kept> list) throws IOException {
        Files.createDirectories(dir);
        Path f = file(user);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), list);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    private static String add(String user, List<Kept> list, long now) throws IOException {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        list.add(new Kept(hash(token), now + DAYS_30));
        list.sort(Comparator.comparingLong(Kept::until));
        write(user, list.subList(Math.max(0, list.size() - MAX), list.size()));
        return token;
    }

    /** A token for a player who has just proved the name. */
    static synchronized String issue(String user) throws IOException {
        long now = System.currentTimeMillis();
        return add(user, of(user, now), now);
    }

    /** The next token for a valid one, null when it is not (any more) one of the name's. */
    static String renew(String user, String token) throws IOException {
        return renew(user, token, System.currentTimeMillis());
    }

    static synchronized String renew(String user, String token, long now) throws IOException {
        List<Kept> list = of(user, now);
        String hash = hash(token);
        Kept used = list.stream().filter(k -> k.hash().equals(hash)).findFirst().orElse(null);
        if (used == null) {
            return null;
        }
        list.remove(used);
        list.add(new Kept(hash, Math.min(used.until(), now + GRACE)));
        return add(user, list, now);
    }

    /** Signed out in this browser. */
    static synchronized void forget(String user, String token) throws IOException {
        List<Kept> list = of(user, System.currentTimeMillis());
        String hash = hash(token);
        if (list.removeIf(k -> k.hash().equals(hash))) {
            write(user, list);
        }
    }

    /** Ends the sign-in of every browser. */
    static synchronized void forgetAll(String user) throws IOException {
        Files.deleteIfExists(file(user));
    }
}
