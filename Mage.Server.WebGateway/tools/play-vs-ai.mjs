// End-to-end check: log in, create a table against the AI, start it, play a few turns, concede.
// usage: node play-vs-ai.mjs [ws://localhost:8080/ws] [username] [gameType] [deckType]
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const username = process.argv[3] ?? 'e2e_' + Math.floor(Math.random() * 1000);
const gameType = process.argv[4] ?? 'Two Player Duel';
const deckType = process.argv[5] ?? 'Constructed - Freeform';
const deckText = process.env.DECK ?? '24 Mountain\n36 Mountain';

const ws = new WebSocket(url);
const pending = new Map();
let nextId = 1;
const seen = {};
let gameId = null;
let myPlayerId = null;
let handled = new Set();
let turnsPlayed = 0;
let landsPlayed = 0;
let gameOver = false;
let endInfo = null;
let lastSeq = 0;

const fail = (msg) => { console.error('FAIL:', msg); process.exit(1); };
const timer = setTimeout(() => fail('timeout, seen=' + JSON.stringify(seen)), 120000);
const call = (type, payload = {}) => new Promise((resolve, reject) => {
  const id = 'r' + nextId++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, type, payload }));
});
const send = (type, payload) => call(type, payload).catch((e) => console.log('  (command', type, 'failed:', e.message + ')'));

async function onGameMessage(msg) {
  const ev = msg.payload;
  const game = ev.game;
  if (game?.myPlayerId) myPlayerId = game.myPlayerId;
  if (game && game.turn > turnsPlayed) turnsPlayed = game.turn;
  const key = msg.type + ':' + msg.seq;
  if (handled.has(key)) return;
  handled.add(key);
  switch (msg.type) {
    case 'GAME_ASK':
      return send('playerBoolean', { gameId, value: false }); // keep the hand, decline optional prompts
    case 'GAME_SELECT': {
      const land = game?.hand.find((c) => c.playable && c.types.includes('Land'));
      if (land && landsPlayed < 10) { landsPlayed++; return send('playerUUID', { gameId, value: land.id }); }
      if (turnsPlayed >= 3) {
        console.log('conceding on turn', turnsPlayed);
        return send('playerAction', { gameId, action: 'CONCEDE' });
      }
      return send('playerBoolean', { gameId, value: true }); // pass priority
    }
    case 'GAME_TARGET':
      return ev.targets?.length && ev.flag ? send('playerUUID', { gameId, value: ev.targets[0] }) : send('playerBoolean', { gameId, value: false });
    case 'GAME_CHOOSE_ABILITY':
      return send('playerUUID', { gameId, value: ev.abilities[0].id });
    case 'GAME_PLAY_MANA':
    case 'GAME_PLAY_XMANA':
    case 'GAME_CHOOSE_CHOICE':
    case 'GAME_GET_AMOUNT':
    case 'GAME_CHOOSE_PILE':
      return send('playerBoolean', { gameId, value: false });
    case 'GAME_OVER':
      gameOver = true;
  }
}

ws.onerror = () => fail('socket error');
ws.onmessage = async (event) => {
  const msg = JSON.parse(event.data);
  if (msg.seq <= lastSeq) fail(`seq went backwards: ${lastSeq} -> ${msg.seq}`);
  lastSeq = msg.seq;
  seen[msg.type] = (seen[msg.type] ?? 0) + 1;
  if (msg.type === 'reply' || msg.type === 'error') {
    const p = pending.get(msg.id);
    if (p) { pending.delete(msg.id); msg.type === 'error' ? p.reject(new Error(msg.payload.message)) : p.resolve(msg.payload); }
    return;
  }
  if (msg.unmapped) return;
  if (msg.type === 'START_GAME') {
    gameId = msg.payload.gameId;
    console.log('START_GAME', gameId);
    await send('gameJoin', { gameId });
  } else if (msg.type === 'END_GAME_INFO') {
    endInfo = msg.payload;
    console.log('END_GAME_INFO', JSON.stringify(endInfo).slice(0, 200));
    finish();
  } else if (msg.type.startsWith('GAME_')) {
    await onGameMessage(msg);
  }
};

function finish() {
  clearTimeout(timer);
  console.log('seen:', JSON.stringify(seen));
  if (!gameOver && !endInfo) fail('game did not finish');
  console.log('OK: played through turn', turnsPlayed, 'with', landsPlayed, 'lands');
  process.exit(0);
}

ws.onopen = async () => {
  try {
    const login = await call('connect', { username });
    if (!login.connected) fail('login refused');
    const created = await call('createTable', { gameType, deckType, deckText, vsAi: true, name: 'e2e table' });
    console.log('table', created.table.id, created.table.state, 'joined=' + created.joined);
    const started = await call('startMatch', { tableId: created.table.id });
    console.log('startMatch', started.started);
  } catch (e) { fail(e.message); }
};
