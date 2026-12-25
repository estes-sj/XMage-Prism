package mage.server.web;

import com.fasterxml.jackson.databind.node.ObjectNode;
import mage.cards.Card;
import mage.cards.RateCard;
import mage.constants.ColoredManaSymbol;
import mage.server.web.dto.Dto;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Booster drafts: eight seats, three packs of one set, computers in the seats nobody takes. At the end each person has a
 * pool to build from, and three of the computers' decks to play against;
 * the room stays until each page has them and leaves.
 */
// shortcut: in memory, a restart ends the drafts under way; keep them on disk if servers restart in the middle of the day
final class Drafts {

    static final int SEATS = 8;
    static final int PACKS = 3;
    /** the games after a draft are against three of its computers */
    static final int RIVALS = 3;
    static final int MAX_PEOPLE = SEATS - RIVALS;
    /** nobody holds up the others for longer; alone there is no clock */
    static final int PICK_S = 75;
    private static final int MAX_ROOMS = 40;
    private static final long IDLE_MS = 2 * 60 * 60_000L;

    private static final class Room {
        final UUID id = UUID.randomUUID();
        final Dto.SetInfo set;
        /** in seat order, the first one opened the draft; a name stays when its person leaves a draft under way */
        final List<String> people = new ArrayList<>();
        final List<String> gone = new ArrayList<>();
        Pod<Card> pod;
        long endsAt;
        int round;
        long touched = System.currentTimeMillis();

        Room(Dto.SetInfo set, String by) {
            this.set = set;
            people.add(by);
        }

        List<String> here() {
            return people.stream().filter(p -> !gone.contains(p)).toList();
        }
    }

    private static final Map<UUID, Room> ROOMS = new ConcurrentHashMap<>();
    private static final ScheduledExecutorService CLOCK = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "draft clock");
        t.setDaemon(true);
        return t;
    });

    private Drafts() {
    }

    private static Card best(List<Card> pack, List<Card> picks) {
        List<ColoredManaSymbol> colors = RateCard.chooseDeckColors(picks);
        return pack.stream().max(Comparator.comparingInt(c -> RateCard.rateCard(c, colors))).orElseThrow();
    }

    private static Room roomOf(String name) {
        return ROOMS.values().stream().filter(r -> {
            synchronized (r) {
                return r.here().contains(name);
            }
        }).findFirst().orElse(null);
    }

    private static Room mine(String name) {
        Room room = roomOf(name);
        if (room == null) throw new IllegalArgumentException("You are in no draft.");
        return room;
    }

    static synchronized void open(String name, String set) {
        ROOMS.values().removeIf(r -> System.currentTimeMillis() - r.touched > IDLE_MS);
        if (roomOf(name) != null) throw new IllegalArgumentException("Leave your draft first.");
        if (ROOMS.size() >= MAX_ROOMS) throw new IllegalArgumentException("Too many drafts are open now. Try again later.");
        Dto.SetInfo info = Sealed.sets().stream().filter(s -> s.code().equals(set)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("That set has no boosters."));
        Room room = new Room(info, name);
        ROOMS.put(room.id, room);
        tell(room);
    }

    static synchronized void join(String name, UUID id) {
        if (roomOf(name) != null) throw new IllegalArgumentException("Leave your draft first.");
        Room room = ROOMS.get(id);
        if (room == null) throw new IllegalArgumentException("That draft is gone.");
        synchronized (room) {
            if (room.pod != null) throw new IllegalArgumentException("That draft has started.");
            if (room.people.size() >= MAX_PEOPLE) throw new IllegalArgumentException("That draft is full.");
            room.people.add(name);
        }
        tell(room);
    }

    static void start(String name) {
        Room room = mine(name);
        synchronized (room) {
            if (!room.people.get(0).equals(name)) throw new IllegalArgumentException("Whoever opened the draft starts it.");
            if (room.pod != null) return;
            room.pod = new Pod<>(SEATS, PACKS, room.people.size(), () -> Sealed.booster(room.set.code()), Drafts::best);
            moved(room);
        }
        tell(room);
    }

    static void pick(String name, UUID card) {
        Room room = mine(name);
        synchronized (room) {
            if (room.pod == null) throw new IllegalArgumentException("The draft has not started.");
            int seat = room.people.indexOf(name);
            int before = turn(room);
            room.pod.take(seat, room.pod.hand(seat).stream().filter(c -> c.getId().equals(card)).findFirst().orElse(null));
            if (turn(room) != before) moved(room);
        }
        tell(room);
    }

    static synchronized void leave(String name) {
        Room room = roomOf(name);
        if (room == null) return;
        synchronized (room) {
            if (room.pod == null) room.people.remove(name);
            else {
                int before = turn(room);
                room.gone.add(name);
                // nobody left: the computers need not play it out
                if (!room.here().isEmpty()) room.pod.leave(room.people.indexOf(name));
                if (turn(room) != before) moved(room);
            }
            if (room.here().isEmpty()) ROOMS.remove(room.id);
        }
        tell(room);
        send(name, null);
    }

    /** A person whose page closed: out of a draft that waits, still in one under way, where the clock picks for them. */
    static void closed(String name) {
        Room room = roomOf(name);
        if (room != null && room.pod == null) leave(name);
    }

    private static int turn(Room room) {
        return room.pod.over ? -1 : room.pod.pack * 100 + room.pod.pick;
    }

    /** the packs moved on: a new clock for everyone */
    private static void moved(Room room) {
        room.touched = System.currentTimeMillis();
        int round = ++room.round;
        room.endsAt = 0;
        if (room.pod.over || room.here().size() < 2) return;
        room.endsAt = room.touched + PICK_S * 1000L;
        CLOCK.schedule(() -> late(room, round), PICK_S + 1, TimeUnit.SECONDS);
    }

    private static void late(Room room, int round) {
        try {
            synchronized (room) {
                for (int i = 0; i < room.people.size() && room.round == round && !room.pod.over; i++) {
                    int before = turn(room);
                    if (room.pod.waitsFor(i)) room.pod.takeBest(i);
                    if (turn(room) != before) moved(room);
                }
            }
            tell(room);
        } catch (RuntimeException e) {
            org.apache.log4j.Logger.getLogger(Drafts.class).error("Draft " + room.id + ": the clock could not pick", e);
        }
    }

    /** In a draft under way: a restart would end it, so the check before an update counts it like a game. */
    static boolean picking(String name) {
        Room room = roomOf(name);
        if (room == null) return false;
        synchronized (room) {
            return room.pod != null && !room.pod.over;
        }
    }

    /** The drafts one can still join, and the one this person is in. */
    static void list(ObjectNode p, String name) {
        var open = p.putArray("open");
        for (Room r : ROOMS.values()) {
            synchronized (r) {
                if (r.pod != null || r.people.size() >= MAX_PEOPLE || r.people.isEmpty()) continue;
                ObjectNode o = open.addObject().put("id", r.id.toString()).put("set", r.set.name());
                o.set("people", Json.MAPPER.valueToTree(r.people));
            }
        }
        Room mine = roomOf(name);
        if (mine != null) state(p.putObject("mine"), mine, name);
    }

    private static void tell(Room room) {
        List<String> here;
        synchronized (room) {
            here = room.here();
        }
        here.forEach(name -> send(name, room));
    }

    private static void send(String name, Room room) {
        WebGateway.sessions.values().stream().filter(s -> s.isLocalPlayer(name)).forEach(s -> s.push("draft", p -> {
            if (room != null) state(p.putObject("mine"), room, name);
        }));
    }

    private static void state(ObjectNode p, Room room, String name) {
        synchronized (room) {
            int seat = room.people.indexOf(name);
            p.put("id", room.id.toString()).put("set", room.set.code()).put("setName", room.set.name());
            p.set("people", Json.MAPPER.valueToTree(room.here()));
            p.put("owner", seat == 0).put("started", room.pod != null);
            if (room.pod == null || seat < 0) return;
            Pod<Card> pod = room.pod;
            p.put("pack", pod.pack).put("pick", pod.pick).put("over", pod.over);
            // the server's and the page's clocks may differ
            p.put("left", room.endsAt == 0 ? 0 : Math.max(0, room.endsAt - System.currentTimeMillis()));
            p.set("cards", Json.MAPPER.valueToTree(ViewMapper.deckCards(pod.over ? List.of() : pod.hand(seat))));
            p.set("picks", Json.MAPPER.valueToTree(ViewMapper.deckCards(pod.picks.get(seat))));
            var waiting = p.putArray("waiting");
            for (int i = 0; i < room.people.size(); i++) if (pod.waitsFor(i)) waiting.add(room.people.get(i));
            if (!pod.over) return;
            Sealed.pool(p, pod.picks.get(seat));
            var rivals = p.putArray("rivals");
            for (int i = SEATS - RIVALS; i < SEATS; i++) rivals.add(DeckSupport.export(Sealed.build(pod.picks.get(i)), "dck"));
        }
    }
}
