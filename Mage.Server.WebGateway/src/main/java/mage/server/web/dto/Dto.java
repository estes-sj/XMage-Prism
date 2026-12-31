package mage.server.web.dto;

import java.util.List;
import java.util.Map;

/**
 * The wire contract between the gateway and the browser. These records, not the engine's view classes,
 * are what travels as JSON, so an upstream change to a view class cannot silently change the protocol.
 * TypeScript types for the web client are generated from this file.
 */
public final class Dto {

    public static final java.util.Set<String> PRISM = prismCards();

    private static java.util.Set<String> prismCards() {
        try (var in = Dto.class.getResourceAsStream("/prism-cards.txt")) {
            if (in == null) return java.util.Set.of();
            return new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8)
                    .lines().collect(java.util.stream.Collectors.toUnmodifiableSet());
        } catch (java.io.IOException e) {
            throw new java.io.UncheckedIOException(e);
        }
    }

    private Dto() {
    }

    public record Counter(String name, int count) {
    }

    /** State that only exists for a card on the battlefield. */
    public record PermanentState(
            boolean tapped,
            int damage,
            boolean summoningSick,
            boolean phasedIn,
            boolean copy,
            boolean flipped,
            boolean transformed,
            String controller,
            List<String> attachments,
            String attachedTo,
            /** indexes into the card's rules of abilities the printed card does not have (granted by an effect) */
            List<Integer> gainedRules,
            /** printed abilities the permanent has lost, as the card prints them */
            List<String> lostRules,
            /** what the permanent can't do because of another card or a temporary effect, with the source's name */
            List<String> restrictions,
            /** what each effect adds to or takes from the power and toughness, with the card it comes from */
            List<PtChange> ptChanges,
            /** the printed power and toughness, null when there is nothing to compare against (face down, a copy) */
            String printedPower,
            String printedToughness,
            /** the owner's name when another player controls the permanent, null otherwise */
            String owner,
            /** each text change on the permanent (Sleight of Mind): Text changed: "white" is now "black". */
            List<String> textChanges) {
    }

    /** One effect's change to a permanent's power and toughness: +1/+0 from Hraesvelgr of the First Brood. */
    public record PtChange(String source, String label, int power, int toughness, boolean thisTurn) {
    }

    /**
     * Commander bookkeeping the engine writes into a commander's rules text: how often it was cast from the
     * command zone, the resulting tax, and combat damage it dealt to each player (by name).
     */
    public record CommanderInfo(int castCount, int tax, Map<String, Integer> damage) {
    }

    /** A card, token, ability on the stack, or any other game object a player can see. */
    public record Card(
            String id,
            String name,
            String setCode,
            String number,
            String manaCost,
            int manaValue,
            List<String> types,
            List<String> subtypes,
            List<String> supertypes,
            List<String> colors,
            List<String> rules,
            String power,
            String toughness,
            String loyalty,
            String defense,
            boolean faceDown,
            boolean token,
            boolean ability,
            boolean commander,
            CommanderInfo commanderInfo,
            boolean playable,
            boolean canAttack,
            boolean canBlock,
            String zone,
            List<Counter> counters,
            PermanentState permanent,
            /** objects this stack item targets: card ids and player ids, used to draw arrows */
            List<String> targets,
            /** for an ability shown as a card: the id of the ability itself, which the trigger ordering actions need */
            String abilityId,
            /** for an ability shown as a card: its first rule line, used to order all abilities with the same text */
            String abilityRule,
            /** the image name the original client looks tokens up by (the token name without "Token") */
            String imageFileName,
            /** which of several images of the same token to use, 0 for the only one */
            int imageNumber,
            /** for an ability shown as a card (a trigger, a stack item): the card it comes from, which the original draws instead */
            Card source,
            /** the second face of a modal double-faced card, played or cast as that face: its picture is the back of the card */
            boolean backFace,
            /** a transforming or modal double-faced card: it has a picture of each face */
            boolean twoFaced) {
        @com.fasterxml.jackson.annotation.JsonProperty("prismImplemented")
        public boolean prismImplemented() {
            return !faceDown && name != null && PRISM.contains(name);
        }
    }

    /** The totals include {@code restricted} mana, the parts that can only pay for some things (Crucible of the Spirit Dragon). */
    public record ManaPool(int white, int blue, int black, int red, int green, int colorless, List<RestrictedMana> restricted) {
    }

    /** Mana that can only be spent as {@code text} says ("Spend this mana only to cast Dragon spells ..."). */
    public record RestrictedMana(String text, int white, int blue, int black, int red, int green, int colorless) {
    }

    public record Player(
            String id,
            String name,
            boolean you,
            boolean human,
            int life,
            int libraryCount,
            /** the top card of the library while it is played revealed (Oracle of Mul Daya), null otherwise */
            Card topCard,
            int handCount,
            boolean active,
            boolean hasPriority,
            boolean left,
            boolean monarch,
            boolean initiative,
            int wins,
            int winsNeeded,
            /** seconds left on the player's match clock, 0 when there is no limit */
            int timeLeftSeconds,
            boolean timerActive,
            List<String> designations,
            List<Counter> counters,
            ManaPool mana,
            List<Card> battlefield,
            List<Card> graveyard,
            List<Card> exile,
            List<Card> command,
            /** how many game states the player can go back to, above 0 means Undo is possible (for an empty stack) */
            int statesSaved,
            /** the sideboard, only filled for your own seat and for computer seats, like the engine does */
            List<Card> sideboard,
            /** the skip the player has switched on, as the engine's PlayerAction name, null for none */
            String passed) {
    }

    /** A named set of cards: revealed cards, cards looked at, or a named exile zone. */
    public record CardGroup(String name, List<Card> cards) {
    }

    public record CombatGroup(String defenderId, String defenderName, boolean blocked, List<String> attackers, List<String> blockers) {
    }

    public record Game(
            int turn,
            String phase,
            String step,
            String activePlayerId,
            String priorityPlayerName,
            String myPlayerId,
            List<Player> players,
            List<Card> hand,
            List<Card> stack,
            List<CombatGroup> combat,
            List<CardGroup> revealed,
            List<CardGroup> lookedAt,
            List<CardGroup> exileZones,
            /** hands other players let this person see: watched hands for a spectator, opponents' hands for a player, named by owner */
            List<CardGroup> otherHands,
            /** companions still outside the game, by owner */
            List<CardGroup> companions,
            /** ids of everything this player can use now; a looked-at card (Realmwalker) comes without the question that lets it be played */
            List<String> playable) {
    }

    public record AbilityOption(String id, String text) {
    }

    public record Choice(String message, String subMessage, boolean required, Map<String, String> options) {
    }

    /**
     * Every {@code GAME_*} callback maps to this shape. {@code game} is always present, the other fields
     * depend on which prompt the engine is asking for.
     */
    public record GameEvent(
            Game game,
            String message,
            Boolean flag,
            List<String> targets,
            List<Card> cards,
            /** the second pile of a pile choice */
            List<Card> cards2,
            Integer min,
            Integer max,
            Map<String, String> options,
            Choice choice,
            List<AbilityOption> abilities,
            List<String> amountLabels,
            /** label of the engine's extra button, for example "All attack"; answer it with playerString "special" */
            String specialButton) {
    }

    public record GameEnd(String gameInfo, String matchInfo, String additionalInfo, boolean won, int wins, int loses, int winsNeeded, List<Player> players) {
    }

    public record Chat(String username, long time, String message, String color, String messageType, String turnInfo) {
    }

    public record TableEvent(String roomId, String tableId, String parentTableId, String gameId, String playerId, boolean flag) {
    }

    /** A user in the lobby, from the room's user list. idleSecs: since their last move, 0 while their connection is lost (the seat has its own limit). */
    public record RoomUser(String name, String flag, String matchHistory, int matchQuitRatio, String infoGames, String infoPing, int generalRating, int constructedRating, int limitedRating, long idleSecs) {
    }

    /** A deck a registered player keeps on the server, its text in the .dck format so printings survive. */
    public record SavedDeck(String name, String text, int cards, long updated) {
    }

    /** A saved game setup against the computer: `data` is the page's own JSON for it. */
    public record Preset(String name, String data, long updated) {
    }

    /** One line of the finished-matches list. */
    public record FinishedMatch(String id, String tableId, String name, String gameType, String deckType, String players, String result, long started, long ended, List<String> games, boolean replayAvailable, boolean tournament, boolean rated,
            /** the turn the last game reached, 0 when unknown */
            int turns,
            /** each player's commander, by player name */
            java.util.Map<String, String> commanders) {
    }

    /** A saved game as a line: how many states it has, the first state of every step, and its big moments. */
    public record ReplayTimeline(int size, List<ReplayStep> steps, List<ReplayMoment> moments) {
    }

    /** The first state of a step; player is whose turn it is. */
    public record ReplayStep(int index, int turn, String step, String player) {
    }

    /** kind is hit, out, wipe or commander. */
    public record ReplayMoment(int index, int turn, String kind, String text) {
    }

    /** A finished game on a player's own record: result is won, lost or draw, `deck` the commander or what the deck is called. */
    public record PlayedGame(String gameId, long at, String result, String gameType, String deck, String colors, List<Opponent> opponents, int turns, int hit, String how) {
    }

    public record Opponent(String name, boolean human) {
    }

    /** An answer to a player's feedback: `feedback` is that message's id, `about` its title. */
    public record InboxMessage(String feedback, String about, String text, long at, boolean read) {
    }

    /** Feedback for the people who may answer it; only a registered player `canAnswer` reach. */
    public record FeedbackEntry(String id, String name, String kind, String title, String message, String contact, long at, boolean canAnswer, boolean answered) {
    }

    /** A registered player's friends, and the names that wait for an answer. */
    public record Friends(List<String> friends, List<String> asks) {
    }

    /** A ready-made deck players may pick: a Commander deck, or with bracket 0 a 60 card deck and the card that stands for it. */
    public record Precon(String name, String commander, String colors, int bracket) {
    }

    /** A pop-up the engine asks the player, such as a rollback request or a request to see the hand. Each button names a PlayerAction. */
    public record UserRequest(String title, String message, String relatedUserId, String relatedUserName, String gameId, String tableId, String roomId, List<RequestButton> buttons) {
    }

    public record RequestButton(String text, String action) {
    }

    /** The engine asks for a deck between the games of a match: `time` seconds to submit, `construct` for limited. */
    public record DeckRequest(String tableId, String parentTableId, int time, boolean construct, String name, List<DeckEntry> main, List<DeckEntry> sideboard) {
    }

    public record Seat(String playerId, String name, String playerType) {
    }

    public record Table(
            String id,
            String name,
            String owner,
            /** true when the requesting user created the table and may start it or add an AI */
            boolean owned,
            String gameType,
            String deckType,
            String state,
            String seatsInfo,
            boolean tournament,
            boolean passworded,
            long created,
            List<Seat> seats,
            String skillLevel,
            boolean rated,
            boolean spectatorsAllowed,
            boolean limited,
            String quitRatio,
            String minimumRating,
            /** the brackets a Commander table allows (2 for 1-2, 3, 4 for 4-5), null for any */
            List<Integer> brackets,
            /** its maker's commander, for the picture; null when it has none or was not made here */
            String commander,
            /** the turn its game is on, 0 before it starts */
            int turn) {
    }

    /** A card from the database, as the deck editor and the card search show it. */
    public record CardResult(
            String name,
            String setCode,
            String number,
            String manaCost,
            int manaValue,
            List<String> types,
            List<String> subtypes,
            List<String> supertypes,
            /** the colours as letters, like "WU", empty for colourless */
            String colors,
            String rarity,
            String power,
            String toughness,
            String loyalty,
            List<String> rules,
            /** how many printings of this name the card database holds, more than 1 shows the print picker */
            int prints) {
        @com.fasterxml.jackson.annotation.JsonProperty("prismImplemented")
        public boolean prismImplemented() {
            return name != null && PRISM.contains(name);
        }
    }

    /** `card` is null when the engine does not know the name. */
    public record DeckEntry(String name, String setCode, String number, int count, CardResult card) {
    }

    public record Legality(String deckType, boolean valid, List<String> errors) {
    }

    public record SetInfo(String code, String name, String type, String block, String released) {
    }

    public record CardSearchResult(List<CardResult> cards, boolean more) {
    }

    /** What the deck editor's search asks for. Empty lists and strings mean "any". */
    public record CardQuery(
            String text,
            boolean inNames,
            boolean inTypes,
            boolean inRules,
            /** letters from WUBRGC, a card matches when it has any of them */
            String colors,
            List<String> types,
            List<String> rarities,
            List<String> sets,
            Integer manaValueMin,
            Integer manaValueMax,
            boolean unique,
            boolean prismOnly,
            int offset,
            int limit,
            /** names of commanders: only cards within their color identity; may be missing */
            List<String> fits) {
    }

    /** The original generator dialog's choices. */
    public record GenOptions(
            /** letters from WUBRGX, X is a random colour */
            String colors,
            /** "all", "modern", "pioneer", "historic", "set:CODE" or "type:" with a deck type */
            String format,
            int size,
            boolean singleton,
            boolean artifacts,
            boolean nonBasicLands,
            boolean colorless,
            boolean commander,
            boolean customDistribution,
            int creaturePercent,
            int nonCreaturePercent,
            int landPercent,
            /** "low", "default" or "high" */
            String curve) {
    }

    public record GeneratedDeck(List<DeckEntry> main, List<DeckEntry> sideboard, List<String> notes) {
    }

    /** The Commander bracket a card list shows: 2 for 1-2, 3, or 4 for 4-5, and the cards that set it. */
    public record Bracket(int bracket, String why, List<String> gameChangers, List<String> landDenial, List<String> extraTurns) {
    }

    /** A computer's deck made ahead, to look at: a precon or a tuned deck, its text to send back with the table, and its bracket. */
    public record BotDeck(String name, String text, Bracket bracket, List<DeckEntry> main, List<DeckEntry> sideboard) {
    }

    /** `missing` holds the lines the engine does not know (tokens left out), for the deck editor's suggestions; `maybe` the cards kept beside the deck. */
    public record DeckPreview(List<DeckEntry> main, List<DeckEntry> sideboard, List<String> errors, List<String> validationErrors, boolean valid,
            List<Missing> missing, List<TokenPrint> tokens, List<DeckEntry> maybe) {
    }

    /**
     * One printing of a token, as XMage's token list has it: the image is the set's `imageNumber`th token of that name.
     * `pt`: in a printing list, the power and toughness of that printing's token ("3/3", null for a noncreature); on a
     * deck's TOKEN: line, the tokens of that name the choice is for (null for all of them).
     */
    public record TokenPrint(String name, String setCode, int imageNumber, String pt) {
    }

    /** A token picture a player uploaded; decks pick it as the set CUSTOM with `id` as the image number. */
    public record TokenArt(int id, String name, long created) {
    }

    /** A deck line whose card is not in this XMage version; `count` is the number on that line. */
    public record Missing(String name, int line, int count) {
    }

    /** What Scryfall knows about a card, `image` is a Scryfall image address. */
    public record ScryfallCard(String name, String manaCost, String typeLine, String oracleText, String image, String uri, String oracleId, String printing) {
    }

    /**
     * Stand-ins for a card XMage does not have. `card` is null when Scryfall does not know the name either; `misspelled`
     * means the one suggestion is the same card under its right name; `note` says why there are no suggestions.
     */
    public record CardSuggestion(ScryfallCard card, List<CardResult> suggestions, boolean misspelled, String note) {
    }

    /** Which steps stop the player with a prompt, for one kind of turn. */
    public record StepStops(boolean upkeep, boolean draw, boolean main1, boolean beforeCombat, boolean endOfCombat, boolean main2, boolean endOfTurn) {
    }

    /** Mirrors the engine's UserSkipPrioritySteps, the "Phases" tab of the Swing client's preferences. */
    public record Stops(
            StepStops yourTurn,
            StepStops opponentTurn,
            boolean declareAttackers,
            boolean blockersWithAnyPermanents,
            boolean blockersWithZeroPermanents,
            boolean allMainPhases,
            boolean allEndPhases,
            boolean newStackObjects) {
    }

    /**
     * Game settings the engine reads from the player (UserData). The defaults match the Swing client's:
     * automatic mana payment, passing after a cast or activation, and automatic trigger ordering.
     */
    public record Settings(
            boolean autoPayMana,
            boolean autoPayOnlyWhenOneChoice,
            boolean passAfterCast,
            boolean passAfterActivation,
            boolean autoOrderTriggers,
            /** 0 = never, 1 = only when there is no real choice, 2 = always when possible */
            int autoTargetLevel,
            boolean confirmEmptyManaPool,
            boolean useFirstManaAbility,
            boolean allowRequestShowHand,
            Stops stops) {
    }

    /**
     * A table toy: a die, a counter or a note that every player and spectator of the game sees. It sits on a card
     * ({@code on} is the card id) or in a player's seat ({@code on} is the player id, {@code x} and {@code z} in that
     * seat's frame). Toys are not part of the game: the engine never sees them, and its counters stay the real ones.
     */
    /** {@code rolls} counts a die's rolls, so a client can show a roll that came up with the same number. */
    public record Toy(String id, String kind, String on, double x, double z, int sides, int value, String text, String owner, int rolls) {
    }

    /** Pushed as "toys" whenever a game's toys change, and to a session when it joins or watches a game. */
    public record Toys(String gameId, List<Toy> toys) {
    }
}
