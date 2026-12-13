package mage.server.web;

import org.junit.jupiter.api.Test;

import java.io.*;
import java.util.HashMap;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SerialFilterTest {

    private static Object roundTrip(Object o) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(o);
        }
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(WebGateway.SERIAL_FILTER));
            return in.readObject();
        }
    }

    @Test
    void gadgetClassesAreRefusedAndGameDataIsNot() throws Exception {
        assertThatThrownBy(() -> roundTrip(new org.apache.commons.beanutils.BeanComparator<>("x")))
                .isInstanceOf(InvalidClassException.class);
        HashMap<String, Object> data = new HashMap<>();
        data.put("id", UUID.randomUUID());
        data.put("error", new java.rmi.RemoteException("x"));
        data.put("deck", new mage.cards.decks.DeckCardLists());
        assertThat(((HashMap<?, ?>) roundTrip(data)).size()).isEqualTo(3);
    }
}
