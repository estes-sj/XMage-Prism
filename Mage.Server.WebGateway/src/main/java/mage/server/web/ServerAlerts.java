package mage.server.web;

import mage.server.util.ServerMessagesUtil;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

/** The lines of server.msg.txt that start with "!": the page shows them (Motd.tsx, App.tsx), and ALERT_WEBHOOK hears of each once. */
final class ServerAlerts {

    /** the last ones sent, so a restart does not send them again */
    private static final Path SENT = Paths.get("saved", "alerts-sent.txt");
    private static final int KEEP = 20;

    private ServerAlerts() {
    }

    static void watch() throws IOException {
        for (String alert : fresh(ServerMessagesUtil.instance.getMessages(), SENT)) {
            ServerLimits.post("Server alert", alert.replaceAll("<[^>]*>", ""));
        }
    }

    /** The alerts not sent before. They are noted first: one that is lost is better than one that comes every 30 seconds. */
    static List<String> fresh(List<String> messages, Path file) throws IOException {
        List<String> sent = Files.exists(file) ? new ArrayList<>(Files.readAllLines(file)) : new ArrayList<>();
        List<String> out = new ArrayList<>();
        for (String m : messages) {
            String alert = m.startsWith("!") ? m.substring(1).trim() : "";
            if (alert.isEmpty() || sent.contains(alert)) continue;
            sent.add(alert);
            out.add(alert);
        }
        if (!out.isEmpty()) {
            Files.createDirectories(file.getParent());
            Files.write(file, sent.subList(Math.max(0, sent.size() - KEEP), sent.size()));
        }
        return out;
    }
}
