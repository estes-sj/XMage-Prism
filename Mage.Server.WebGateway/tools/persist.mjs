// Does a redeploy keep what people made? node persist.mjs before|after [ws://localhost:8080/ws]
// "before" registers a name, saves a deck and plays a few turns (so a board is saved), and writes persist.json.
// Restart the server, then "after" signs in with the password, finds the deck, uses the recovery code and checks the picture cache.
import { Bot } from './bot.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const step = process.argv[2];
const url = process.argv[3] ?? 'ws://localhost:8080/ws';
const file = process.env.PERSIST_FILE ?? 'persist.json';
const http = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const IMG = 'https://cards.scryfall.io/normal/front/5/9/59fa8e8d-bcb8-47bf-b71a-df11c8d0f2c9.jpg';

if (step === 'before') {
  const name = 'Keep' + (Date.now() % 1e6);
  const password = 'correct horse battery';
  const bot = new Bot(name, url);
  await bot.open();
  await bot.call('connect', { username: 'Reg' + name.slice(4) });
  const reg = await bot.call('register', { username: name, password });
  bot.ws.close();
  const me = new Bot(name, url);
  await me.open();
  if (!(await me.call('connect', { username: name, password })).connected) fail('could not sign in after registering');
  await me.call('savedDeckPut', { name: 'Persisted deck', text: '4 Lightning Bolt\n20 Mountain' });
  const created = await me.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '24 Mountain\n36 Mountain', vsAi: true, name: 'persist' });
  await me.call('startMatch', { tableId: created.table.id });
  for (let i = 0; i < 120 && (me.maxTurn ?? 0) < 3; i++) await sleep(250);
  const picture = await fetch(`${http}/img?u=${encodeURIComponent(IMG)}`).then((r) => r.status);
  writeFileSync(file, JSON.stringify({ name, password, code: reg.recoveryCode, gameId: me.gameId, turn: me.maxTurn, picture }));
  console.log(`before: ${name}, game ${me.gameId} reached turn ${me.maxTurn}, picture ${picture}, recovery code kept`);
  me.ws.close();
  process.exit(0);
}

const saved = JSON.parse(readFileSync(file, 'utf8'));
const me = new Bot(saved.name, url);
await me.open();
const login = await me.call('connect', { username: saved.name, password: saved.password }).catch((e) => fail('sign in after the restart: ' + e.message));
if (!login.connected) fail('the account is gone after the restart');
const decks = await me.call('savedDecks', {});
if (!JSON.stringify(decks).includes('Persisted deck')) fail('the saved deck is gone: ' + JSON.stringify(decks).slice(0, 200));
const reset = await me.call('resetPassword', { username: saved.name, code: saved.code, newPassword: 'another long password' }).catch((e) => fail('the recovery code no longer works: ' + e.message));
if (!reset.recoveryCode) fail('no new recovery code');
const picture = await fetch(`${http}/img?u=${encodeURIComponent(IMG)}`);
console.log(`after: signed in, deck kept, recovery code worked, picture ${picture.status} (${picture.headers.get('x-cache') ?? 'no cache header'})`);
me.ws.close();
process.exit(0);
