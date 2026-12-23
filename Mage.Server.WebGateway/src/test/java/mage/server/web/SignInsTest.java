package mage.server.web;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

class SignInsTest {

    private final Path before = SignIns.dir;
    @TempDir
    Path dir;

    @BeforeEach
    void setUp() {
        SignIns.dir = dir;
    }

    @AfterEach
    void putBack() {
        SignIns.dir = before;
    }

    @Test
    void aTokenIsSwappedOnUseAndTheOldOneEndsSoonAfter() throws Exception {
        long now = System.currentTimeMillis();
        String first = SignIns.issue("Sam");
        String second = SignIns.renew("Sam", first, now);
        assertThat(second).isNotNull().isNotEqualTo(first);
        assertThat(SignIns.renew("Sam", first, now + SignIns.GRACE / 2)).isNotNull();
        assertThat(SignIns.renew("Sam", first, now + SignIns.GRACE + 1)).isNull();
        assertThat(SignIns.renew("Sam", second, now + SignIns.GRACE + 1)).isNotNull();
    }

    @Test
    void aTokenEndsAfter30DaysAndBelongsToOneName() throws Exception {
        String token = SignIns.issue("Sam");
        assertThat(SignIns.renew("Zed", token)).isNull();
        assertThat(SignIns.renew("Sam", "")).isNull();
        assertThat(SignIns.renew("Sam", token, System.currentTimeMillis() + SignIns.DAYS_30 + 1000)).isNull();
    }

    @Test
    void signingOutEndsOneAndANewPasswordAll() throws Exception {
        String phone = SignIns.issue("Sam");
        String desk = SignIns.issue("Sam");
        SignIns.forget("Sam", phone);
        assertThat(SignIns.renew("Sam", phone)).isNull();
        desk = SignIns.renew("Sam", desk);
        assertThat(desk).isNotNull();
        SignIns.forgetAll("Sam");
        assertThat(SignIns.renew("Sam", desk)).isNull();
    }

    @Test
    void theFileHoldsNoTokenAndAUsedOneMakesRoomFirst() throws Exception {
        String phone = SignIns.issue("Sam");
        String desk = SignIns.issue("Sam");
        for (int i = 0; i < 3 * SignIns.MAX; i++) {
            desk = SignIns.renew("Sam", desk);
        }
        String saved = Files.readString(dir.resolve(NameFiles.hex("Sam") + ".json"));
        assertThat(saved).doesNotContain(desk).doesNotContain(phone);
        assertThat(SignIns.renew("Sam", phone)).isNotNull();
    }
}
