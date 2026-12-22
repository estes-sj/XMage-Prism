package mage.server.web;

import mage.game.Seat;
import mage.game.Table;
import mage.server.managers.ManagerFactory;

import java.util.UUID;

/**
 * The page behind an invite link, /join/<table id>. A chat that shows a preview reads its title and picture; a browser
 * goes on to the lobby, which points the table out.
 */
final class InvitePage {

    private InvitePage() {
    }

    static String html(ManagerFactory managers, String id, String origin) {
        Table table = null;
        try {
            table = managers.tableManager().getTable(UUID.fromString(id));
        } catch (IllegalArgumentException e) {
            // not a table id: the lobby says the link is gone
        }
        String title = "Play Magic on XMage Prism";
        String text = "This table is gone. Open the page to start another one.";
        if (table != null && !table.isTournament()) {
            long open = java.util.Arrays.stream(table.getSeats()).filter(s -> s.getPlayer() == null).count();
            title = table.getControllerName() + " invites you to " + table.getGameType();
            text = (open == 0 ? "The table is full" : open + (open == 1 ? " seat is open" : " seats are open"))
                    + " at “" + table.getName() + "”. Play in your browser, no account needed.";
        }
        String to = id.matches("[0-9a-fA-F-]{36}") ? "/#/join/" + id : "/";
        return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>" + escape(title) + "</title>"
                + "<meta property=\"og:type\" content=\"website\"><meta property=\"og:site_name\" content=\"XMage Prism\">"
                + "<meta property=\"og:title\" content=\"" + escape(title) + "\"><meta property=\"og:description\" content=\"" + escape(text) + "\">"
                + "<meta property=\"og:image\" content=\"" + escape(origin) + "/share.jpg\"><meta name=\"twitter:card\" content=\"summary_large_image\">"
                + "<meta http-equiv=\"refresh\" content=\"0;url=" + to + "\"></head><body style=\"background:#0b0906;color:#cfc4ac;font-family:sans-serif\">"
                + "<p>" + escape(text) + "</p><p><a style=\"color:#e9c566\" href=\"" + to + "\">Open XMage Prism</a></p></body></html>";
    }

    static String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&#39;");
    }
}
