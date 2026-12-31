package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import org.apache.log4j.Level;
import org.apache.log4j.Logger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class MetricsTest {

    private static final LocalDate MONDAY = LocalDate.of(2027, 1, 4);

    @TempDir
    Path tmp;

    @BeforeEach
    void useTemporaryFolder() {
        Metrics.dir = tmp.resolve("metrics");
        Metrics.seenDir = tmp.resolve("seen");
        Metrics.clock = MONDAY;
        Metrics.forget();
    }

    @AfterEach
    void useTheRealDay() {
        Metrics.clock = null;
        Metrics.forget();
    }

    private static Metrics.Visitor guest(String name) throws Exception {
        return new Metrics.Visitor(name, false, Json.parse("{\"version\":\"0.10.0\",\"touch\":true,\"table3d\":false,\"highDetail\":true,\"songs\":false}"));
    }

    private JsonNode today() throws Exception {
        return Json.parse(Files.readString(Metrics.dir.resolve("today.json")));
    }

    private List<String> days() throws Exception {
        return Files.readAllLines(Metrics.dir.resolve("days.jsonl"));
    }

    @Test
    void aGuestCountsOnceADayAndLeavesNoName() throws Exception {
        Metrics.tick(List.of(guest("ann"), guest("bob")), 0);
        Metrics.tick(List.of(guest("ann")), 0);
        JsonNode day = today();
        assertThat(day.path("guests").asInt()).isEqualTo(2);
        assertThat(day.path("mostOnline").asInt()).isEqualTo(2);
        assertThat(day.path("uses").path("touch").asInt()).isEqualTo(2);
        assertThat(day.path("uses").path("highDetail").asInt()).isEqualTo(2);
        assertThat(day.path("uses").has("songs")).isFalse();
        assertThat(day.toString()).doesNotContain("ann").doesNotContain("bob");
    }

    @Test
    void aVisitorCountsOnceADayAlsoAfterARestartAndAsAnAccountMadeThatDay() throws Exception {
        Metrics.tick(List.of(guest("ann"), guest("bob")), 0);
        Metrics.forget(); // a restart
        Metrics.tick(List.of(guest("ann"), guest("cid")), 0);
        assertThat(today().path("guests").asInt()).isEqualTo(3);
        assertThat(Files.readString(Metrics.dir.resolve("guests.json"))).doesNotContain("ann").doesNotContain("bob");

        Metrics.visitor(new Metrics.Visitor("ann", true, null)); // ann made an account
        Metrics.visitor(new Metrics.Visitor("dan", true, null));
        Metrics.tick(List.of(), 0);
        assertThat(today().path("guests").asInt()).isEqualTo(2);

        Metrics.clock = MONDAY.plusDays(1);
        Metrics.tick(List.of(guest("bob")), 0);
        assertThat(today().path("guests").asInt()).isEqualTo(1);
    }

    @Test
    void aPersonOnAnotherServerCountsOnceADayThereAndNotHere() throws Exception {
        for (int i = 0; i < 2; i++) {
            Metrics.elsewhere("XMage beta", "ann");
            Metrics.elsewhere("XMage beta", "bob");
            Metrics.elsewhere("Another server", "ann");
            Metrics.tick(List.of(guest("ann")), 0);
            Metrics.forget(); // a restart
        }
        assertThat(today().path("elsewhere").toString()).isEqualTo("{\"XMage beta\":2,\"Another server\":1}");
        assertThat(today().path("guests").asInt()).isEqualTo(1);
    }

    @Test
    void theDayKnowsPeaksAndAverages() throws Exception {
        Metrics.tick(List.of(guest("ann"), guest("bob")), 3);
        Metrics.tick(List.of(guest("ann")), 1);
        JsonNode day = today();
        assertThat(day.path("looks").asInt()).isEqualTo(2);
        assertThat(day.path("onlineSum").asInt()).isEqualTo(3);
        assertThat(day.path("tablesSum").asInt()).isEqualTo(4);
        assertThat(day.path("mostTables").asInt()).isEqualTo(3);
        assertThat(day.path("mostOnlineByHour").elements().next().asInt()).isEqualTo(2);
    }

    @Test
    void theDayKnowsHowNearTheLimitsItCame() throws Exception {
        Metrics.watchMad();
        Logger mad = Logger.getLogger("mage.player.ai.ComputerPlayer6");
        mad.setLevel(Level.WARN); // as on a server
        mad.warn("AI player thinks too long (report it to github):");
        mad.warn(" - player: Ann");
        mad.warn("AI player thinks too long (report it to github):");
        mad.warn("AI look-ahead stopped by memory: old generation 3000 of 4096 MB, 12 nodes");
        Metrics.load(12, 5, 61, 80);
        Metrics.load(9, 7, -1, 95);
        Metrics.load(9, 3, -1, 95);
        Metrics.refused("computers");
        Metrics.refused("computers");
        Metrics.tick(List.of(), 0);
        JsonNode day = today();
        assertThat(day.path("mostComputers").asInt()).isEqualTo(12);
        assertThat(day.path("mostGames").asInt()).isEqualTo(7);
        assertThat(Metrics.gamesNow).isEqualTo(3);
        assertThat(day.path("mostMemory").asInt()).isEqualTo(61);
        assertThat(day.path("mostProcessor").asInt()).isEqualTo(95);
        assertThat(day.path("refused").path("computers").asInt()).isEqualTo(2);
        assertThat(day.path("mad").path("late").asInt()).isEqualTo(2);
        assertThat(day.path("mad").path("memory").asInt()).isEqualTo(1);
    }

    @Test
    void aDayBecomesADiscordMessageAndAPage() throws Exception {
        Files.createDirectories(Metrics.dir);
        Files.writeString(Metrics.dir.resolve("days.jsonl"), "{\"day\":\"2027-01-03\",\"mostOnline\":5,\"finished\":9}\ncut o\n");
        Files.writeString(Metrics.dir.resolve("games-2027.jsonl"), """
                {"day":"2027-01-02","format":"Old"}
                {"day":"2027-01-04","format":"Duel","minutes":10.4,"seats":[{"kind":"mad","skill":4,"result":"won","ownTurns":4,"secondsPerTurn":2.5,"slowestTurn":6},{"kind":"human","commanders":["Krenko, Mob Boss"],"result":"lost"}]}
                """);
        Metrics.load(31, 6, 61, 80);
        Metrics.tick(List.of(guest("ann"), guest("bob")), 1);
        Metrics.refused("computers");
        List<JsonNode> days = Metrics.days(MONDAY.minusDays(1));
        assertThat(days).hasSize(2);
        JsonNode sums = Analytics.games(Metrics.games(MONDAY));
        assertThat(sums.path("bots").toString()).isEqualTo("[{\"kind\":\"mad\",\"skill\":4,\"games\":1,\"won\":1,\"secondsPerTurn\":2.5,\"slowestTurn\":6.0}]");
        assertThat(sums.path("formats")).hasSize(1);
        JsonNode embed = Analytics.message(days.get(1), days.get(0), sums, 40).path("embeds").path(0);
        JsonNode full = Json.parse("{\"day\":\"2027-01-05\",\"mostMemory\":90}");
        assertThat(Analytics.message(full, null, sums, 40).toString()).contains("near its limits").doesNotContain("▲");
        assertThat(embed.path("title").asText()).startsWith("Monday, January 4");
        assertThat(embed.path("description").asText()).contains("1 table was refused");
        assertThat(embed.toString()).contains("**2** online at the peak (▼ 3)", "**31** of 40 computers", "Memory 61%, processor 80%", "Krenko, Mob Boss (1)")
                .doesNotContain("ann").doesNotContain("bob");
    }

    /** Mad's log is what is counted, so a new wording there must change it here too. "late" is upstream's own line. */
    @Test
    void madStillSaysWhatIsCounted() throws Exception {
        Path patch = Path.of("..", "patches", "ComputerPlayer6.patch");
        Assumptions.assumeTrue(Files.exists(patch));
        assertThat(Files.readString(patch)).contains(Metrics.MAD_SAYS.get("memory"))
                .contains("+        maxThinkTimeSecs = skill;"); // Metrics reads the skill from it
    }

    @Test
    void aDayGetsItsLineWhenTheNextOneStartsAlsoAfterARestart() throws Exception {
        Metrics.tick(List.of(guest("ann")), 0);
        Metrics.forget();
        Metrics.clock = MONDAY.plusDays(1);
        Metrics.tick(List.of(), 0);
        Metrics.forget();
        Metrics.tick(List.of(), 0);
        assertThat(days()).hasSize(1);
        JsonNode line = Json.parse(days().get(0));
        assertThat(line.path("day").asText()).isEqualTo("2027-01-04");
        assertThat(line.path("v").asInt()).isEqualTo(1);
        assertThat(line.path("guests").asInt()).isEqualTo(1);
        assertThat(today().path("guests").asInt()).isZero();
    }

    @Test
    void anAccountCountsOnceForEachTimeItIsStillThereAfter() throws Exception {
        Metrics.registered("ann");
        assertThat(Metrics.seen("ann")).isTrue();
        assertThat(Metrics.seen("ann")).isFalse();
        Metrics.clock = MONDAY.plusDays(9); // back for the first time, more than a week later
        assertThat(Metrics.seen("ann")).isTrue();
        Metrics.tick(List.of(guest("bob")), 0);
        assertThat(today().path("back").toString()).isEqualTo("{\"1\":1,\"7\":1}");
        Metrics.clock = MONDAY.plusDays(10);
        Metrics.seen("ann");
        Metrics.tick(List.of(guest("bob")), 0);
        assertThat(today().has("back")).isFalse();
        assertThat(Json.parse(days().get(1)).path("accounts7").asInt()).isEqualTo(1);
        assertThat(Json.parse(days().get(0)).path("newAccounts").asInt()).isEqualTo(1);
    }

    @Test
    void theDaysOfAnAccountGoWithIt() throws Exception {
        Metrics.registered("ann");
        Metrics.seen("ann");
        Metrics.seen("bob"); // from before accounts were counted: no first day
        assertThat(Metrics.seenOf("ann").toString()).isEqualTo("{\"first\":\"2027-01-04\",\"last\":\"2027-01-04\"}");
        NameFiles.delete("ann", Metrics.seenDir);
        assertThat(Metrics.seenOf("ann").isEmpty()).isTrue();
        assertThat(Metrics.seenOf("bob").toString()).isEqualTo("{\"last\":\"2027-01-04\"}");
    }

    @Test
    void aStrangersWordsAreNotKept() throws Exception {
        Metrics.pageError("0.10.0");
        Metrics.pageError("my name is ann");
        for (int i = 0; i < 40; i++) Metrics.pageError("9." + i);
        Metrics.tick(List.of(guest("bob")), 0);
        JsonNode health = today().path("health");
        assertThat(health.path("0.10.0").path("pageErrors").asInt()).isEqualTo(1);
        assertThat(health.size()).isLessThanOrEqualTo(21);
        assertThat(health.toString()).doesNotContain("ann");
    }

    @Test
    void whatIsCountedKnowsItsVersion() throws Exception {
        Metrics.tick(List.of(guest("ann")), 0);
        Metrics.songSkipped("bard-jig");
        Metrics.feedback("Feature or \"I need that function\"");
        Metrics.feedback("Ann was here");
        Metrics.tick(List.of(), 0);
        JsonNode day = today();
        assertThat(day.path("version").asText()).isEqualTo("0.10.0");
        assertThat(day.path("skipped").path("0.10.0").path("bard-jig").asInt()).isEqualTo(1);
        assertThat(day.path("feedback").path("0.10.0").toString()).isEqualTo("{\"Idea\":1,\"Other\":1}");
        Files.writeString(Metrics.dir.resolve("games-2027.jsonl"), """
                {"day":"2027-01-04","version":"0.9.9","people":1,"room":"random - tavern","roomChanges":["manor"]}
                {"day":"2027-01-04","version":"0.10.0","people":2,"room":"tavern"}
                {"day":"2027-01-04","version":"0.10.0","people":0,"room":"manor"}
                """);
        JsonNode sums = Analytics.games(Metrics.games(MONDAY));
        assertThat(sums.path("rooms").toString())
                .isEqualTo("[{\"room\":\"random - tavern\",\"games\":1,\"left\":1,\"movedTo\":{\"manor\":1},\"versions\":{\"0.9.9\":1}},"
                        + "{\"room\":\"tavern\",\"games\":1,\"left\":0,\"movedTo\":{},\"versions\":{\"0.10.0\":1}}]");
        assertThat(Analytics.message(day, Json.parse("{\"version\":\"0.9.9\"}"), sums, 40).toString())
                .contains("New version: 0.10.0, before it was 0.9.9", "random - tavern: 1", "tavern: 1", "1 song skipped", "Idea: 1");
    }

    @Test
    void theTimeSignedInAddsUpAndIsRankedForAccountsOnly() throws Exception {
        Metrics.registered("ann");
        Metrics.seen("ann");
        Metrics.addTime("ann", 10);
        Metrics.addTime("ann", 3);
        Metrics.addTime("bob", 200);
        com.fasterxml.jackson.databind.node.ObjectNode players = Json.MAPPER.createObjectNode();
        players.putArray("found").addObject().put("name", "ann").put("registered", true);
        players.withArray("found").addObject().put("name", "bob").put("registered", false);
        Analytics.visits(players, Analytics.seen(List.of("ann", "bob", "never")));
        assertThat(players.path("onSite").toString()).isEqualTo("[{\"name\":\"bob\",\"minutes\":100,\"last\":\"\"},{\"name\":\"ann\",\"minutes\":6,\"last\":\"2027-01-04\"}]");
        assertThat(players.path("found").path(0).path("visits").toString()).isEqualTo("{\"first\":\"2027-01-04\",\"last\":\"2027-01-04\",\"minutes\":6.5}");
        assertThat(players.path("found").path(1).has("visits")).isFalse();
    }

    private static JsonNode game(String... seats) {
        com.fasterxml.jackson.databind.node.ObjectNode game = Json.MAPPER.createObjectNode().put("format", "Duel").put("minutes", seats.length);
        for (String s : seats) game.withArray("seats").addObject().put("kind", s.split(" ")[0]).put("result", s.split(" ")[1]);
        return game;
    }

    @Test
    void aGameIsCompletedOnlyWhenAPersonStayedAndSomebodyWasBeaten() {
        assertThat(Analytics.end(game("human lost", "mad won"))).isEqualTo("completed");
        assertThat(Analytics.end(game("human won", "mad conceded"))).isEqualTo("completed");
        assertThat(Analytics.end(game("human won", "human left", "human lost"))).isEqualTo("completed");
        assertThat(Analytics.end(game("mad won", "oxide lost"))).isEqualTo("completed");
        assertThat(Analytics.end(game("human draw", "human draw"))).isEqualTo("completed");
        // the computers played on alone
        assertThat(Analytics.end(game("human conceded", "mad won", "mad lost", "mad lost"))).isEqualTo("conceded");
        assertThat(Analytics.end(game("human won", "human conceded"))).isEqualTo("conceded");
        assertThat(Analytics.end(game("human timeout", "human conceded", "human won"))).isEqualTo("left");
        assertThat(Analytics.end(game("human stopped", "mad stopped"))).isEqualTo("stopped");
        assertThat(Analytics.games(List.of(game("human lost", "mad won"), game("human conceded", "mad won", "mad lost"))).path("formats").toString())
                .isEqualTo("[{\"format\":\"Duel\",\"games\":2,\"completed\":1,\"minutes\":2.0,\"minutesCutShort\":3.0,\"cutShort\":{\"conceded\":1}}]");
        com.fasterxml.jackson.databind.node.ObjectNode odd = (com.fasterxml.jackson.databind.node.ObjectNode) game("human left", "mad won");
        List<JsonNode> days = List.of(game("human lost", "mad won"), game("human conceded", "mad won", "mad lost"), odd.put("format", "a/b~c"));
        days.forEach(g -> ((com.fasterxml.jackson.databind.node.ObjectNode) g).put("day", "2026-12-28"));
        assertThat(Analytics.formatDays(days).toString()).isEqualTo("{\"2026-12-28\":{\"Duel\":{\"completed\":1,\"cutShort\":1},\"a/b~c\":{\"cutShort\":1}}}");
    }

    @Test
    void changedSettingsAreCountedOnceForEachPlayerWithoutTheirName() throws Exception {
        String page = "{\"version\":\"0.10.1\",\"changed\":{\"calm\":\"true\",\"stops.yourTurn.upkeep\":\"true\",\"arena\":\"<b>ann\",\"bad key\":\"1\"}}";
        List<Metrics.Visitor> online = List.of(new Metrics.Visitor("ann", false, Json.parse(page)),
                new Metrics.Visitor("bob", false, Json.parse("{\"version\":\"0.10.1\",\"changed\":{}}")), guest("old"));
        Metrics.tick(online, 0);
        Metrics.tick(online, 0);
        JsonNode day = today();
        assertThat(day.path("settingsTold").path("0.10.1").asInt()).isEqualTo(2);
        assertThat(day.path("settings").toString()).isEqualTo("{\"0.10.1\":{\"calm\":{\"true\":1},\"stops.yourTurn.upkeep\":{\"true\":1}}}");
    }

    @Test
    void answersToThePagesQuestionsAreCountedWithoutTheName() throws Exception {
        Metrics.promptAnswered("highDetail", "yes");
        Metrics.promptAnswered("highDetail", "yes");
        Metrics.promptAnswered("highDetail", "no");
        Metrics.promptAnswered("highDetail", "Ann was here");
        for (int i = 0; i < 200; i++) Metrics.promptAnswered("made" + i, "up");
        Metrics.tick(List.of(), 0);
        JsonNode answers = today().path("prompts").elements().next();
        assertThat(answers.path("highDetail.yes").asInt()).isEqualTo(2);
        assertThat(answers.path("highDetail.no").asInt()).isEqualTo(1);
        assertThat(answers.toString()).doesNotContain("Ann");
        assertThat(answers.size()).isEqualTo(100);
    }

    @Test
    void skippedSongsAreCountedByTheirFileOnly() throws Exception {
        Metrics.songSkipped("bard-jig");
        Metrics.songSkipped("bard-jig");
        Metrics.songSkipped("Ann was here");
        for (int i = 0; i < 2000; i++) Metrics.songSkipped("made-up-" + i);
        Metrics.tick(List.of(), 0);
        JsonNode skipped = today().path("skipped").elements().next();
        assertThat(skipped.path("bard-jig").asInt()).isEqualTo(2);
        assertThat(skipped.has("Ann was here")).isFalse();
        assertThat(skipped.size()).isEqualTo(1500);
    }

    @Test
    void everyPersonInAGameCountsWithWhatTheyPlayOn() throws Exception {
        Metrics.Shown shown = new Metrics.Shown();
        shown.on("ann", Json.parse("{\"device\":\"Phone\",\"system\":\"iOS\",\"browser\":\"Safari\",\"app\":true,\"touch\":true}"));
        shown.on("ann", Json.parse("{\"device\":\"Computer\",\"system\":\"Linux\",\"browser\":\"Firefox\"}")); // came back at the desk
        shown.on("bob", Json.parse("{\"device\":\"Phone\",\"system\":\"iOS\",\"browser\":\"Bob was here\"}"));
        shown.on("old", null);
        assertThat(shown.devices.toString()).isEqualTo("{ann={\"device\":\"Phone\",\"system\":\"iOS\",\"browser\":\"Safari\",\"app\":true}}");

        String phone = "{\"kind\":\"human\",\"device\":\"Phone\",\"system\":\"iOS\",\"browser\":\"Safari\",\"app\":true}";
        String desk = "{\"kind\":\"human\",\"device\":\"Computer\",\"system\":\"Linux\",\"browser\":\"Firefox\",\"app\":false}";
        List<JsonNode> games = new java.util.ArrayList<>();
        for (String s : List.of(phone + "," + desk + "," + desk, desk + ",{\"kind\":\"mad\"}", phone + ",{\"kind\":\"human\"}")) {
            JsonNode seats = Json.parse("[" + s + "]");
            int people = (int) java.util.stream.StreamSupport.stream(seats.spliterator(), false).filter(x -> "human".equals(x.path("kind").asText())).count();
            games.add(Json.MAPPER.createObjectNode().put("day", "2027-01-04").put("people", people).set("seats", seats));
        }
        JsonNode sums = Analytics.games(games);
        assertThat(sums.path("devices").toString()).isEqualTo("[{\"device\":\"Computer\",\"players\":3,\"app\":0,\"games\":2},{\"device\":\"Phone\",\"players\":2,\"app\":2,\"games\":2}]");
        assertThat(sums.path("browsers").path(0).toString()).isEqualTo("{\"browser\":\"Firefox\",\"system\":\"Linux\",\"device\":\"Computer\",\"players\":3}");
        assertThat(sums.path("together").toString()).isEqualTo("[{\"mix\":\"Computer ×2, Phone\",\"games\":1}]");
        assertThat(sums.path("devicesUnknown").asInt()).isEqualTo(1);
        assertThat(Analytics.seatDays(games, "device").toString()).isEqualTo("{\"2027-01-04\":{\"Phone\":2,\"Computer\":3}}");
    }

    @Test
    void aGameKnowsWhoSawItFlatAndWhoIn3D() throws Exception {
        Metrics.Shown shown = new Metrics.Shown();
        shown.view("ann", "2D");
        shown.view("ann", "2D");
        shown.view("bob", "2D");
        shown.view("bob", "3D");
        shown.view("bob", "3D");
        shown.view("cat", "3D");
        shown.view("old", "");
        shown.view("eve", "Eve was here");
        assertThat(shown.views).isEqualTo(java.util.Map.of("ann", "2D", "bob", "Both", "cat", "3D"));

        List<JsonNode> games = List.of(Json.parse("{\"day\":\"2027-01-04\",\"people\":3,\"seats\":[{\"kind\":\"human\",\"device\":\"Computer\",\"view\":\"2D\"},"
                + "{\"kind\":\"human\",\"device\":\"Phone\",\"view\":\"2D\"},{\"kind\":\"human\",\"device\":\"Computer\",\"view\":\"Both\"},{\"kind\":\"mad\"},{\"kind\":\"human\"}]}"));
        JsonNode sums = Analytics.games(games);
        assertThat(sums.path("views").toString()).isEqualTo("[{\"view\":\"2D\",\"players\":2,\"computers\":1},{\"view\":\"Both\",\"players\":1,\"computers\":1}]");
        assertThat(sums.path("viewsUnknown").asInt()).isEqualTo(1);
        assertThat(Analytics.seatDays(games, "view").toString()).isEqualTo("{\"2027-01-04\":{\"2D\":2,\"Both\":1}}");
    }

    @Test
    void aRoomCountsOnlyWhenSomebodySawIt() {
        Metrics.Shown shown = new Metrics.Shown();
        assertThat(shown.room("random - tavern")).isEqualTo("random - tavern"); // an older page says nothing
        shown.see("ann", "nebula");
        shown.see("ann", "nebula");
        assertThat(shown.room("random - tavern")).isEqualTo("flat - nebula");
        shown.see("bob", "felt");
        assertThat(shown.room("random - tavern")).isEqualTo("flat - mixed");
        // bob changes his mind and looks at the room
        shown.see("bob", "tavern");
        assertThat(shown.room("random - tavern")).isEqualTo("random - tavern");
        assertThat(shown.seen.get("ann")).containsExactly("flat - nebula");
        assertThat(shown.seen.get("bob")).containsExactly("flat - felt", "tavern");
    }

    @Test
    void theRoomsATableMovesToAreKeptInTheirOrder() {
        Metrics.Shown shown = new Metrics.Shown();
        shown.move("hoard");
        shown.move("hoard");
        shown.move("ann was here");
        shown.move("tavern");
        assertThat(shown.moves).containsExactly("hoard", "tavern");
        for (int i = 0; i < 50; i++) shown.move(i % 2 == 0 ? "hoard" : "tavern");
        assertThat(shown.moves).hasSize(20);
    }

    @Test
    void aBotsTurnsAreTimed() {
        Metrics.Turns turns = new Metrics.Turns();
        turns.add(2, 1);
        turns.add(2, 3);
        turns.add(4, 2);
        turns.close();
        assertThat(turns.count).isEqualTo(2);
        assertThat(turns.seconds).isEqualTo(6);
        assertThat(turns.longest).isEqualTo(4);
    }
}
