// Outside bots over the gateway (BotRegistry): sign in with a bot key, the invite to a table with a BOT seat, the held
// seat, the start, the computer tag, a bot that does not answer, and a bot that drops mid-game.
// usage: BOT_KEY=... node bot-invite.mjs [ws://localhost:18090/ws]   (the server needs BOT_KEYS containing BOT_KEY)
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:18090/ws';
const key = process.env.BOT_KEY ?? 'test-bot-key';
const GAME = 'Two Player Duel', DECK = 'Constructed - Freeform';
const deckText = '20 Mountain\n20 Forest\n4 Grizzly Bears\n4 Lightning Bolt\n12 Raging Goblin';
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms, what) => { const end = Date.now() + ms; while (Date.now() < end) { if (f()) return; await sleep(200); } fail('timed out waiting for ' + what); };
const refused = async (p, text) => { try { await p; } catch (e) { if (!text || e.message.includes(text)) return e.message; fail(`wrong refusal: ${e.message}`); } fail('expected a refusal: ' + text); };
setTimeout(() => fail('timeout'), 180000);
const n = Math.floor(Math.random() * 900 + 100);

const person = new Bot('P', url), other = new Bot('Q', url), bot = new Bot('O', url);
await Promise.all([person.open(), other.open(), bot.open()]);
await sleep(300);

// a person may not take a bot's name; a wrong key is refused
await refused(other.call('connect', { username: 'Sneaky_bot' }), 'are for bots');
await refused(other.call('connect', { username: 'Oxide', botKey: 'wrong' }), 'Wrong bot key');
if (!(await other.call('connect', { username: 'q' + n })).connected) fail('Q login');
const signed = await bot.call('connect', { username: 'Oxide', botKey: key });
if (!signed.connected || !signed.bot || !/^Oxide\d?_bot$/.test(signed.userName)) fail('bot login: ' + JSON.stringify(signed));
log('bot signed in as', signed.userName);
if (!(await person.call('connect', { username: 'p' + n })).connected) fail('P login');
const state = (await person.call('serverState')).state;
if (!state.bots.includes('Oxide')) fail('serverState.bots should name the bot: ' + state.bots);
await refused(person.call('createTable', { gameType: GAME, deckType: DECK, deckText, name: 'no such bot', seats: ['BOT:Nobody'] }), 'No bot is free');

// 1. a table with a BOT seat: the bot is invited, sits down and the match starts on its own
bot.attack = true;
const created = await person.call('createTable', { gameType: GAME, deckType: DECK, deckText, name: 'bot e2e', seats: [{ type: 'BOT:Oxide', skill: 3, deck: { source: 'text', text: deckText } }] });
await until(() => bot.invite, 5000, 'the invite');
if (bot.invite.skill !== 3 || bot.invite.tableId !== created.table.id || !bot.invite.deckText) fail('invite: ' + JSON.stringify(bot.invite));
await until(() => person.gameId && bot.gameId && person.state && bot.state, 20000, 'the game to start for both');
const seen = person.state.players.find((p) => !p.you);
if (seen.name !== signed.userName || seen.human !== false) fail('the bot should show as a computer: ' + JSON.stringify({ name: seen.name, human: seen.human }));
if (person.state.players.find((p) => p.you).human !== true) fail('the person should stay human');
log('game started, the bot shows as a computer');
if ((await person.call('serverState')).state.bots.includes('Oxide')) fail('a playing bot is not idle');

// 2. the bot drops mid-game: it concedes, the person wins
bot.ws.close();
await until(() => person.end, 20000, 'the end of the game after the bot left');
if (!person.end.won) fail('the person should win when the bot drops');
log('bot dropped, person won');

// 3. a bot that does not answer: the seat is held, nobody else can take it, the table goes after 10 s
const lazy = new Bot('L', url);
lazy.ignoreInvites = true;
await lazy.open(); await sleep(200);
if (!(await lazy.call('connect', { username: 'Oxide', botKey: key })).connected) fail('second bot login');
const t2 = await person.call('createTable', { gameType: GAME, deckType: DECK, deckText, name: 'bot e2e 2', seats: ['BOT:Oxide'] });
await until(() => lazy.invite, 5000, 'the second invite');
await refused(other.call('joinTable', { tableId: t2.table.id, deckText }), 'held for a bot');
await until(() => person.botMissing, 15000, 'botMissing');
if (person.botMissing.tableId !== t2.table.id) fail('botMissing names the wrong table');
// the room refreshes its table list on a timer
let gone = false;
for (let i = 0; i < 30 && !gone; i++) { gone = !(await person.call('lobby')).tables.some((t) => t.id === t2.table.id); if (!gone) await sleep(500); }
if (!gone) fail('the table should be removed');
if ((await lazy.call('botReady')).ready !== true) fail('botReady');
await refused(person.call('botReady'), 'Only a bot');
log('missing bot: seat held, table removed, owner told');
for (const b of [person, other, lazy]) b.ws.close();
log('OK');
process.exit(0);
