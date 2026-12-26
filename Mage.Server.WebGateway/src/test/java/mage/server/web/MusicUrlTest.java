package mage.server.web;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class MusicUrlTest {

    @Test
    void theBrowserMayLoadSongsFromTheirSiteAndNothingElseIsLetIn() {
        String csp = WebGateway.csp("https://songs.example:8443/prism/rooms");
        Assertions.assertTrue(csp.contains("media-src 'self' https://songs.example:8443;"), csp);
        Assertions.assertTrue(csp.contains("https://cloudflareinsights.com https://songs.example:8443;"), csp);
        for (String none : new String[]{"", "/music", "https://a.example; script-src *", "nonsense"}) {
            Assertions.assertTrue(WebGateway.csp(none).contains("media-src 'self'; font-src"), none);
        }
    }
}
