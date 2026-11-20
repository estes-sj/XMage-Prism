package mage.server.web;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * The recovery code of a registered name, one file per name under saved/recovery. It holds a salted hash, the code itself is
 * shown once and never kept. Wrong guesses are counted per name, see Attempts.
 */
final class RecoveryStore {

    private static final int ITERATIONS = 60_000;
    // no 0, O, 1 or I, a code is read from paper
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Path DIR = Paths.get("saved", "recovery");
    private static final SecureRandom RANDOM = new SecureRandom();

    private RecoveryStore() {
    }

    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return DIR.resolve(hex + ".txt");
    }

    /** XXXX-XXXX-XXXX-XXXX-XXXX, 100 bits */
    private static String newCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 20; i++) {
            if (i > 0 && i % 4 == 0) {
                sb.append('-');
            }
            sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }

    private static String normalize(String code) {
        return code == null ? "" : code.replaceAll("[\\s-]", "").toUpperCase();
    }

    private static byte[] hash(String code, byte[] salt) {
        try {
            PBEKeySpec spec = new PBEKeySpec(normalize(code).toCharArray(), salt, ITERATIONS, 256);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Makes a new code for the name, replacing the old one, and returns it. */
    static synchronized String issue(String user) throws IOException {
        String code = newCode();
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        Files.createDirectories(DIR);
        Path f = file(user);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Files.write(tmp, (Base64.getEncoder().encodeToString(salt) + ":" + Base64.getEncoder().encodeToString(hash(code, salt)))
                .getBytes(StandardCharsets.UTF_8));
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        return code;
    }

    /** True for the name's current code. Throws once the name has had too many wrong guesses lately. */
    static synchronized boolean check(String user, String code) throws IOException {
        Attempts.CODES.guard(user);
        Path f = file(user);
        boolean ok = false;
        if (Files.exists(f)) {
            String[] parts = new String(Files.readAllBytes(f), StandardCharsets.UTF_8).split(":");
            ok = MessageDigest.isEqual(Base64.getDecoder().decode(parts[1]), hash(code, Base64.getDecoder().decode(parts[0])));
        }
        if (ok) {
            Attempts.CODES.clear(user);
        } else {
            Attempts.CODES.miss(user);
        }
        return ok;
    }
}
