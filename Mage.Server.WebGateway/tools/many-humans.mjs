// Three people and five computers in one free for all: node many-humans.mjs [ws://localhost:8080/ws] [computers=5] [turns=8]
// The people pass priority and keep their hands (bot.mjs), then concede when the game reaches the turn. The game
// must start for all eight seats, every person must see the other seven, and everyone must be told when it ends.
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const computers = Number(process.argv[3] ?? 5);
const turns = Number(process.argv[4] ?? 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const stamp = String(Date.now() % 1e5);
const deckText = '24 Mountain\n36 Mountain';
setTimeout(() => fail('timeout'), 600000);

const people = ['A', 'B', 'C'].map((k) => new Bot(`m${k}${stamp}`, url));
for (const p of people) { await p.open(); await p.call('connect', { username: p.name }); }
const [a, b, c] = people;
const seats = ['HUMAN', 'HUMAN', ...Array(computers).fill('COMPUTER_MAD')];
const created = await a.call('createTable', { gameType: 'Free For All', deckType: 'Constructed - Freeform', deckText, seats, name: 'eight seats' });
console.log('table', created.table.id, 'seats', created.table.seats?.length);
for (const p of [b, c]) {
  const joined = await p.call('joinTable', { tableId: created.table.id, deckText });
  if (!joined.joined) fail(`${p.name} could not join`);
}
const started = await a.call('startMatch', { tableId: created.table.id });
if (!started.started) fail('start refused');
for (const p of people) p.concedeWhen = () => (p.state?.turn ?? 0) >= turns;
const t0 = Date.now();
while (people.some((p) => !p.end && !p.over)) {
  await sleep(500);
  if (Date.now() - t0 > 420000) fail('the game did not end: ' + people.map((p) => `${p.name} turn ${p.state?.turn}`).join(', '));
}
const seen = people.map((p) => p.state?.players.length);
console.log('seats seen by each person:', seen.join(', '), 'turns reached', Math.max(...people.map((p) => p.maxTurn)));
if (seen.some((n) => n !== 3 + computers)) fail(`everyone should see ${3 + computers} players, saw ${seen}`);
for (const p of people) p.ws.close();
console.log(`OK: eight seats, game ended for all three people after ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(0);
