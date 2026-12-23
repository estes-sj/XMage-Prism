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
import java.util.List;

/**
 * The recovery code of a registered name, one file per name under saved/recovery. It holds a salted hash, the code itself is
 * shown once and never kept. Wrong guesses are counted per name and address, see Attempts.
 */
final class RecoveryStore {

    private static final int ITERATIONS = 60_000;
    // no 0, O, 1 or I, a code is read from paper
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    /** not final for the tests */
    static Path dir = Paths.get("saved", "recovery");
    private static final SecureRandom RANDOM = new SecureRandom();

    private RecoveryStore() {
    }

    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return dir.resolve(hex + ".txt");
    }

    /**
     * Refuses a name that has a code but no account: only registering makes a code, so the account was lost (a damaged or
     * missing database). Its decks and friends are still here and belong to the holder of the code, not to the next to ask.
     */
    static void refuseLost(String user) throws IOException {
        if (Files.exists(file(owner(user)))) {
            throw new IllegalArgumentException("This name is registered, but the server lost its password. Set a new one with your recovery code, under Forgot password?");
        }
    }

    /** The name as it is spelled in the code file, whatever the case it is typed in. */
    static String owner(String user) throws IOException {
        List<String> others = Files.exists(file(user)) ? List.of() : NameFiles.spellings(dir, user);
        return others.isEmpty() ? user : others.get(0);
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
        Files.createDirectories(dir);
        Path f = file(user);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Files.write(tmp, (Base64.getEncoder().encodeToString(salt) + ":" + Base64.getEncoder().encodeToString(hash(code, salt)))
                .getBytes(StandardCharsets.UTF_8));
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        return code;
    }

    /** True for the name's current code. Throws once the name has had too many wrong guesses lately. */
    static synchronized boolean check(String user, String code, String ip) throws IOException {
        Attempts.CODES.attempt(user, ip);
        Path f = file(user);
        boolean ok = false;
        if (Files.exists(f)) {
            String[] parts = new String(Files.readAllBytes(f), StandardCharsets.UTF_8).split(":");
            try {
                ok = MessageDigest.isEqual(Base64.getDecoder().decode(parts[1]), hash(code, Base64.getDecoder().decode(parts[0])));
            } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
                throw new IllegalArgumentException("The server cannot read the recovery code it saved for this name. Please tell whoever runs this server.");
            }
        }
        if (ok) {
            Attempts.CODES.success(user, ip);
        }
        return ok;
    }
}
