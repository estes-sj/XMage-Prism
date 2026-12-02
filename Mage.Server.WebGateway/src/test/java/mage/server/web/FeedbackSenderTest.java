package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FeedbackSenderTest {

    @Test
    void newNamesDoNotGetAroundTheServerWideLimit() {
        FeedbackSender.throttle("ann");
        assertThatThrownBy(() -> FeedbackSender.throttle("ann")).hasMessageContaining("Wait");
        assertThatThrownBy(() -> FeedbackSender.throttle("bob")).hasMessageContaining("Wait");
    }
}
