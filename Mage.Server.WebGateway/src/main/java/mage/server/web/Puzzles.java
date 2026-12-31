package mage.server.web;

import java.util.ArrayList;
import java.util.List;

/**
 * Win this turn: a set board in a real game against a computer that only blocks. The board goes down like a saved one,
 * see GameSnapshots. The other side has no cards in hand and no lands, so nothing but its blocks can surprise.
 */
// shortcut: the puzzles are in the code, move them to a file once people send in their own
final class Puzzles {

    /**
     * @param board lines of "you|foe|hand Card Name", an x and a number at the end for several
     * @param learned said once it is solved
     */
    record Puzzle(String id, String title, String goal, String hint, String learned, int foeLife, String board) {

        /** the board as a saved one: this player, then the computer, who takes the seat no person fills */
        List<String> lines(String me) {
            List<String> out = new ArrayList<>();
            int index = 0;
            for (String side : List.of("you", "foe")) {
                out.add("player\t" + (side.equals("you") ? me : "the computer of a puzzle"));
                out.add("life\t" + (side.equals("you") ? 20 : foeLife));
                for (String line : board.strip().split("\n")) {
                    String[] f = line.strip().split(" ", 2);
                    String name = f[1].replaceAll(" x\\d+$", "");
                    int n = name.equals(f[1]) ? 1 : Integer.parseInt(f[1].substring(name.length() + 2));
                    for (int i = 0; i < n; i++) {
                        if (f[0].equals("hand") && side.equals("you")) out.add("hand\t\t\t" + name);
                        else if (f[0].equals(side)) out.add("battlefield\t\t\t" + name + "\tuntapped\t\t\tfront\t" + index++ + "\t\t");
                    }
                }
                // cards to draw that help nobody
                for (int i = 0; i < 10; i++) out.add("library\t\t\tWastes");
            }
            return out;
        }
    }

    static final List<Puzzle> ALL = List.of(
            new Puzzle("wait", "Wait for the block", "Your opponent is at 8 life. Win this turn.",
                    "Whatever you make large before blocks will be blocked.",
                    "A trick is worth most after blocks: your opponent chose without knowing.", 8, """
                    you Grizzly Bears x2
                    you Mountain
                    you Forest
                    hand Giant Growth
                    hand Lightning Bolt
                    foe Runeclaw Bear
                    """),
            new Puzzle("clear", "Out of the way", "Your opponent is at 5 life behind an Angel. Win this turn.",
                    "Read all of Vapor Snag.",
                    "A card can do two things at once: it removed the only blocker and took the last point.", 5, """
                    you Savannah Lions x2
                    you Island
                    hand Vapor Snag
                    foe Serra Angel
                    """),
            new Puzzle("fire", "Burn it all", "Your opponent is at 10 life. You have two Mountains. Win this turn.",
                    "A tapped Mountain can still be sacrificed.",
                    "Use the lands for mana first, then pay with the lands themselves.", 10, """
                    you Mountain x2
                    hand Lightning Bolt
                    hand Lava Spike
                    hand Fireblast
                    """),
            new Puzzle("collar", "One is enough", "Your opponent is at 5 life behind a wall with toughness 8. Win this turn.",
                    "How much damage is lethal to a wall when the attacker has deathtouch?",
                    "With deathtouch one point is lethal damage, so trample carries all the rest over.", 5, """
                    you Colossal Dreadmaw
                    you Basilisk Collar
                    you Forest x2
                    foe Wall of Stone
                    """),
            new Puzzle("twice", "Use it twice", "Your opponent is at 10 life. Win this turn.",
                    "Giant Growth lasts until the end of the turn, and combat is not the end of the turn.",
                    "A creature that has dealt its damage can still be thrown.", 10, """
                    you Grizzly Bears x2
                    you Mountain x2
                    you Forest
                    hand Giant Growth
                    hand Fling
                    foe Wall of Stone
                    """),
            new Puzzle("order", "The right order", "Your opponent is at 8 life. You have one creature. Win this turn.",
                    "Read the second half of Temur Battle Rage, and when it looks at your creatures.",
                    "The spell you cast last resolves first. Battle Rage gives trample only if a creature has power 4 when it resolves.", 8, """
                    you Grizzly Bears
                    you Mountain x2
                    you Forest
                    hand Giant Growth
                    hand Temur Battle Rage
                    foe Runeclaw Bear
                    """),
            new Puzzle("poison", "Ten is enough", "Your opponent is at 20 life. Win this turn.",
                    "Twenty life is too much. Count something else, and read when Might of Old Krosa is at its best.",
                    "Infect needs only ten poison counters. Add before you double, and add in the main phase.", 20, """
                    you Glistener Elf
                    you Forest x2
                    hand Might of Old Krosa
                    hand Berserk
                    """),
            new Puzzle("borrow", "On loan", "Your opponent is at 12 life. Win this turn.",
                    "You must give the Dreadmaw back at the end of the turn. Must you?",
                    "What you borrow is yours to sacrifice, and it has already dealt its damage.", 12, """
                    you Grizzly Bears
                    you Mountain x5
                    hand Act of Treason
                    hand Fling
                    foe Colossal Dreadmaw
                    foe Runeclaw Bear
                    """),
            new Puzzle("last", "Who goes last", "Your opponent is at 4 life, and nobody without flying can attack. Win this turn.",
                    "Viscera Seer can sacrifice itself. Then who sacrifices Blood Artist?",
                    "Count the sacrifices from the last one back: Blood Artist sees its own death too.", 4, """
                    you Blood Artist
                    you Viscera Seer
                    you Grizzly Bears x2
                    you Swamp
                    hand Village Rites
                    foe Moat
                    """),
            new Puzzle("undying", "It comes back", "Your opponent is at 7 life, and nobody without flying can attack. Win this turn.",
                    "How often can Geralf's Messenger enter this turn?",
                    "Undying brings a creature back once, and every coming and going counted.", 7, """
                    you Blood Artist
                    you Viscera Seer
                    you Swamp x3
                    hand Geralf's Messenger
                    foe Moat
                    """),
            new Puzzle("door", "Through the door twice", "Your opponent is at 10 life. Win this turn.",
                    "Who can fly? And what happens if Gray Merchant leaves and comes back?",
                    "A creature that returns enters again, with everything that happens when it does.", 10, """
                    you Vampire Nighthawk
                    you Swamp x5
                    you Plains
                    hand Gray Merchant of Asphodel
                    hand Cloudshift
                    foe Runeclaw Bear x2
                    """),
            new Puzzle("storm", "Count the spells", "Your opponent is at 11 life. Win this turn.",
                    "The second Rite of Flame is better than the first. Which spell wants to be last?",
                    "Storm counts every spell before it, those that only made mana too.", 11, """
                    you Mountain x2
                    hand Rite of Flame x2
                    hand Lava Spike
                    hand Lightning Bolt
                    hand Grapeshot
                    """));

    private Puzzles() {
    }

    static Puzzle of(String id) {
        return ALL.stream().filter(p -> p.id().equals(id)).findFirst().orElseThrow(() -> new IllegalArgumentException("That puzzle is gone."));
    }
}
