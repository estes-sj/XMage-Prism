// Checks that a saved board brings its match timer: loading a save from a game with a timer turns the timer on in a
// game made without one, and with `off` the other way round.
// usage: node restore-timer.mjs ws://localhost:8080/ws deck.txt [on|off]
import { readFileSync } from 'node:fs';
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const deckText = readFileSync(process.argv[3], 'utf8');
const savedHasTimer = (process.argv[4] ?? 'on') === 'on';
const GAME = 'Commander Two Player Duel';
const DECK = 'Variant Magic - Commander';
const suffix = Math.floor(Math.random() * 900 + 100);
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => fail('timeout'), 300000);

class Player extends Bot {
  constructor(name) { super(name, url); this.hold = false; this.held = null; this.request = null; }
  onMessage(m) {
    if (m.type === 'USER_REQUEST_DIALOG') this.request = m.payload;
    return super.onMessage(m);
  }
  async respond(type, ev) {
    if (this.hold && type === 'GAME_SELECT') { this.held = ev; return; }
    return super.respond(type, ev);
  }
}
const clocks = (p) => p.state.players.map((x) => x.timeLeftSeconds);

const a = new Player('A'), b = new Player('B');
await Promise.all([a.open(), b.open()]);
await sleep(300);
if (!(await a.call('connect', { username: 'timA' + suffix })).connected) fail('A login');
if (!(await b.call('connect', { username: 'timB' + suffix })).connected) fail('B login');

async function startGame(timeLimit) {
  a.gameId = b.gameId = null;
  const created = await a.call('createTable', { gameType: GAME, deckType: DECK, deckText, vsAi: false, name: 'timer restore e2e', timeLimit });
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

// game 1: play until a turn is saved
const firstGame = await startGame(savedHasTimer ? 'MIN__20' : 'NONE');
log('first game', firstGame, savedHasTimer ? 'with a timer' : 'without a timer');
let saved;
for (let i = 0; i < 240 && !saved?.turns.length; i++) {
  await sleep(500);
  saved = (await a.call('boardSnapshots', { gameId: firstGame })).games.find((g) => g.gameId === firstGame);
}
if (!saved?.turns.length) fail('no turn was saved');
log('snapshots of game 1:', JSON.stringify(saved));
if (saved.timer !== (savedHasTimer ? 1200 : 0)) fail(`the list says timer ${saved.timer}`);
const turn = saved.turns[saved.turns.length - 1];
a.concedeWhen = () => true;
await a.send('playerAction', { gameId: firstGame, action: 'CONCEDE' });
for (let i = 0; i < 60 && !(a.end && b.end); i++) await sleep(300);
a.concedeWhen = () => false; a.end = b.end = null;
await a.send('matchQuit', { gameId: firstGame });
await b.send('matchQuit', { gameId: firstGame });

// game 2 has the other rules
a.hold = b.hold = true;
const secondGame = await startGame(savedHasTimer ? 'NONE' : 'MIN___5');
log('second game', secondGame);
let loader;
for (let i = 0; i < 240 && !loader; i++) {
  loader = [a, b].find((p) => p.held && p.state?.step === 'PRECOMBAT_MAIN');
  if (!loader) {
    for (const p of [a, b]) if (p.held) { const ev = p.held; p.held = null; p.hold = false; await p.respond('GAME_SELECT', ev); p.hold = true; }
    await sleep(500);
  }
}
if (!loader) fail('nobody got priority in a main phase');
log('clocks before the load:', clocks(loader));
const other = loader === a ? b : a;
await other.call('boardRestore', { gameId: secondGame, fromGameId: firstGame, turn });
for (let i = 0; i < 20 && !loader.request; i++) await sleep(250);
if (!loader.request) fail(`${loader.name} was not asked to agree`);
log('asked:', loader.request.message);
if (!/match timer/.test(loader.request.message)) fail('the question does not mention the timer change');
await loader.call('playerAction', { gameId: secondGame, action: 'BOARD_LOAD_YES', data: loader.request.relatedUserId });
await sleep(2500);
if (!loader.loaded?.ok) fail(`not loaded: ${JSON.stringify(loader.loaded)}`);
const after = clocks(loader);
log('clocks after the load:', after);
if (savedHasTimer ? after.some((t) => !(t > 0 && t <= 1200)) : after.some((t) => t !== 0)) fail('the clocks do not match the saved rules');

// the game goes on, with the timer counting or with nobody losing on time
a.hold = b.hold = false;
for (const p of [a, b]) if (p.held) { const ev = p.held; p.held = null; await p.respond('GAME_SELECT', ev); }
await sleep(15000);
const later = clocks(a);
log('clocks 15 s later:', later, 'turn', a.state.turn);
if (a.end || b.end) fail('the game ended');
if (savedHasTimer && later.reduce((x, y) => x + y) >= after.reduce((x, y) => x + y)) fail('the timer did not count down');
if (!savedHasTimer && later.some((t) => t !== 0)) fail('a clock came back');
log('OK: the load', savedHasTimer ? 'turned the timer on' : 'turned the timer off');
process.exit(0);
