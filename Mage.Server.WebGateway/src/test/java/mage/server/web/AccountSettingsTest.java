package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AccountSettingsTest {

    @TempDir
    Path tmp;

    @BeforeEach
    void elsewhere() {
        AccountSettings.dir = tmp;
    }

    private static JsonNode json(String s) throws Exception {
        return Json.MAPPER.readTree(s.replace('\'', '"'));
    }

    @Test
    void aChangeKeepsTheOtherValues() throws Exception {
        assertThat(AccountSettings.read("ann")).isNull();
        AccountSettings.put("ann", json("{'ui':{'theme':'gold','keys':{'u':'j','z':'q'}},'mouse':{'handScale':1}}"));
        AccountSettings.put("ann", json("{'ui':{'keys':{'u':'k'}},'touch':{'handScale':2}}"));
        assertThat(AccountSettings.read("ann")).isEqualTo(json("{'ui':{'theme':'gold','keys':{'u':'k'}},'mouse':{'handScale':1},'touch':{'handScale':2}}"));
        assertThat(AccountSettings.read("bob")).isNull();
    }

    @Test
    void onlySettingsOfAReasonableSizeAreSaved() throws Exception {
        for (String bad : new String[]{"{}", "[]", "null", "5", "{'other':{}}", "{'ui':[]}", "{'ui':'x'}", "{'ui':{'theme':'gold'},'x':1}"}) {
            assertThatThrownBy(() -> AccountSettings.put("ann", json(bad))).as(bad).isInstanceOf(IllegalArgumentException.class);
        }
        String big = "{'ui':{'theme':'" + "x".repeat(100_000) + "'}}";
        assertThatThrownBy(() -> AccountSettings.put("ann", json(big))).hasMessageContaining("too large");
        assertThat(AccountSettings.read("ann")).isNull();
    }

    @Test
    void aDamagedFileIsKept() throws Exception {
        AccountSettings.put("ann", json("{'ui':{'theme':'gold'}}"));
        Path file = Files.list(tmp).findFirst().orElseThrow();
        for (String bad : new String[]{"", "null", "[]", "{\"ui\":{"}) {
            Files.writeString(file, bad);
            assertThatThrownBy(() -> AccountSettings.put("ann", json("{'ui':{'theme':'island'}}"))).as(bad).isInstanceOf(IllegalArgumentException.class);
            assertThat(Files.readString(file)).isEqualTo(bad);
        }
    }
}
