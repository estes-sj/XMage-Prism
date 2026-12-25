package mage.server.web;

import org.apache.log4j.Logger;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * The files kept for a name are called after its exact letters, but Sam may sign in as sam. The gateway uses the name as it
 * was registered; what was saved under another spelling before it did so is brought back to that name here.
 */
final class NameFiles {

    private static final Logger logger = Logger.getLogger(NameFiles.class);

    private NameFiles() {
    }

    static String hex(String name) {
        StringBuilder hex = new StringBuilder();
        for (byte b : name.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return hex.toString();
    }

    /** The name a file is kept for, "" when it is not one of these files. */
    static String nameOf(Path f) {
        String file = f.getFileName().toString();
        String hex = file.substring(0, Math.max(0, file.indexOf('.')));
        if (!hex.matches("([0-9a-f]{2})+")) {
            return "";
        }
        byte[] bytes = new byte[hex.length() / 2];
        for (int i = 0; i < bytes.length; i++) {
            bytes[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        }
        return new String(bytes, StandardCharsets.UTF_8);
    }

    /** Deletes the name's files, the damaged and half written ones too, and what bringHome moved out of the way for it. */
    static void delete(String name, Path... dirs) throws IOException {
        for (Path dir : dirs) {
            if (!Files.isDirectory(dir)) {
                continue;
            }
            try (Stream<Path> files = Files.list(dir)) {
                for (Path f : files.collect(Collectors.toList())) {
                    String owner = nameOf(f);
                    if (owner.equals(name) || owner.equalsIgnoreCase(name) && f.getFileName().toString().endsWith(".moved")) {
                        Files.deleteIfExists(f);
                    }
                }
            }
        }
    }

    /** The other spellings of the name that have a file in the folder. */
    static List<String> spellings(Path dir, String name) throws IOException {
        if (!Files.isDirectory(dir)) {
            return List.of();
        }
        try (Stream<Path> files = Files.list(dir)) {
            List<String> out = new ArrayList<>();
            for (Path f : files.collect(Collectors.toList())) {
                String other = nameOf(f);
                if (other.equalsIgnoreCase(name) && !other.equals(name) && f.getFileName().toString().matches("[0-9a-f]+\\.(json|txt)")) {
                    out.add(other);
                }
            }
            return out;
        }
    }

    /**
     * Moves the files of the name's other spellings to the name. A spelling with a recovery code of its own may have been
     * registered by someone else after the accounts were lost, so it is left alone, as is a file whose place is taken.
     */
    static void bringHome(String name, Path recovery, Path decks, Path... others) {
        try {
            List<String> strangers = spellings(recovery, name);
            for (String other : spellings(decks, name)) {
                if (!strangers.contains(other)) {
                    DeckStore.bringHome(name, other);
                }
            }
            for (Path dir : others) {
                for (String other : spellings(dir, name)) {
                    Path target = dir.resolve(hex(name) + ".json");
                    if (strangers.contains(other) || Files.exists(target)) {
                        logger.warn("files saved for " + other + " are not moved to " + name + ": " + dir);
                    } else {
                        Files.move(dir.resolve(hex(other) + ".json"), target);
                    }
                }
            }
        } catch (IOException | RuntimeException e) {
            // the player can still sign in, only what another spelling saved is missing
            logger.warn("could not look for other spellings of " + name, e);
        }
    }
}
