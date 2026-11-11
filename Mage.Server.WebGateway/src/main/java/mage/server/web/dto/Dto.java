package mage.server.web.dto;

import java.util.List;
import java.util.Map;

/**
 * The wire contract between the gateway and the browser. These records, not the engine's view classes,
 * are what travels as JSON, so an upstream change to a view class cannot silently change the protocol.
 * TypeScript types for the web client are generated from this file.
 */
public final class Dto {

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
            String attachedTo) {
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
            PermanentState permanent) {
    }

    public record ManaPool(int white, int blue, int black, int red, int green, int colorless) {
    }

    public record Player(
            String id,
            String name,
            boolean you,
            boolean human,
            int life,
            int libraryCount,
            int handCount,
            boolean active,
            boolean hasPriority,
            boolean left,
            boolean monarch,
            boolean initiative,
            int wins,
            int winsNeeded,
            List<Counter> counters,
            ManaPool mana,
            List<Card> battlefield,
            List<Card> graveyard,
            List<Card> exile,
            List<Card> command) {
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
            List<CombatGroup> combat) {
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
            Integer min,
            Integer max,
            Map<String, String> options,
            Choice choice,
            List<AbilityOption> abilities,
            List<String> amountLabels,
            /** label of the engine's extra button, for example "All attack"; answer it with playerString "special" */
            String specialButton) {
    }

    public record GameEnd(String gameInfo, String matchInfo, String additionalInfo, boolean won, int wins, int loses, int winsNeeded) {
    }

    public record Chat(String username, long time, String message, String color, String messageType, String turnInfo) {
    }

    public record TableEvent(String roomId, String tableId, String parentTableId, String gameId, String playerId, boolean flag) {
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
            List<Seat> seats) {
    }

    public record DeckEntry(String name, String setCode, String number, int count) {
    }

    public record DeckPreview(List<DeckEntry> main, List<DeckEntry> sideboard, List<String> errors, List<String> validationErrors, boolean valid) {
    }
}
