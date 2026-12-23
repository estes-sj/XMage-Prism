// Checks that a game survives a restart: the server saves the board each turn and a new game can load it.
// usage: node restore-board.mjs ws://localhost:8080/ws deck.txt
// Two humans play a Commander duel until A's commander has hit B. The board of the next turn's main phase is noted,
// A concedes, the same players start a new game, and loading the saved turn must give back that board.
import { readFileSync } from 'node:fs';
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const deckText = readFileSync(process.argv[3], 'utf8');
const GAME = 'Commander Two Player Duel';
const DECK = 'Variant Magic - Commander';
const suffix = Math.floor(Math.random() * 900 + 100);
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => fail('timeout'), 420000);

/** what must come back after a restore: the player's own view of themselves */
const board = (s) => {
  const me = s.players.find((p) => p.you);
  const names = (cards) => cards.map((c) => `${c.name}${c.permanent?.tapped ? ' (tapped)' : ''}`).sort().join(', ');
  return {
    life: me.life, library: me.libraryCount, hand: me.handCount,
    battlefield: names(me.battlefield), graveyard: names(me.graveyard), command: names(me.command),
    damage: JSON.stringify(me.battlefield.concat(me.command).find((c) => c.commanderInfo)?.commanderInfo?.damage ?? {}),
    casts: me.battlefield.concat(me.command).find((c) => c.commanderInfo)?.commanderInfo?.casts ?? 0,
  };
};

class Player extends Bot {
  constructor(name) { super(name, url); this.boards = {}; this.hold = false; this.held = null; this.request = null; }
  onMessage(m) {
    if (m.type === 'USER_REQUEST_DIALOG') this.request = m.payload;
    return super.onMessage(m);
  }
  scan() {
    super.scan();
    // the first update of a turn's first main phase is the moment the server saves the board
    const s = this.state;
    if (s.step === 'PRECOMBAT_MAIN' && !this.boards[s.turn]) this.boards[s.turn] = board(s);
  }
  async respond(type, ev) {
    if (this.hold && type === 'GAME_SELECT') { this.held = ev; return; } // keep priority until the board is loaded
    return super.respond(type, ev);
  }
}

const a = new Player('A'), b = new Player('B');
await Promise.all([a.open(), b.open()]);
await sleep(300);
if (!(await a.call('connect', { username: 'restA' + suffix })).connected) fail('A login');
if (!(await b.call('connect', { username: 'restB' + suffix })).connected) fail('B login');

async function startGame() {
  a.gameId = b.gameId = null;
  const created = await a.call('createTable', { gameType: GAME, deckType: DECK, deckText, vsAi: false, name: 'restore e2e' });
  let table;
  for (let i = 0; i < 20 && !table; i++) {
    table = (await b.call('lobby')).tables.find((t) => t.id === created.table.id);
    if (!table) await sleep(500);
  }
  if (!table) fail('B never saw the table');
  if (!(await b.call('joinTable', { tableId: table.id, deckText })).joined) fail('B could not join');
  if (!(await a.call('startMatch', { tableId: table.id })).started) fail('start refused');
  for (let i = 0; i < 60 && !(a.gameId && b.gameId); i++) await sleep(500);
  if (!a.gameId) fail('game did not start');
  return a.gameId;
}

// game 1: play until A's commander has dealt damage, then until the next turn's main phase is saved
const firstGame = await startGame();
log('first game', firstGame);
let deadline = Date.now() + 200000;
while (Date.now() < deadline && !(a.commanderCast && b.commanderCast)) await sleep(500);
if (!a.commanderCast) fail('commanders never cast');
a.attack = true;
const hit = () => a.me()?.battlefield.find((c) => c.commanderInfo)?.commanderInfo?.damage;
while (Date.now() < deadline + 100000 && !Object.keys(hit() ?? {}).length) await sleep(500);
if (!Object.keys(hit() ?? {}).length) fail('A never dealt commander damage');
const hitTurn = a.state.turn;
while (Date.now() < deadline + 160000 && !(a.boards[hitTurn + 1] && b.boards[hitTurn + 1])) await sleep(300);
const turn = hitTurn + 1;
const want = { A: a.boards[turn], B: b.boards[turn] };
if (!want.A || !want.B) fail(`turn ${turn} main phase never reached`);
log(`saved turn ${turn}:`, JSON.stringify(want));

const saved = (await a.call('boardSnapshots', { gameId: firstGame })).games.find((g) => g.gameId === firstGame);
log('snapshots of game 1:', JSON.stringify(saved));
if (!saved?.turns.includes(turn)) fail(`turn ${turn} was not saved`);
if ((await b.call('boardSnapshots', { gameId: firstGame })).games.every((g) => g.gameId !== firstGame)) fail('B cannot see the saved game');

a.concedeWhen = () => true;
await a.send('playerAction', { gameId: firstGame, action: 'CONCEDE' });
for (let i = 0; i < 60 && !(a.end && b.end); i++) await sleep(300);
a.concedeWhen = () => false; a.attack = false; a.end = b.end = null;
await a.send('matchQuit', { gameId: firstGame });
await b.send('matchQuit', { gameId: firstGame });

// game 2: the player without priority asks to load the saved board, the one holding priority in a main phase agrees
a.hold = b.hold = true;
const secondGame = await startGame();
log('second game', secondGame);
// the load replaces a board that already has permanents on it: emptying a board of two or more once threw part way
const permanents = (state) => state?.players.reduce((n, p) => n + p.battlefield.length, 0) ?? 0;
let loader;
for (let i = 0; i < 240 && !loader; i++) {
  loader = [a, b].find((p) => p.held && p.state?.step === 'PRECOMBAT_MAIN' && permanents(p.state) >= 2);
  if (!loader) {
    // a prompt outside the main phase is answered so the game moves on
    for (const p of [a, b]) if (p.held) { const ev = p.held; p.held = null; p.hold = false; await p.respond('GAME_SELECT', ev); p.hold = true; }
    await sleep(500);
  }
}
if (!loader) fail('nobody got priority in a main phase with two permanents on the board');
log('loading over a board with', permanents(loader.state), 'permanents');
const other = loader === a ? b : a;
const asked = await other.call('boardRestore', { gameId: secondGame, fromGameId: firstGame, turn });
log(`${other.name} asked:`, asked.restored);
for (let i = 0; i < 20 && !loader.request; i++) await sleep(250);
if (!loader.request) fail(`${loader.name} was not asked to agree`);
await sleep(1500);
if (JSON.stringify(board(a.state)) === JSON.stringify(want.A)) fail('the board loaded before everyone agreed');
await loader.call('playerAction', { gameId: secondGame, action: 'BOARD_LOAD_YES', data: loader.request.relatedUserId });
for (let i = 0; i < 80 && !(a.loaded && b.loaded); i++) await sleep(250);
await sleep(1000);
for (const p of [a, b]) {
  if (!p.loaded?.ok) fail(`${p.name} was not told the board loaded: ${JSON.stringify(p.loaded)}`);
}
log('told:', a.loaded.message);
const got = { A: board(a.state), B: board(b.state) };
log('after load:', JSON.stringify(got));
for (const k of ['A', 'B']) {
  for (const field of Object.keys(want[k])) {
    if (got[k][field] !== want[k][field]) fail(`${k} ${field}: want ${want[k][field]}, got ${got[k][field]}`);
  }
}

// the game goes on after the load
a.hold = b.hold = false;
for (const p of [a, b]) if (p.held) { const ev = p.held; p.held = null; await p.respond('GAME_SELECT', ev); }
const turnAfter = a.state.turn;
for (let i = 0; i < 60 && a.state.turn === turnAfter; i++) await sleep(500);
if (a.state.turn === turnAfter) fail('the game did not go on after the load');
log('OK: the board saved on turn', turn, 'came back in a new game, and the game went on');
process.exit(0);
