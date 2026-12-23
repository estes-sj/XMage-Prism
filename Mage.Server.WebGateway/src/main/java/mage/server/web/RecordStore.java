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

/**
 * A registered player's own finished games, one JSON file per name under saved/records. Only that player ever sees it,
 * and nothing ranks players by it, so the page itself says what happened in the game.
 */
final class RecordStore {

    // shortcut: totals count the newest 500 games, keep running totals beside the list if someone passes that
    static final int MAX_GAMES = 500;
    static Path dir = Paths.get("saved", "records"); // tests point it elsewhere

    private RecordStore() {
    }

    private static Path file(String user) {
        StringBuilder hex = new StringBuilder();
        for (byte b : user.getBytes(StandardCharsets.UTF_8)) {
            hex.append(String.format("%02x", b));
        }
        return dir.resolve(hex + ".json");
    }

    static synchronized List<Dto.PlayedGame> list(String user) throws IOException {
        Path f = file(user);
        return Json.load(f, new TypeReference<List<Dto.PlayedGame>>() {
        }, new ArrayList<>());
    }

    /** Adds a finished game; one that is already there (a second tab, a reconnect) counts once. */
    static synchronized List<Dto.PlayedGame> add(String user, Dto.PlayedGame game) throws IOException {
        List<Dto.PlayedGame> games = list(user);
        if (games.stream().anyMatch(g -> g.gameId().equals(game.gameId()))) {
            return games;
        }
        games.add(checked(game));
        if (games.size() > MAX_GAMES) {
            games = new ArrayList<>(games.subList(games.size() - MAX_GAMES, games.size()));
        }
        Files.createDirectories(dir);
        Path f = file(user);
        DeckStore.requireRoom(dir, f, DeckStore.MAX_TOTAL_BYTES);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), games);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        return games;
    }

    private static Dto.PlayedGame checked(Dto.PlayedGame g) {
        if (g.gameId() == null || g.gameId().length() > 40 || g.result() == null || !List.of("won", "lost", "draw").contains(g.result())
                || g.opponents() == null || g.opponents().size() > 10 || g.opponents().stream().anyMatch(java.util.Objects::isNull)) {
            throw new IllegalArgumentException("That is not a finished game.");
        }
        List<Dto.Opponent> opponents = new ArrayList<>();
        for (Dto.Opponent o : g.opponents()) {
            opponents.add(new Dto.Opponent(clip(o.name()), o.human()));
        }
        return new Dto.PlayedGame(g.gameId(), System.currentTimeMillis(), g.result(), clip(g.gameType()), clip(g.deck()),
                clip(g.colors()), opponents, number(g.turns()), number(g.hit()), clip(g.how()));
    }

    private static int number(int n) {
        return Math.max(0, Math.min(100_000, n));
    }

    private static String clip(String s) {
        String t = s == null ? "" : s.strip();
        return t.length() > 80 ? t.substring(0, 80) : t;
    }
}
