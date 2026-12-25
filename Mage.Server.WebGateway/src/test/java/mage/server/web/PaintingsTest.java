package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class PaintingsTest {

    @Test
    void onlyWhatNamesACardIsPassedOn() {
        assertEquals("set=c17&number=36", Paintings.query("c17", "36", null));
        assertEquals("name=Edgar+Markov%26x%3D1", Paintings.query(null, null, "Edgar Markov&x=1"));
        // a number that is none falls back to the name, and nothing at all asks nothing
        assertEquals("name=Krenko", Paintings.query("c17", "36/../../x", "Krenko"));
        assertNull(Paintings.query("c17", "36&x=1", null));
        assertNull(Paintings.query(null, null, " "));
    }
}
