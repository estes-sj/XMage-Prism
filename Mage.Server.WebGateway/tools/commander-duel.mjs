// Two humans play a Commander Two Player Duel through the gateway.
// usage: node commander-duel.mjs ws://localhost:8080/ws deck.txt
// Player A creates the table, B joins, A starts. Each bot keeps its hand, plays lands and casts its commander
// from the command zone as soon as it can; when both have, A concedes and B must see the win.
import { readFileSync } from 'node:fs';
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const deckText = readFileSync(process.argv[3], 'utf8');
const GAME = 'Commander Two Player Duel';
const DECK = 'Variant Magic - Commander';
const suffix = Math.floor(Math.random() * 900 + 100);
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
setTimeout(() => fail('timeout'), 240000);

const a = new Bot('A', url), b = new Bot('B', url);
await Promise.all([a.open(), b.open()]);
await new Promise((r) => setTimeout(r, 300));
if (!(await a.call('connect', { username: 'cmdrA' + suffix })).connected) fail('A login');
if (!(await b.call('connect', { username: 'cmdrB' + suffix })).connected) fail('B login');

const preview = (await a.call('deckPreview', { text: deckText, deckType: DECK })).deck;
log('deck valid for Commander:', preview.valid, preview.validationErrors);
if (!preview.valid) fail('deck is not valid');

const created = await a.call('createTable', { gameType: GAME, deckType: DECK, deckText, vsAi: false, name: 'commander e2e' });
log('table', created.table.id, created.table.state, created.table.seats.map((s) => s.name));
// the room refreshes its table list on a timer, so a second user sees a new table a moment later
let table;
for (let i = 0; i < 20 && !table; i++) {
  table = (await b.call('lobby')).tables.find((t) => t.id === created.table.id);
  if (!table) await new Promise((r) => setTimeout(r, 500));
}
if (!table) fail('B never saw the table in the lobby');
if (table.owned) fail('B must not own the table');
if (!created.table.owned) fail('A must own the table');
if (!(await b.call('joinTable', { tableId: table.id, deckText })).joined) fail('B could not join');
if (!(await a.call('startMatch', { tableId: table.id })).started) fail('start refused');

// play until both players have cast their commander
const deadline = Date.now() + Number(process.env.WAIT ?? 200000);
while (Date.now() < deadline && !(a.commanderCast && b.commanderCast)) await new Promise((r) => setTimeout(r, 500));
for (const bot of [a, b]) log(`[${bot.name}] turn ${bot.state?.turn} step ${bot.state?.step} priority=${bot.state?.priorityPlayerName} active=${bot.state?.players.find((p) => p.id === bot.state.activePlayerId)?.name} me=${bot.me()?.name}`);
log(`commander cast: A=${a.commanderCast} B=${b.commanderCast} (turn ${Math.max(a.maxTurn, b.maxTurn)})`);
const info = a.commanderSeen?.commanderInfo;
log('A commander:', a.commanderSeen?.name, JSON.stringify(info));
if (!a.commanderCast || !b.commanderCast) fail('a commander was never cast');

// A attacks with its commander: declaring attackers, no block from B, then commander damage must be tracked
a.attack = true;
const foeName = b.me().name;
const damageSeen = () => Object.values(a.me()?.battlefield.find((c) => c.commanderInfo)?.commanderInfo.damage ?? {}).reduce((x, y) => x + y, 0);
const attackDeadline = Date.now() + Number(process.env.ATTACK_WAIT ?? 150000);
while (Date.now() < attackDeadline && damageSeen() === 0) await new Promise((r) => setTimeout(r, 500));
const tracked = a.me()?.battlefield.find((c) => c.commanderInfo)?.commanderInfo;
log('after attack, A commander info:', JSON.stringify(tracked), '| B life:', b.me()?.life, '| bolts cast by A:', a.boltsCast);
if (tracked?.damage[foeName] !== 3) fail(`expected 3 commander damage to ${foeName}, got ${JSON.stringify(tracked?.damage)} (raw rules: ${JSON.stringify(a.me()?.battlefield.find((c) => c.commanderInfo)?.rules)})`);
if (b.me().life >= 40) fail('B should have lost life');
// B sees the same public information about A's commander
const seenByB = b.state.players.find((p) => !p.you).battlefield.find((c) => c.commanderInfo)?.commanderInfo;
if (seenByB?.damage[foeName] !== 3) fail('B does not see the commander damage on A\'s commander');

a.concedeWhen = () => true;
await a.send('playerAction', { gameId: a.gameId, action: 'CONCEDE' });
const end = Date.now() + 30000;
while (Date.now() < end && !(a.end && b.end)) await new Promise((r) => setTimeout(r, 300));
log('A end:', a.end?.gameInfo, '| B end:', b.end?.gameInfo);
if (!a.end || !b.end) fail('both players should receive END_GAME_INFO');
if (a.end.won || !b.end.won) fail('B should have won');
log('seen A:', JSON.stringify(a.seen));
log('OK: commander duel played, both cast their commander, A attacked for commander damage and a bolt, A conceded and B won');
process.exit(0);
