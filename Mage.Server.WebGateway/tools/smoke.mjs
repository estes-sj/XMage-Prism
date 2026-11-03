// Smoke test for a running gateway: node smoke.mjs [ws://localhost:8080/ws] [username]
// Connects, logs in, asks for the server state and prints every message it sees.
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const username = process.argv[3] ?? 'smoketest';
const ws = new WebSocket(url);
let step = 0;
const fail = (msg) => { console.error('FAIL:', msg); process.exit(1); };
const timer = setTimeout(() => fail('timeout'), 15000);

ws.onerror = () => fail('socket error');
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  console.log(JSON.stringify(msg).slice(0, 200));
  if (msg.type === 'hello') {
    ws.send(JSON.stringify({ id: 'c1', type: 'connect', payload: { username } }));
  } else if (msg.type === 'error') {
    fail(msg.payload.message);
  } else if (msg.type === 'reply' && msg.id === 'c1') {
    if (!msg.payload.connected) fail('login refused');
    ws.send(JSON.stringify({ id: 's1', type: 'serverState', payload: {} }));
  } else if (msg.type === 'reply' && msg.id === 's1') {
    const state = msg.payload.state;
    if (!state || !state.gameTypes?.length) fail('no game types in server state');
    const names = state.gameTypes.map((g) => g.name);
    if (!names.includes('Commander Two Player Duel')) fail('Commander Two Player Duel missing');
    console.log('OK: %d game types, %d deck types', names.length, state.deckTypes?.length ?? 0);
    clearTimeout(timer);
    ws.close();
  }
};
