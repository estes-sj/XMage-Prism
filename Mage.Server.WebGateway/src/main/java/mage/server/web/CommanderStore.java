package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.TreeMap;

/**
 * Which commanders a person played, for the player's page in the analytics: the engine's match results leave them out. One
 * file per name under saved/commanders, by the time the table started, which the match result has too.
 */
final class CommanderStore {

    static final int MAX_MATCHES = 500;
    static Path dir = Paths.get("saved", "commanders"); // tests point it elsewhere

    private CommanderStore() {
    }

    static synchronized TreeMap<Long, List<String>> of(String name) throws IOException {
        return Json.load(dir.resolve(NameFiles.hex(name) + ".json"), new TypeReference<TreeMap<Long, List<String>>>() {
        }, new TreeMap<>());
    }

    static synchronized void add(String name, long tableStart, List<String> commanders) throws IOException {
        TreeMap<Long, List<String>> all = of(name);
        if (commanders.equals(all.put(tableStart, commanders))) return; // the next game of the same match
        while (all.size() > MAX_MATCHES) all.pollFirstEntry();
        Files.createDirectories(dir);
        Path f = dir.resolve(NameFiles.hex(name) + ".json");
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Json.MAPPER.writeValue(tmp.toFile(), all);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
