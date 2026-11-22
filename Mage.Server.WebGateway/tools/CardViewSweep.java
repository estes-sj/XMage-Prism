package mage.server.web;

import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.cards.Card;
import mage.cards.repository.CardCriteria;
import mage.cards.repository.CardInfo;
import mage.cards.repository.CardRepository;
import mage.cards.repository.CardScanner;
import mage.server.web.dto.Dto;
import mage.view.CardView;

import java.io.PrintWriter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * Turns every card printing in the card database into the JSON the gateway sends to the browser, the way a card in a
 * game is mapped (ViewMapper.card), and reports every card that fails: no card object, an exception, or no name. It
 * also writes one line per printing with the fields the web client's image resolver reads, for
 * webclient/scripts/check-card-images.mjs. See the tools README for how to run it.
 * usage: CardViewSweep out.jsonl
 */
public class CardViewSweep {
    public static void main(String[] args) throws Exception {
        CardScanner.scan();
        Class<?> marks = Class.forName("mage.server.web.ViewMapper$Marks");
        Field none = marks.getDeclaredField("NONE");
        none.setAccessible(true);
        Method card = ViewMapper.class.getDeclaredMethod("card", CardView.class, marks);
        card.setAccessible(true);

        List<CardInfo> all = CardRepository.instance.findCards(new CardCriteria());
        Map<String, Integer> causes = new TreeMap<>();
        Map<String, String> examples = new TreeMap<>();
        int ok = 0;
        try (PrintWriter out = new PrintWriter(Files.newBufferedWriter(Paths.get(args[0]), StandardCharsets.UTF_8))) {
            for (CardInfo info : all) {
                String cause;
                try {
                    Card c = info.createCard();
                    if (c == null) {
                        cause = "no card object";
                    } else {
                        Dto.Card dto = (Dto.Card) card.invoke(null, new CardView(c), none.get(null));
                        ObjectNode tree = Json.MAPPER.valueToTree(dto);
                        if (dto.name() == null || dto.name().isEmpty()) {
                            cause = "no name";
                        } else {
                            ObjectNode line = Json.MAPPER.createObjectNode();
                            for (String f : new String[]{"name", "setCode", "number", "imageFileName", "imageNumber", "token", "types"}) {
                                line.set(f, tree.get(f));
                            }
                            out.println(Json.MAPPER.writeValueAsString(line));
                            ok++;
                            continue;
                        }
                    }
                } catch (Throwable e) {
                    Throwable root = e.getCause() != null ? e.getCause() : e;
                    StackTraceElement at = root.getStackTrace().length > 0 ? root.getStackTrace()[0] : null;
                    cause = root.getClass().getSimpleName() + " at " + at;
                }
                causes.merge(cause, 1, Integer::sum);
                examples.putIfAbsent(cause, info.getName() + " (" + info.getSetCode() + " " + info.getCardNumber() + ")");
            }
        }
        System.out.println("printings: " + all.size() + ", mapped: " + ok + ", failed: " + (all.size() - ok));
        causes.forEach((cause, n) -> System.out.println(n + "  " + cause + "  e.g. " + examples.get(cause)));
        System.exit(all.size() == ok ? 0 : 1);
    }
}
