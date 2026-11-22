// Table toys through the gateway: two players and a spectator of a two-game match.
// usage: node table-toys.mjs [ws://localhost:8080/ws]
// Checks: a toy reaches both players and the spectator, a spectator's change is refused, a roll reaches the game chat,
// the limits hold, and the second game of the match starts with no toys.
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const deckText = '60 Mountain';
const suffix = Math.floor(Math.random() * 900 + 100);
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => fail('timeout'), 180000);
const until = async (what, ok, ms = 20000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (ok()) return; await sleep(200); }
  fail('waited too long for ' + what);
};
const refused = async (promise, text) => {
  try { await promise; } catch (e) { if (e.message.includes(text)) return; fail(`expected "${text}", got "${e.message}"`); }
  fail(`expected a refusal with "${text}"`);
};

const a = new Bot('A', url), b = new Bot('B', url), c = new Bot('C', url);
await Promise.all([a.open(), b.open(), c.open()]);
await sleep(300);
for (const [bot, name] of [[a, 'toyA'], [b, 'toyB'], [c, 'toyC']]) {
  if (!(await bot.call('connect', { username: name + suffix })).connected) fail(name + ' login');
}
const created = await a.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, vsAi: false, winsNeeded: 2, name: 'toys e2e' });
let table;
for (let i = 0; i < 20 && !table; i++) {
  table = (await b.call('lobby')).tables.find((t) => t.id === created.table.id);
  if (!table) await sleep(500);
}
if (!table) fail('B never saw the table');
if (!(await b.call('joinTable', { tableId: table.id, deckText })).joined) fail('B could not join');
if (!(await a.call('startMatch', { tableId: table.id })).started) fail('start refused');
await until('both players in the game', () => a.gameId && b.gameId && a.toys && b.toys);
const game1 = a.gameId;
if (!(await c.call('watchTable', { tableId: table.id })).watching) fail('C could not watch');
await until('the spectator in the game', () => c.toys);
await until('a game state', () => a.me());
const chat = await a.call('chatFindByGame', { gameId: game1 });
await a.call('chatJoin', { chatId: chat.chatId });

// a die from A reaches everyone
const added = await a.call('toyAdd', { gameId: game1, kind: 'die', sides: 20, on: a.me().id, x: 1, z: 2 });
await until('the die at B and C', () => b.toys.toys.length === 1 && c.toys.toys.length === 1);
const die = c.toys.toys[0];
if (die.id !== added.id || die.sides !== 20 || die.value < 1 || die.value > 20 || die.owner !== 'toyA' + suffix) fail('bad die ' + JSON.stringify(die));
log('die', JSON.stringify(die));

// B rolls it, the roll goes to the chat
await b.call('diceRoll', { gameId: game1, id: die.id });
await until('a roll in the chat', () => (a.chat ?? []).some((m) => m.includes('rolled a d20')));
// the roll count goes up even when the number comes up the same, so every client can show the roll
await until('the roll counted for C', () => c.toys.toys.some((t) => t.id === die.id && t.rolls === 1));

// counters and notes change, and the spectator only watches
const counter = await b.call('toyAdd', { gameId: game1, kind: 'counter', on: b.me().id, value: 3, text: 'poison' });
await b.call('toyUpdate', { gameId: game1, id: counter.id, value: 4 });
await until('the counter at 4 for C', () => c.toys.toys.some((t) => t.id === counter.id && t.value === 4 && t.text === 'poison'));
await refused(c.call('toyAdd', { gameId: game1, kind: 'note', on: a.me().id, text: 'hi' }), 'Only the players');
await refused(c.call('diceRoll', { gameId: game1, id: die.id }), 'Only the players');
await refused(a.call('toyAdd', { gameId: game1, kind: 'note', on: a.me().id, text: 'x'.repeat(201) }), 'under 200');
await refused(a.call('toyAdd', { gameId: game1, kind: 'die', sides: 7, on: a.me().id }), 'sides');
await refused(a.call('toyAdd', { gameId: game1, kind: 'note', on: '<b>', text: 'x' }), 'card or a player');
for (let i = c.toys.toys.length; i < 60; i++) await a.call('toyAdd', { gameId: game1, kind: 'counter', on: a.me().id, value: i });
await refused(a.call('toyAdd', { gameId: game1, kind: 'counter', on: a.me().id }), 'already has 60');
await a.call('toyRemove', { gameId: game1, id: counter.id });
await until('59 toys for C', () => c.toys.toys.length === 59);
log('limits and spectator checks passed');

// the next game of the match has its own, empty, table
await a.call('playerAction', { gameId: game1, action: 'CONCEDE' });
await until('the second game', () => a.gameId !== game1 && b.gameId !== game1, 60000);
await until('an empty toy list for game 2', () => a.toys.gameId === a.gameId && a.toys.toys.length === 0);
await refused(a.call('toyAdd', { gameId: game1, kind: 'note', on: a.me().id, text: 'old game' }), 'Only the players');
log('OK: toys reach players and spectators, spectators cannot change them, rolls reach the chat, limits hold, a new game starts empty');
process.exit(0);
