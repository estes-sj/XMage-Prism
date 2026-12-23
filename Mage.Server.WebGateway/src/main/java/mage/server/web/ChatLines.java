package mage.server.web;

import mage.server.web.dto.Dto;
import org.unbescape.html.HtmlEscape;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;

/** The last chat lines people wrote where one player could read them: the proof that goes with a report. */
final class ChatLines {

    static final int KEPT = 100;
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("MM-dd HH:mm").withZone(ZoneOffset.UTC);

    private final Deque<Dto.Chat> lines = new ArrayDeque<>();

    /** Keeps what a person said or whispered; the engine's own lines (joins, game log) are passed over. */
    synchronized void add(Dto.Chat chat) {
        String type = String.valueOf(chat.messageType());
        if (chat.username() == null || chat.message() == null || !type.equals("TALK") && !type.startsWith("WHISPER")) {
            return;
        }
        lines.addLast(chat);
        if (lines.size() > KEPT) {
            lines.removeFirst();
        }
    }

    /** The newest lines of these two, oldest first, as a code block of at most max characters. */
    synchronized String between(String reported, String reporter, int max) {
        String head = "Chat (UTC):\n```\n";
        StringBuilder out = new StringBuilder();
        for (Iterator<Dto.Chat> it = lines.descendingIterator(); it.hasNext(); ) {
            Dto.Chat c = it.next();
            if (!c.username().equals(reported) && !c.username().equals(reporter)) {
                continue;
            }
            // the engine names the receiver on the sender's copy of a whisper
            String who = "WHISPER_TO".equals(c.messageType()) ? reporter + " to " + c.username()
                    : "WHISPER_FROM".equals(c.messageType()) ? c.username() + " (whisper)" : c.username();
            // the engine's card links are markup, what people type is escaped; no line may end the code block or start one of its own
            String said = HtmlEscape.unescapeHtml(c.message().replaceAll("<[^>]*>", "")).replace('`', '\'').replaceAll("\\R", " ");
            String line = TIME.format(Instant.ofEpochMilli(c.time())) + " " + who + ": " + said + "\n";
            if (head.length() + out.length() + line.length() + 3 > max) {
                break;
            }
            out.insert(0, line);
        }
        return out.length() == 0 ? "No chat between them was seen." : head + out + "```";
    }
}
