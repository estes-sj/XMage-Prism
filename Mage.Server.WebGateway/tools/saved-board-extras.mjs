// Saved boards keep the unusual pieces too: an emblem, tokens, an exiled card and a planeswalker's loyalty, seeded with
// the [saved-extras] cheat group. Needs the test-mode dev stack (docker/compose.dev.yml):
//   node saved-board-extras.mjs ws://localhost:18081/ws
// One player against the computer seeds the board, plays on to the next turn's first main phase (when the server saves
// it), concedes, starts a new game and loads that turn. A computer seat needs nobody's agreement.
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:18081/ws';
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => fail('timeout'), 300000);

const look = (s) => {
  const me = s.players.find((p) => p.you);
  const names = (cards) => cards.map((c) => c.name + (c.counters?.length ? ` [${c.counters.map((k) => `${k.count} ${k.name}`).join(', ')}]` : '')).sort().join(', ');
  return { battlefield: names(me.battlefield.filter((c) => !c.types.includes('Land'))), exile: names(me.exile), command: names(me.command) };
};

class Player extends Bot {
  constructor() { super('X', url); this.cheatState = 'idle'; this.boards = {}; }
  onMessage(m) {
    if (m.type === 'GAME_CHOOSE_CHOICE' && this.cheatState === 'asked') {
      const options = m.payload.choice?.options ?? {};
      const key = Object.keys(options).find((k) => options[k].startsWith('saved-extras ('));
      this.cheatState = 'chosen';
      this.handled.add(`${m.type}:${m.seq}`);
      this.lastSeq = m.seq;
      return this.send('playerString', { gameId: this.gameId, value: key });
    }
    return super.onMessage(m);
  }
  scan() {
    super.scan();
    const s = this.state;
    if (s.step === 'PRECOMBAT_MAIN' && s.activePlayerId === s.myPlayerId && !this.boards[s.turn]) this.boards[s.turn] = look(s);
  }
  async respond(type, ev) {
    if (this.holdInMain && type === 'GAME_SELECT' && this.state.step === 'PRECOMBAT_MAIN' && this.state.activePlayerId === this.state.myPlayerId) {
      this.held = ev;
      return;
    }
    return super.respond(type, ev);
  }
}

const p = new Player();
await p.open();
await sleep(300);
const name = 'extras' + Math.floor(Math.random() * 900 + 100);
if (!(await p.call('connect', { username: name })).connected) fail('login');
const deckText = '30 Mountain\n30 Plains';
async function newGame() {
  p.gameId = null; p.boards = {}; p.end = null; p.over = null;
  const created = await p.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, vsAi: true, name });
  await p.call('startMatch', { tableId: created.table.id });
  for (let i = 0; i < 60 && !p.gameId; i++) await sleep(500);
  if (!p.gameId) fail('game did not start');
}

// game 1: in my first main phase, seed the board
p.holdInMain = true;
await newGame();
const first = p.gameId;
for (let i = 0; i < 120 && !p.held; i++) await sleep(500);
if (!p.held) fail('never held priority in my main phase');
p.cheatState = 'asked';
await p.call('cheat', { gameId: first, playerId: p.state.myPlayerId });
for (let i = 0; i < 40 && !p.me()?.command.length; i++) await sleep(250);
const seeded = look(p.state);
log('seeded:', JSON.stringify(seeded));
if (!seeded.command.includes('Emblem') && !seeded.command.length) fail('the cheat did not seed an emblem');
const seededTurn = p.state.turn;
// play on to my next turn's first main phase, which the server saves
p.holdInMain = false; p.held = null;
const resume = p.held; // eslint quiet
void resume;
await p.send('playerBoolean', { gameId: first, value: true });
for (let i = 0; i < 240 && !Object.keys(p.boards).some((t) => Number(t) > seededTurn); i++) await sleep(500);
const turn = Number(Object.keys(p.boards).find((t) => Number(t) > seededTurn));
if (!turn) fail('never reached my next main phase');
const want = p.boards[turn];
log(`turn ${turn}:`, JSON.stringify(want));
const saved = (await p.call('boardSnapshots', { gameId: first })).games.find((g) => g.gameId === first);
if (!saved?.turns.includes(turn)) fail(`turn ${turn} was not saved: ${JSON.stringify(saved)}`);
await p.send('playerAction', { gameId: first, action: 'CONCEDE' });
for (let i = 0; i < 60 && !p.end; i++) await sleep(300);
await p.send('matchQuit', { gameId: first });

// game 2: load the saved turn
p.holdInMain = true; p.held = null;
await newGame();
const second = p.gameId;
for (let i = 0; i < 120 && !p.held; i++) await sleep(500);
if (!p.held) fail('game 2: never held priority in my main phase');
const asked = await p.call('boardRestore', { gameId: second, fromGameId: first, turn });
log('asked:', asked.restored);
// it loads the next time a player has priority in a first main phase: answer the held prompt so the engine asks again
const held = p.held; p.held = null; p.holdInMain = false;
for (let i = 0; i < 40; i++) {
  await sleep(500);
  const now = look(p.state);
  if (now.command === want.command && now.exile === want.exile && now.battlefield === want.battlefield) {
    log('after load:', JSON.stringify(now));
    log('OK: the emblem, the tokens, the exiled card and the loyalty came back');
    process.exit(0);
  }
  if (i === 4 && held) await p.send('playerBoolean', { gameId: second, value: false });
}
fail(`after load: ${JSON.stringify(look(p.state))}, want ${JSON.stringify(want)}`);
