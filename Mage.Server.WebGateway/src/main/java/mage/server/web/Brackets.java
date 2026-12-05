package mage.server.web;

import mage.cards.decks.Deck;
import mage.cards.repository.CardInfo;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * The Commander bracket a deck's card list shows. A list can only show the hard rules: Game Changers, mass land denial and
 * extra turns, so it tells brackets 1-2, 3 and 4-5 apart; how the deck plays (a theme deck or a tuned one) is not in it.
 * Bracket 4-5 is shown as 4, 1-2 as 2.
 */
final class Brackets {

    /** the Game Changers, from the engine's EDH power level check (AbstractCommander); it may lag the official list */
    static final Set<String> GAME_CHANGERS = Set.of(
            "ad nauseam", "ancient tomb", "bolas's citadel", "chrome mox", "cyclonic rift", "demonic tutor",
            "drannith magistrate", "enlightened tutor", "expropriate", "fierce guardianship", "force of will",
            "gaea's cradle", "glacial chasm", "grand arbiter augustin iv", "grim monolith", "imperial seal",
            "jeska's will", "jin-gitaxias, core augur", "kinnan, bonder prodigy", "lion's eye diamond", "mana vault",
            "mox diamond", "mystical tutor", "opposition agent", "rhystic study", "serra's sanctum",
            "smothering tithe", "survival of the fittest", "tergrid, god of fright", "thassa's oracle", "the one ring",
            "the tabernacle at pendrell vale", "trinisphere", "trouble in pairs", "underworld breach",
            "urza, lord high artificer", "vampiric tutor", "vorinclex, voice of hunger", "winota, joiner of forces",
            "yuriko, the tiger's shadow");

    /** cards that destroy, lock or turn off most lands, the bracket rules' mass land denial */
    static final Set<String> LAND_DENIAL = Set.of(
            "armageddon", "ravages of war", "catastrophe", "decree of annihilation", "jokulhaups", "obliterate", "ruination",
            "sunder", "winter orb", "static orb", "rising waters", "back to basics", "blood moon", "magus of the moon",
            "contamination", "epicenter", "wildfire", "devastation", "impending disaster", "global ruin", "boil",
            "destructive force", "burning of xinye", "cataclysm", "apocalypse", "keldon firebombers", "numot, the devastator",
            "tsunami", "acid rain", "flashfires", "thoughts of ruin", "boom // bust", "fall of the thran", "hokori, dust drinker",
            "infernal darkness", "mana vortex", "tectonic break", "worldfire", "worldpurge");

    /** cards that make mana early: a bracket 1 deck leaves them out */
    static final Set<String> FAST_MANA = Set.of(
            "sol ring", "mana crypt", "mana vault", "grim monolith", "chrome mox", "mox diamond", "mox opal", "mox amber",
            "jeweled lotus", "lotus petal", "ancient tomb", "dark ritual", "simian spirit guide", "elvish spirit guide",
            "lion's eye diamond");

    /** "destroy all lands", "destroy all artifacts, creatures, and lands" */
    private static final Pattern ALL_LANDS = Pattern.compile("destroy all [^.]*\\blands\\b");
    /** "each player sacrifices half the lands they control", not "... all other nonland permanents" */
    private static final Pattern SACRIFICE_LANDS = Pattern.compile("each player sacrifices [^.]*\\blands?\\b");

    record Card(String name, List<String> rules) {
    }

    /** What the list shows: the bracket (2 for 1-2, 3, 4 for 4-5) and the cards that set it. */
    record Result(int bracket, List<String> gameChangers, List<String> landDenial, List<String> extraTurns, List<String> tutors,
            List<String> fastMana) {
        /** the reasons in a few words, for the badge's tooltip */
        String why() {
            List<String> parts = new ArrayList<>();
            if (!gameChangers.isEmpty()) parts.add(gameChangers.size() + " Game Changer" + (gameChangers.size() == 1 ? "" : "s") + " (" + String.join(", ", gameChangers) + ")");
            if (!landDenial.isEmpty()) parts.add("mass land denial (" + String.join(", ", landDenial) + ")");
            if (!extraTurns.isEmpty()) parts.add("extra turns (" + String.join(", ", extraTurns) + ")");
            return parts.isEmpty() ? "no Game Changers, mass land denial or extra turns" : String.join("; ", parts);
        }
    }

    private Brackets() {
    }

    static boolean isGameChanger(String name) {
        return GAME_CHANGERS.contains(name.toLowerCase(Locale.ENGLISH));
    }

    static boolean isLandDenial(String name, List<String> rules) {
        if (LAND_DENIAL.contains(name.toLowerCase(Locale.ENGLISH))) return true;
        for (String r : rules) {
            String s = r.toLowerCase(Locale.ENGLISH);
            if (ALL_LANDS.matcher(s).find() || SACRIFICE_LANDS.matcher(s).find()) return true;
        }
        return false;
    }

    static boolean isExtraTurn(List<String> rules) {
        return rules.stream().anyMatch(r -> r.toLowerCase(Locale.ENGLISH).contains("extra turn"));
    }

    /** a search for any card, not a land: the engine's own tutor test */
    static boolean isTutor(List<String> rules) {
        return rules.stream().map(r -> r.toLowerCase(Locale.ENGLISH)).anyMatch(s -> s.contains("search your library") && !s.contains("land"));
    }

    static boolean isFastMana(String name) {
        return FAST_MANA.contains(name.toLowerCase(Locale.ENGLISH));
    }

    static Result classify(List<Card> cards) {
        List<String> gc = new ArrayList<>(), mld = new ArrayList<>(), turns = new ArrayList<>(), tutors = new ArrayList<>(), fast = new ArrayList<>();
        for (Card c : cards) {
            if (isGameChanger(c.name()) && !gc.contains(c.name())) gc.add(c.name());
            if (isLandDenial(c.name(), c.rules()) && !mld.contains(c.name())) mld.add(c.name());
            if (isExtraTurn(c.rules()) && !turns.contains(c.name())) turns.add(c.name());
            if (isTutor(c.rules()) && !tutors.contains(c.name())) tutors.add(c.name());
            if (isFastMana(c.name()) && !fast.contains(c.name())) fast.add(c.name());
        }
        // more than three Game Changers, any mass land denial or a chain of extra turns is bracket 4; one to three, or a
        // single extra turn card, bracket 3
        int bracket = gc.size() > 3 || !mld.isEmpty() || turns.size() > 1 ? 4 : !gc.isEmpty() || !turns.isEmpty() ? 3 : 2;
        return new Result(bracket, gc, mld, turns, tutors, fast);
    }

    static Result classify(Deck deck) {
        List<Card> cards = new ArrayList<>();
        for (mage.cards.Card c : deck.getCards()) cards.add(new Card(c.getName(), c.getRules()));
        for (mage.cards.Card c : deck.getSideboard()) cards.add(new Card(c.getName(), c.getRules()));
        return classify(cards);
    }

    static Card of(CardInfo info) {
        return new Card(info.getName(), info.getRules());
    }
}
