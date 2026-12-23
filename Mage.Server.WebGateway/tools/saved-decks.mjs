// Saved decks on a running gateway: node saved-decks.mjs [ws://localhost:8080/ws]
// Registers a new name, so run it against a test stack, not a server people use. Checks save, list, rename, the
// fifty deck cap, delete, and that an unregistered name is refused.
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const fail = (msg) => { console.error('FAIL:', msg); process.exit(1); };
setTimeout(() => fail('timeout'), 30000);

function open() {
  const ws = new WebSocket(url);
  const waiting = new Map();
  let n = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    const w = waiting.get(msg.id);
    if (!w) return;
    waiting.delete(msg.id);
    msg.type === 'error' ? w.reject(new Error(msg.payload.message)) : w.resolve(msg.payload);
  };
  const call = (type, payload = {}) => new Promise((resolve, reject) => {
    const id = `m${++n}`;
    waiting.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, type, payload }));
  });
  return new Promise((resolve) => ws.addEventListener('message', () => resolve({ ws, call }), { once: true }));
}

const refused = async (p, text) => {
  try { await p; } catch (e) { if (e.message.includes(text)) return; fail(`wrong refusal: ${e.message}`); }
  fail(`not refused, expected "${text}"`);
};

const user = `deck${Date.now() % 1e8}`;
const password = 'saved-decks-check';
const text = '4 [M10:146] Lightning Bolt\n20 [M10:242] Mountain\nSB: 1 [M10:146] Lightning Bolt';

const guest = await open();
await guest.call('connect', { username: `${user}g` });
await refused(guest.call('savedDecks'), 'Register');
guest.ws.close();

const reg = await open();
await reg.call('register', { username: user, password });
reg.ws.close();
const { ws, call } = await open();
const login = await call('connect', { username: user, password });
if (!login.registered) fail('connect does not say the name is registered');

let { decks } = await call('savedDecks');
if (decks.length) fail('a new account has decks');
({ decks } = await call('savedDeckPut', { name: ' Burn ', text, cards: 25 }));
if (decks.length !== 1 || decks[0].name !== 'Burn' || decks[0].text !== text) fail('save did not keep the deck');
({ decks } = await call('savedDeckPut', { name: 'Burn 2', oldName: 'Burn', text, cards: 25 }));
if (decks.map((d) => d.name).join() !== 'Burn 2') fail('rename kept the old name');
for (let i = 1; i < 50; i++) ({ decks } = await call('savedDeckPut', { name: `d${i}`, text, cards: 25 }));
if (decks.length !== 50) fail(`expected 50 decks, got ${decks.length}`);
await refused(call('savedDeckPut', { name: 'eleventh', text, cards: 25 }), 'Delete one first');
({ decks } = await call('savedDeckPut', { name: 'd3', text: '1 [M10:146] Lightning Bolt', cards: 1 }));
if (decks.length !== 50) fail('overwriting at the cap failed');
({ decks } = await call('savedDeckDelete', { name: 'd3' }));
if (decks.length !== 49) fail('delete failed');
({ decks } = await call('savedDecks'));
if (decks.length !== 49) fail('list after delete is wrong');
const { deck } = await call('deckPreview', { text, deckType: '' });
if (deck.main[0]?.setCode !== 'M10' || deck.sideboard.length !== 1) fail('the saved text does not read back with its printings');
console.log('OK: saved decks');
ws.close();
process.exit(0);
