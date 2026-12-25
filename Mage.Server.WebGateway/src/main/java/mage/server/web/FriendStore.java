package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;

import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

/**
 * Who a registered player is friends with, one JSON file per name under saved/friends. Both must say yes, either can
 * end it, and nobody is told that a request was turned down or that a friendship ended.
 */
final class FriendStore {

    static final int MAX_FRIENDS = 100;
    /** requests that wait for one player's answer */
    static final int MAX_ASKS = 30;
    static Path dir = Paths.get("saved", "friends"); // tests point it elsewhere

    private FriendStore() {
    }

    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return dir.resolve(hex + ".json");
    }

    static synchronized Dto.Friends of(String user) throws IOException {
        Path f = file(user);
        return Json.load(f, new TypeReference<Dto.Friends>() {
        }, new Dto.Friends(new ArrayList<>(), new ArrayList<>()));
    }

    /** `from` asks `to`; when `to` had asked already, that is the yes. The caller checks that `to` is a registered name. */
    static synchronized void ask(String from, String to) throws IOException {
        if (from.equals(to)) {
            throw new IllegalArgumentException("That is you.");
        }
        Dto.Friends mine = of(from);
        if (mine.friends().contains(to)) {
            throw new IllegalArgumentException("You and " + to + " are friends already.");
        }
        if (mine.asks().contains(to)) {
            answer(from, to, true);
            return;
        }
        Dto.Friends theirs = of(to);
        if (theirs.asks().contains(from)) {
            return;
        }
        if (theirs.asks().size() >= MAX_ASKS) {
            throw new IllegalArgumentException(to + " has too many requests waiting. Try again later.");
        }
        theirs.asks().add(from);
        write(to, theirs);
    }

    static synchronized void answer(String user, String from, boolean yes) throws IOException {
        Dto.Friends mine = of(user);
        if (!mine.asks().contains(from)) {
            throw new IllegalArgumentException("That request is gone.");
        }
        Dto.Friends theirs = of(from);
        if (yes && (mine.friends().size() >= MAX_FRIENDS || theirs.friends().size() >= MAX_FRIENDS)) {
            throw new IllegalArgumentException("A list holds " + MAX_FRIENDS + " friends.");
        }
        mine.asks().remove(from);
        if (yes) {
            mine.friends().add(from);
            theirs.friends().add(user);
            write(from, theirs);
        }
        write(user, mine);
    }

    /** Whether they were friends: anyone else's page is not told. */
    static synchronized boolean end(String user, String other) throws IOException {
        boolean were = false;
        for (String[] pair : new String[][]{{user, other}, {other, user}}) {
            Dto.Friends list = of(pair[0]);
            if (list.friends().remove(pair[1])) {
                write(pair[0], list);
                were = true;
            }
        }
        return were;
    }

    /** Takes the name off everyone's list, their open requests too, and returns who had it. */
    static synchronized List<String> forget(String user) throws IOException {
        List<String> had = new ArrayList<>();
        if (!Files.isDirectory(dir)) {
            return had;
        }
        List<Path> files;
        try (Stream<Path> all = Files.list(dir)) {
            files = all.filter(f -> f.getFileName().toString().endsWith(".json")).toList();
        }
        for (Path f : files) {
            String other = NameFiles.nameOf(f);
            if (other.isEmpty() || other.equals(user)) {
                continue;
            }
            Dto.Friends list;
            try {
                list = of(other);
            } catch (IllegalArgumentException e) {
                continue; // someone else's damaged file must not keep this account
            }
            if (list.friends().remove(user) | list.asks().remove(user)) {
                write(other, list);
                had.add(other);
            }
        }
        return had;
    }

    private static void write(String user, Dto.Friends list) throws IOException {
        Files.createDirectories(dir);
        Path f = file(user);
        DeckStore.requireRoom(dir, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), list);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
