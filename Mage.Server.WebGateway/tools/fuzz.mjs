// A hostile client for a running gateway: node fuzz.mjs [ws://localhost:8080/ws]
// Sends every command broken JSON, wrong types, missing fields, huge strings and unknown ids, both before and after
// signing in. It passes when each answer is an error or a reply, no answer shows Java text, the socket stays open,
// and another client still works afterwards.
// Run it against a throw-away stack: it sends feedback too, so start that stack with FEEDBACK_WEBHOOK= empty.
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const http = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
const COMMANDS = `connect register resetPassword changePassword newRecoveryCode setSettings serverState serverMessages ping
deckPreview savedDecks savedDeckPut savedDeckDelete deckLegality deckExport deckGenerate cardSearch cardSets lobby
createTable roomUsers finishedMatches chatFindByRoom chatLeave watchTable gameWatchStart gameWatchStop replayInit
replayStart replayNext replayPrevious replaySkip replayStop swapSeats deckSubmit deckSave feedback joinTable addAi
startMatch leaveTable removeTable gameJoin toyAdd toyMove toyUpdate toyRemove diceRoll playerUUID playerBoolean
playerInteger playerString playerMana playerAction cheat boardSnapshots boardRestore matchQuit chatFindByGame
chatFindByTable chatJoin chatSend cardPrints cardSuggest tokenPrints tokenArts tokenArtPut tokenArtDelete
deckBracket botDeck presets presetPut presetDelete botReady simOpen simExpand simClose signOut`.split(/\s+/);
const FIELDS = ['tableId', 'gameId', 'playerId', 'chatId', 'roomId', 'deckText', 'text', 'message', 'name', 'username',
  'password', 'action', 'data', 'aiType', 'skill', 'manaType', 'value', 'id', 'kind', 'x', 'y', 'query', 'format', 'snapshot',
  'images', 'code', 'newPassword', 'oldPassword', 'settings', 'seat', 'count', 'sides', 'toyId', 'host', 'port', 'server',
  'bracket', 'colors', 'deckType', 'preset', 'decks'];
const uuid = () => crypto.randomUUID();
const bad = [null, 42, -1, 1e99, true, [], {}, [1, 2], { a: { b: [] } }, '', ' ', 'not-a-uuid', uuid(), '0'.repeat(1000),
  '<img src=x onerror=alert(1)>', '\u0000', '{{7*7}}', "'; drop table users; --", 'A'.repeat(1_000_000)];
// what a message may reveal: Java class names and stack frames
const LEAK = /\b(java|javax|org|mage|com)\.[a-z]+[.\w]*|Exception|\bat [\w.$]+\(|No enum constant|NullPointer|\.java:\d+/;

const open = () => new Promise((resolve, reject) => {
  const ws = new WebSocket(url);
  ws.pending = new Map();
  ws.seen = [];
  ws.onerror = () => reject(new Error('socket error'));
  ws.onclose = () => { ws.closed = true; };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    ws.seen.push(m);
    // an error for a frame without a usable id carries no id either: it answers the one question we have open
    const key = m.id && ws.pending.has(m.id) ? m.id : (!m.id && (m.type === 'error' || m.type === 'reply') ? [...ws.pending.keys()][0] : undefined);
    if (key) { ws.pending.get(key)(m); ws.pending.delete(key); }
    if (m.type === 'hello') resolve(ws);
  };
});
const ask = (ws, type, payload, raw) => new Promise((resolve) => {
  const id = 'f' + Math.random().toString(36).slice(2);
  const timer = setTimeout(() => { ws.pending.delete(id); resolve(null); }, 4000);
  ws.pending.set(id, (m) => { clearTimeout(timer); resolve(m); });
  ws.send(raw ?? JSON.stringify({ id, type, payload }));
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const problems = [];
const note = (what, detail) => { problems.push(`${what}: ${String(detail).slice(0, 160)}`); };
let sent = 0, answered = 0, silent = 0;

async function check(ws, label, type, payload, raw) {
  if (ws.closed) { note('socket closed before', label); return false; }
  sent++;
  if (sent % 3000 === 0) console.error(`${sent} sent, ${silent} silent, now ${label.slice(0, 60)}`);
  const t0 = Date.now();
  const m = await ask(ws, type, payload, raw);
  if (Date.now() - t0 > 4500) note('an answer took over 4.5 s', `${label} (${Date.now() - t0} ms)`);
  if (!m) { silent++; if (silent <= 20) console.error(`no answer: ${label}`); return true; }
  answered++;
  const text = JSON.stringify(m.payload ?? m);
  if (m.type === 'error' && LEAK.test(m.payload?.message ?? '')) note('Java text in an error', `${label} -> ${m.payload.message}`);
  if (m.type !== 'error' && m.type !== 'reply') note('odd answer type', `${label} -> ${m.type}`);
  if (text.length > 100_000) note('huge answer', `${label} -> ${text.length} bytes`);
  return true;
}

async function sweep(ws, phase) {
  // broken frames first
  for (const raw of ['', 'not json', '{', '[]', 'null', '42', '"str"', '{"type":42}', '{"id":{},"type":[]}', '{"type":"connect"}', '\u0000\u0001']) {
    await check(ws, `${phase} raw ${JSON.stringify(raw)}`, null, null, raw);
  }
  // a refused sign in takes the server three seconds by design, so connect only gets a few variants
  for (const type of [...COMMANDS, 'nope', '', '__proto__', 'constructor', 'A'.repeat(10_000)]) {
    if (type === 'feedback' && phase === 'signed in') { /* sent below, with empty webhook stack */ }
    await check(ws, `${phase} ${type.slice(0, 30)} no payload`, type, undefined);
    await check(ws, `${phase} ${type.slice(0, 30)} {}`, type, {});
    const slow = ['connect', 'serverState', 'cardSets'].includes(type);
    for (const field of type === 'connect' ? ['username', 'password', 'protocol', 'settings'] : slow ? ['x'] : FIELDS) {
      for (const v of type === 'connect' ? bad.slice(0, 4) : slow ? bad.slice(0, 2) : bad) {
        // the 1 MB string only goes to a few fields, 600 commands of it would take minutes
        if (typeof v === 'string' && v.length > 100_000 && !['deckText', 'text', 'name', 'message'].includes(field)) continue;
        if (ws.closed) { note('socket closed in', `${phase} ${type} ${field}`); return; }
        // chat of the lobby and the like is allowed to succeed, only leaks and crashes count
        await check(ws, `${phase} ${type}.${field}=${JSON.stringify(v).slice(0, 20)}`, type, { [field]: v });
      }
    }
  }
}

// ---- run ----
const a = await open();
await sweep(a, 'before sign in');
if (a.closed) note('socket closed', 'during the sweep before sign in');
const b = await open();
const hello = await ask(b, 'connect', { username: 'fuzz' + (Date.now() % 100000) });
if (!hello?.payload?.connected) note('could not sign in', JSON.stringify(hello));
else await sweep(b, 'signed in');

const c = await open();
const ok = await ask(c, 'connect', { username: 'after' + (Date.now() % 100000) });
const state = ok?.payload?.connected ? await ask(c, 'serverState', {}) : null;
if (!state?.payload?.state?.gameTypes?.length) note('a fresh client no longer works', JSON.stringify(state)?.slice(0, 100));
const health = await fetch(http + '/healthz').then((r) => r.text()).catch((e) => String(e));
if (health !== 'ok') note('healthz', health);
[a, b, c].forEach((w) => w.close());
await wait(200);
console.log(`${sent} messages, ${answered} answered, ${silent} with no answer`);
const unique = [...new Set(problems)];
unique.slice(0, 80).forEach((p) => console.log('PROBLEM', p));
console.log(unique.length ? `${unique.length} problems` : 'OK');
process.exit(unique.length ? 1 : 0);
