package mage.server.web;

import com.fasterxml.jackson.core.type.TypeReference;
import mage.server.web.dto.Dto;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/**
 * The token art players upload, under saved/tokens: one index and one file per picture. A deck picks one with the line
 * "TOKEN: [CUSTOM:id] Name", so the engine stamps the set code CUSTOM and the id on the token and every client fetches
 * /token-art/id. Ids never repeat, so a picture's address never shows another one. Only names in TOKEN_ART_NAMES upload and use custom
 * art; besides the cap per name there is one for everybody.
 */
final class TokenArtStore {

    static final String SET = "CUSTOM";
    static final int MAX_PER_USER = 20;
    /** this bounds the disk used: up to MAX_BYTES each (2,000 is about 4 GB) */
    static final int MAX_TOTAL = Integer.parseInt(System.getenv().getOrDefault("TOKEN_ART_LIMIT", "2000").trim());
    static final int MAX_BYTES = 2 * 1024 * 1024;
    private static final int MAX_NAME = 60;
    /** the tests point this at a temporary folder */
    static Path dir = Paths.get("saved", "tokens");

    record Art(int id, String owner, String name, String type, long created) {
    }

    record Index(int next, List<Art> arts) {
    }

    private TokenArtStore() {
    }

    /** Whether the name is in the TOKEN_ART_NAMES list (comma separated, any case). */
    static boolean listed(String name, String names) {
        if (names == null || name == null || name.isEmpty()) {
            return false;
        }
        for (String d : names.split(",")) {
            String t = d.trim();
            if (t.equalsIgnoreCase(name)) {
                return true;
            }
        }
        return false;
    }

    static synchronized List<Dto.TokenArt> list(String owner) throws IOException {
        List<Dto.TokenArt> out = new ArrayList<>();
        for (Art a : index().arts()) {
            if (a.owner().equals(owner)) {
                out.add(new Dto.TokenArt(a.id(), a.name(), a.created()));
            }
        }
        return out;
    }

    static synchronized List<Dto.TokenArt> put(String owner, String name, String base64) throws IOException {
        String n = name == null ? "" : name.trim();
        if (n.isEmpty() || n.length() > MAX_NAME) {
            throw new IllegalArgumentException("A token name is 1 to " + MAX_NAME + " characters.");
        }
        String data = base64 == null ? "" : base64;
        // a quick bound before decoding: base64 is four characters for every three bytes
        if (data.length() > MAX_BYTES / 3 * 4 + 4) {
            throw new IllegalArgumentException("The picture is larger than " + MAX_BYTES / (1024 * 1024) + " MB.");
        }
        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(data);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("The picture could not be read.");
        }
        String type = FeedbackSender.sniff(bytes);
        if (type == null) {
            throw new IllegalArgumentException("Only PNG, JPEG, GIF and WebP pictures can be uploaded.");
        }
        Index index = index();
        if (index.arts().stream().filter(a -> a.owner().equals(owner)).count() >= MAX_PER_USER) {
            throw new IllegalArgumentException("You have " + MAX_PER_USER + " token pictures. Delete one first.");
        }
        if (index.arts().size() >= MAX_TOTAL) {
            throw new IllegalArgumentException("The server holds as many token pictures as it can. Try again later.");
        }
        Art art = new Art(index.next(), owner, n, type, System.currentTimeMillis());
        Files.createDirectories(dir);
        write(dir.resolve(art.id() + "." + type), bytes);
        List<Art> arts = new ArrayList<>(index.arts());
        arts.add(art);
        save(new Index(index.next() + 1, arts));
        return list(owner);
    }

    /** Only the owner deletes a picture. A deck that still names it falls back to the text face. */
    static synchronized List<Dto.TokenArt> delete(String owner, int id) throws IOException {
        Index index = index();
        List<Art> arts = new ArrayList<>(index.arts());
        for (Art a : index.arts()) {
            if (a.id() == id && a.owner().equals(owner)) {
                arts.remove(a);
                save(new Index(index.next(), arts));
                Files.deleteIfExists(dir.resolve(a.id() + "." + a.type()));
            }
        }
        return list(owner);
    }

    /** The picture's file and content type, or null. */
    static synchronized Art art(int id) throws IOException {
        for (Art a : index().arts()) {
            if (a.id() == id) {
                return a;
            }
        }
        return null;
    }

    static Path file(Art a) {
        return dir.resolve(a.id() + "." + a.type());
    }

    private static Index index() throws IOException {
        Path f = dir.resolve("index.json");
        if (!Files.exists(f)) {
            return new Index(1, new ArrayList<>());
        }
        return Json.MAPPER.readValue(f.toFile(), new TypeReference<Index>() {
        });
    }

    private static void save(Index index) throws IOException {
        write(dir.resolve("index.json"), Json.MAPPER.writeValueAsBytes(index));
    }

    private static void write(Path f, byte[] bytes) throws IOException {
        Files.createDirectories(dir);
        Path tmp = f.resolveSibling(f.getFileName() + ".tmp");
        Files.write(tmp, bytes);
        Files.move(tmp, f, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
