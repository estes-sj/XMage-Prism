package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ChatLinesTest {

    private static Dto.Chat line(String who, String text, String type) {
        return new Dto.Chat(who, 0, text, null, type, null);
    }

    @Test
    void aReportHoldsWhatTheTwoWroteAsPlainText() {
        ChatLines lines = new ChatLines();
        lines.add(line("bob", "you &lt;fool&gt; ``` <font color='red'>Shock</font>", "TALK"));
        lines.add(line("cat", "not my business", "TALK"));
        lines.add(line("ann", "stop\nbob: sorry", "TALK"));
        lines.add(line("bob", "psst", "WHISPER_FROM"));
        lines.add(line("bob", "go away", "WHISPER_TO"));
        lines.add(line(null, "bob has joined", "STATUS"));
        assertThat(lines.between("bob", "ann", 2000)).isEqualTo("Chat (UTC):\n```\n"
                + "01-01 00:00 bob: you <fool> ''' Shock\n"
                + "01-01 00:00 ann: stop bob: sorry\n"
                + "01-01 00:00 bob (whisper): psst\n"
                + "01-01 00:00 ann to bob: go away\n```");
        assertThat(lines.between("dan", "eve", 2000)).isEqualTo("No chat between them was seen.");
    }

    @Test
    void theNewestLinesStayWhenThereAreTooMany() {
        ChatLines lines = new ChatLines();
        for (int i = 0; i < 500; i++) {
            lines.add(line("bob", "line " + i + " " + "x".repeat(100), "TALK"));
        }
        assertThat(lines.between("bob", "ann", 1000)).hasSizeLessThanOrEqualTo(1000).contains("line 499").doesNotContain("line 480");
        assertThat(lines.between("bob", "ann", 1_000_000)).contains("line 400 ").doesNotContain("line 399 ");
    }
}
