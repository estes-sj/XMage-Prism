import java.lang.reflect.Field;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Map;
import java.util.TreeMap;

/**
 * Dumps the original client's card image tables (special-case links for cards, and the token links) to JSON, so the
 * web client resolves images exactly like the Swing client does. Run it with the Mage.Client classes on the classpath,
 * see the tools README. Output: webclient/src/images/scryfall-tables.json
 */
public class DumpImageTables {
    @SuppressWarnings("unchecked")
    static Map<String, String> read(String className, String field) throws Exception {
        Class<?> c = Class.forName(className);
        Field f = c.getDeclaredField(field);
        f.setAccessible(true);
        return new TreeMap<>((Map<String, String>) f.get(null));
    }

    static String json(Map<String, String> m) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (Map.Entry<String, String> e : m.entrySet()) {
            if (!first) sb.append(',');
            first = false;
            sb.append('"').append(esc(e.getKey())).append("\":\"").append(esc(e.getValue())).append('"');
        }
        return sb.append('}').toString();
    }

    static String esc(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    public static void main(String[] args) throws Exception {
        String pkg = "org.mage.plugins.card.dl.sources.";
        Map<String, String> cards = read(pkg + "ScryfallImageSupportCards", "directDownloadLinks");
        Map<String, String> tokens = read(pkg + "ScryfallImageSupportTokens", "supportedCards");
        String out = "{\"cards\":" + json(cards) + ",\"tokens\":" + json(tokens) + "}";
        Files.write(Paths.get(args[0]), out.getBytes(StandardCharsets.UTF_8));
        System.out.println("cards=" + cards.size() + " tokens=" + tokens.size());
    }
}
