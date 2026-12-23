// Tries things a hostile or careless client could do to a running gateway: node abuse.mjs [ws://localhost:8080/ws]
// Run it against a throw-away stack started with FEEDBACK_WEBHOOK= empty, not against the deployed one.
// Each check prints PASS or FAIL. The script exits 1 when any check failed.
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const http = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' - ' + String(detail).slice(0, 200) : ''}`); };
const LEAK = /\b(java|javax|org|mage|com)\.[a-z]+[.\w]*|Exception|\bat [\w.$]+\(|No enum constant|\.java:\d+/;

async function client(name) {
  const bot = new Bot(name, url);
  await bot.open();
  const r = await bot.call('connect', { username: name });
  if (!r.connected) throw new Error('could not sign in as ' + name);
  return bot;
}
const tryCall = async (bot, type, payload) => {
  try { return { ok: true, value: await bot.call(type, payload) }; } catch (e) { return { ok: false, message: e.message }; }
};
const stamp = String(Date.now() % 1e6);

// ---- 1. acting for someone else, in a running game ----
{
  // the victim plays to turn 4 and then waits, so the game is still running while the attacker tries things
  class Holding extends Bot {
    async respond(type, ev) {
      if ((this.state?.turn ?? 0) >= 4 && this.release) await this.release;
      return super.respond(type, ev);
    }
  }
  let letGo;
  const victim = new Holding('victim' + stamp, url);
  victim.release = new Promise((r) => { letGo = r; });
  await victim.open();
  await victim.call('connect', { username: victim.name });
  const attacker = await client('attacker' + stamp);
  const deckText = '24 Mountain\n36 Mountain';
  const created = await victim.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, vsAi: true, name: 'victim table' });
  await victim.call('startMatch', { tableId: created.table.id });
  for (let i = 0; i < 40 && !victim.gameId; i++) await sleep(250);
  for (let i = 0; i < 40 && !victim.state; i++) await sleep(250);
  // a few turns, so the game has saved boards for the attacker to find
  for (let i = 0; i < 80 && (victim.state?.turn ?? 0) < 4; i++) await sleep(250);
  const gameId = victim.gameId, playerId = victim.state?.myPlayerId, tableId = created.table.id;
  check('a game runs for the victim', !!gameId && !!playerId);
  const results = [];
  const hit = async (type, payload) => { const r = await tryCall(attacker, type, payload); results.push([type, r]); return r; };
  await hit('playerBoolean', { gameId, playerId, value: true });
  await hit('playerUUID', { gameId, playerId, value: playerId });
  await hit('playerInteger', { gameId, playerId, value: 1 });
  await hit('playerString', { gameId, playerId, value: 'x' });
  await hit('playerAction', { gameId, playerId, action: 'CONCEDE' });
  await hit('playerAction', { gameId, playerId, action: 'PASS_PRIORITY_UNTIL_TURN_END_STEP' });
  await hit('toyAdd', { gameId, kind: 'note', text: 'hostile' });
  await hit('diceRoll', { gameId, sides: 6 });
  await hit('swapSeats', { tableId });
  await hit('removeTable', { tableId });
  await hit('leaveTable', { tableId });
  await hit('startMatch', { tableId });
  await hit('deckSubmit', { tableId, main: [], sideboard: [] });
  await hit('matchQuit', { gameId });
  await hit('boardRestore', { gameId, snapshotId: 'x' });
  await hit('cheat', { gameId, playerId });
  const snaps = await hit('boardSnapshots', { gameId });
  check('another player gets no saved boards of the victim\'s game', !snaps.ok || (snaps.value.games ?? []).length === 0, JSON.stringify(snaps).slice(0, 100));
  // anyone may watch a game and talk in its chat, as in the original client, but a line carries the sender's own name
  const chat = await victim.call('chatFindByGame', { gameId });
  await victim.call('chatJoin', { chatId: chat.chatId });
  await attacker.call('chatJoin', { chatId: chat.chatId });
  const lines = [];
  const was = victim.ws.onmessage;
  victim.ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === 'CHATMESSAGE') lines.push(m.payload); was(e); };
  await hit('chatSend', { chatId: chat.chatId, message: 'spoof test', userName: victim.name, username: victim.name, from: victim.name });
  await sleep(1500);
  const line = lines.find((l) => /spoof test/.test(l.message));
  check('a chat line shows the name of whoever sent it, not a name in the request', !!line && /attacker/.test(line.username ?? line.from ?? ''), JSON.stringify(line ?? lines.slice(-2)).slice(0, 160));
  check('the game was still running for every attempt', !results.some(([, r]) => !r.ok && /not running/.test(r.message)), results.filter(([, r]) => !r.ok && /not running/.test(r.message)).map(([t]) => t).join(' '));
  check('no hostile answer showed Java text', results.every(([, r]) => r.ok || !LEAK.test(r.message)), results.filter(([, r]) => !r.ok && LEAK.test(r.message)).map(([t, r]) => `${t}: ${r.message}`).join(' | '));
  const alive = await victim.call('lobby', {});
  const stillThere = alive.tables.some((t) => t.id === tableId);
  check('the victim\'s table is still listed', stillThere);
  check('the victim\'s game was not ended', !victim.over && !victim.end, JSON.stringify(victim.end ?? '').slice(0, 100));
  // watching a game is allowed, but a watcher must not receive a hand
  await attacker.call('gameWatchStart', { gameId }).catch(() => {});
  await sleep(1500);
  letGo();
  victim.ws.close(); attacker.ws.close();
}

// ---- 1b. the replay of a game someone else played ----
{
  // the victim holds Ancestral Recall and never casts it (the bot only plays lands), then concedes at turn 3
  const victim = await client('replayv' + stamp);
  const attacker = await client('replaya' + stamp);
  victim.concedeWhen = () => (victim.state?.turn ?? 0) >= 3;
  const created = await victim.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '30 Ancestral Recall\n30 Mountain', vsAi: true, name: 'replay table' });
  await victim.call('startMatch', { tableId: created.table.id });
  for (let i = 0; i < 120 && !victim.end && !victim.over; i++) await sleep(250);
  const gameId = victim.gameId;
  const frames = [];
  const was = attacker.ws.onmessage;
  attacker.ws.onmessage = (e) => { frames.push(String(e.data)); was(e); };
  const init = await tryCall(attacker, 'replayInit', { gameId });
  await sleep(500);
  const start = await tryCall(attacker, 'replayStart', { gameId });
  for (let i = 0; i < 6; i++) { await tryCall(attacker, 'replaySkip', { gameId, moves: 50 }); await sleep(200); }
  await sleep(1500);
  const text = frames.join('\n');
  const types = [...new Set(frames.map((f) => JSON.parse(f).type))].join(',');
  const sawGame = /REPLAY_UPDATE/.test(types);
  check('someone who did not play a game cannot replay it, or sees no hand in it', !sawGame || !/Ancestral Recall/.test(text),
    `replayInit ${init.ok ? 'ok' : init.message}, replayStart ${start.ok ? 'ok' : start.message}, game frames ${sawGame} (${types}), hand cards named ${/Ancestral Recall/.test(text)}`);
  // the control: the player of that game does get the replay, so the check above can tell
  await sleep(3000);
  const own = [];
  const ownWas = victim.ws.onmessage;
  victim.ws.onmessage = (e) => { own.push(JSON.parse(e.data).type); ownWas(e); };
  await tryCall(victim, 'replayInit', { gameId });
  await tryCall(victim, 'replayStart', { gameId });
  await sleep(4000);
  // a replay needs the game's saved record, which a bot's default settings do not always keep: the lobby-social e2e spec
  // checks that a person can replay their own game, here it is only reported
  console.log(`INFO the player of the game got: ${[...new Set(own)].join(',')}`);
  // a game with no replay record: the engine used to throw on a server thread while the client was told it was sent
  const none = await tryCall(victim, 'replayInit', { gameId: crypto.randomUUID() });
  check('a replay of a game with no record answers a plain error', !none.ok && !LEAK.test(none.message), none.ok ? 'accepted' : none.message);
  // the other replay commands without an open replay: the engine threw a null pointer on its own thread for each
  const stray = await Promise.all(['replayStart', 'replayNext', 'replayPrevious', 'replaySkip', 'replayStop'].map((t) => tryCall(victim, t, { gameId: crypto.randomUUID() })));
  check('replay commands without an open replay answer a plain error', stray.every((r) => !r.ok && !LEAK.test(r.message)), stray.map((r) => (r.ok ? 'accepted' : r.message)).join(' | '));
  victim.ws.close(); attacker.ws.close();
}

// ---- 2. cheats do nothing without test mode ----
{
  // the engine answers a cheat with a menu of commands, but only in test mode. A bot that never answers keeps the
  // first question open, so the menu would arrive
  class Quiet extends Bot { async respond() {} }
  const bot = new Quiet('Human' + stamp.slice(-3), url);
  await bot.open();
  await bot.call('connect', { username: bot.name });
  const created = await bot.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '24 Plains\n36 Plains', vsAi: true, name: 'cheat table' });
  await bot.call('startMatch', { tableId: created.table.id });
  for (let i = 0; i < 60 && !bot.state; i++) await sleep(250);
  let menus = 0;
  const orig = bot.ws.onmessage;
  bot.ws.onmessage = (e) => { if (JSON.parse(e.data).type === 'GAME_CHOOSE_CHOICE') menus++; orig(e); };
  await tryCall(bot, 'cheat', { gameId: bot.gameId, playerId: bot.state?.myPlayerId });
  await tryCall(bot, 'playerBoolean', { gameId: bot.gameId, value: false });
  await sleep(3000);
  check('the cheat command opens no cheat menu on a normal server', menus === 0, `${menus} menus`);
  bot.ws.close();
}

// ---- 2b. names, passwords and recovery codes ----
{
  const name = 'Zed' + stamp;
  const web = new Bot('reg' + stamp, url);
  await web.open();
  const reg = await tryCall(web, 'register', { username: name, password: 'correct horse battery' });
  check('a name can be registered', reg.ok, reg.message);
  const code = reg.value?.recoveryCode;
  const again = await tryCall(web, 'register', { username: name, password: 'another password 1' });
  check('the same name cannot be registered twice', !again.ok, again.message);
  const lower = await tryCall(web, 'register', { username: name.toLowerCase(), password: 'another password 1' });
  check('a name that differs only in case cannot be registered', !lower.ok, lower.message);
  const guest = new Bot('g' + stamp, url);
  await guest.open();
  const asLower = await tryCall(guest, 'connect', { username: name.toLowerCase() });
  check('a guest cannot take a registered name in other letters', !asLower.ok || asLower.value.connected === false, JSON.stringify(asLower).slice(0, 120));
  const noPassword = await tryCall(guest, 'connect', { username: name });
  check('a registered name needs its password', !noPassword.ok || noPassword.value.connected === false, JSON.stringify(noPassword).slice(0, 120));
  for (const bad of ['\u0430dmin', 'Zed\u200b' + stamp, 'a'.repeat(15), 'x y', '../x', 'ab']) {
    const r = await tryCall(web, 'register', { username: bad, password: 'correct horse battery' });
    check(`the name ${JSON.stringify(bad)} cannot be registered`, !r.ok, r.message);
  }
  // five wrong passwords lock the name for a while, even for the right password
  for (let i = 0; i < 5; i++) await tryCall(guest, 'connect', { username: name, password: 'wrong' + i });
  const locked = await tryCall(guest, 'connect', { username: name, password: 'correct horse battery' });
  check('five wrong passwords lock the name', !locked.ok && /too many/i.test(locked.message), JSON.stringify(locked).slice(0, 120));
  // the same for recovery codes: five wrong ones, then even the right code is refused
  for (let i = 0; i < 5; i++) await tryCall(web, 'resetPassword', { username: name, code: 'WRONG-' + i, newPassword: 'brand new password' });
  const lockedCode = await tryCall(web, 'resetPassword', { username: name, code, newPassword: 'brand new password' });
  check('five wrong recovery codes lock the name', !lockedCode.ok && /too many/i.test(lockedCode.message), JSON.stringify(lockedCode).slice(0, 120));
  const probe = await tryCall(web, 'resetPassword', { username: 'NoSuchName' + stamp, code: 'x', newPassword: 'brand new password' });
  const known = await tryCall(web, 'resetPassword', { username: name, code: 'x', newPassword: 'brand new password' });
  check('a wrong code for a name that does not exist answers like one for a name that does', !probe.ok && /do not match|too many/i.test(probe.message), probe.message);
  web.ws.close(); guest.ws.close();
}

// ---- 3. the picture proxy ----
{
  const get = async (q) => { const r = await fetch(`${http}/img?u=${encodeURIComponent(q)}`, { redirect: 'manual' }).catch((e) => ({ status: 0, err: e })); return r.status; };
  for (const bad of ['http://cards.scryfall.io/x.jpg', 'https://example.com/x.jpg', 'https://user@cards.scryfall.io/x.jpg', 'https://cards.scryfall.io.evil.com/x.jpg',
    'https://evil.com/?https://cards.scryfall.io/x', 'file:///etc/passwd', 'https://cards.scryfall.io@evil.com/x', 'https://127.0.0.1/x', 'https://cards.scryfall.io:8443/../../x', '']) {
    const s = await get(bad);
    check(`the picture proxy refuses ${bad.slice(0, 60) || '(empty)'}`, s >= 400 && s < 500, s);
  }
  const noParam = (await fetch(`${http}/img`)).status;
  check('the picture proxy refuses a call without an address', noParam >= 400 && noParam < 500, noParam);
  const traversal = await get('https://cards.scryfall.io/../../../../etc/passwd');
  check('a path with .. cannot leave the cache', traversal !== 200, traversal);
}

// ---- 4. feedback limits (the stack must have no webhook) ----
{
  const bot = await client('feedback' + stamp);
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  const img = (b64, mime = 'image/png') => ({ name: 'a.png', type: mime, data: b64 });
  const send = (extra) => tryCall(bot, 'feedback', { type: 'Bug', title: 't' + Math.random(), message: 'm', contact: '', ...extra });
  const four = await send({ images: [img(png), img(png), img(png), img(png)] });
  check('four pictures are refused', !four.ok, four.message);
  const big = await send({ images: [img(Buffer.alloc(4 * 1024 * 1024, 1).toString('base64'))] });
  check('a picture over 3 MB is refused', !big.ok, big.message);
  const notImage = await send({ images: [img(Buffer.from('<script>alert(1)</script>').toString('base64'), 'text/html')] });
  check('bytes that are not a picture are refused', !notImage.ok, notImage.message);
  const longTitle = await send({ title: 'T'.repeat(5000) });
  check('a very long title is refused or clipped without Java text', longTitle.ok || !LEAK.test(longTitle.message), longTitle.message);
  let ok = 0, refused = 0;
  for (let i = 0; i < 100; i++) { const r = await send({}); r.ok ? ok++ : refused++; }
  check('100 feedback posts in a row are limited', refused > 0 && ok < 50, `${ok} accepted, ${refused} refused`);
  bot.ws.close();
}

{
  const chatter = await client('chatty' + stamp);
  const { chatId } = await chatter.call('chatFindByRoom', {});
  let refused = 0;
  for (let i = 0; i < 20; i++) {
    const r = await tryCall(chatter, 'chatSend', { chatId, message: 'flood ' + i });
    if (!r.ok) refused++;
  }
  check('20 chat lines in a row are limited', refused === 12, `${refused} refused`);
  const long = await tryCall(chatter, 'chatSend', { chatId, message: 'x'.repeat(501) });
  check('a chat line over 500 characters is refused', !long.ok && /500/.test(long.message), long.message);
  chatter.ws.close();
}

// ---- 5. flooding and thread starvation ----
{
  const probe = await client('probe' + stamp);
  const timePing = async () => { const t = Date.now(); await probe.call('ping', {}); return Date.now() - t; };
  const quiet = await timePing();
  const flooder = new WebSocket(url);
  await new Promise((r) => { flooder.onopen = r; });
  const t0 = Date.now();
  for (let i = 0; i < 20000; i++) flooder.send(JSON.stringify({ id: 'x' + i, type: 'ping', payload: {} }));
  const during = [];
  for (let i = 0; i < 5; i++) during.push(await timePing());
  check('one client sending 20,000 messages does not stall another', Math.max(...during) < 2000, `quiet ${quiet} ms, during ${during.join(', ')} ms, sent in ${Date.now() - t0} ms`);
  flooder.close();
  await sleep(1000);
  // a refused sign in holds a server thread for three seconds: many at once could use them all up
  const sockets = [];
  for (let i = 0; i < 300; i++) {
    const w = new WebSocket(url);
    sockets.push(w);
    w.onopen = () => w.send(JSON.stringify({ id: 'b', type: 'connect', payload: { username: '' } }));
  }
  await sleep(1500);
  const health = await Promise.race([fetch(http + '/healthz').then((r) => r.text()), sleep(8000).then(() => 'no answer')]);
  const stalled = await Promise.race([timePing(), sleep(8000).then(() => 99999)]);
  check('300 refused sign ins at once do not stall the server', health === 'ok' && stalled < 3000, `healthz ${health}, ping ${stalled} ms`);
  sockets.forEach((w) => w.close());
  probe.ws.close();
}

// ---- 6. uploaded token art ----
{
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
  const b64 = (b) => Buffer.from(b).toString('base64');
  const owner = await client('artowner' + stamp);
  const other = await client('artother' + stamp);
  const put = (bot, name, data) => tryCall(bot, 'tokenArtPut', { name, data });
  const refused = async (label, name, data, expect) => {
    const r = await put(owner, name, data);
    check(label, !r.ok && !LEAK.test(r.message) && (!expect || expect.test(r.message)), r.ok ? 'accepted' : r.message);
  };
  await refused('token art: text named as a picture is refused', 'Goblin', b64('hello, not a picture'), /Only PNG/);
  await refused('token art: SVG is refused', 'Goblin', b64('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'), /Only PNG/);
  await refused('token art: empty data is refused', 'Goblin', '', /Only PNG|could not be read/);
  await refused('token art: broken base64 is refused', 'Goblin', '%%%not base64%%%', /could not be read/);
  await refused('token art: a picture over 2 MB is refused', 'Goblin', Buffer.concat([png, Buffer.alloc(2_200_000)]).toString('base64'), /larger than/);
  await refused('token art: a name over 60 characters is refused', 'G'.repeat(61), png.toString('base64'), /token name/);
  await refused('token art: an empty name is refused', '   ', png.toString('base64'), /token name/);
  const none = await tryCall(owner, 'tokenArtPut', {});
  check('token art: a put without fields is refused without Java text', !none.ok && !LEAK.test(none.message), none.message);

  // HTML behind a PNG signature passes the check by design, so it must be served as a picture that never runs
  const poly = Buffer.concat([png.subarray(0, 8), Buffer.from('<html><script>alert(document.cookie)</script></html>')]);
  const polyPut = await put(owner, '<b>Goblin</b>', poly.toString('base64'));
  check('token art: markup in the name is kept as text', polyPut.ok && polyPut.value.arts.some((a) => a.name === '<b>Goblin</b>'), polyPut.message);
  const polyId = polyPut.ok ? polyPut.value.arts.at(-1).id : 0;
  const served = await fetch(`${http}/token-art/${polyId}`);
  check('token art: a polyglot is served as image/png with nosniff',
    served.status === 200 && served.headers.get('content-type') === 'image/png' && served.headers.get('x-content-type-options') === 'nosniff',
    `${served.status} ${served.headers.get('content-type')} ${served.headers.get('x-content-type-options')}`);

  for (const path of ['-1', '0', 'abc', '..%2Findex.json', '../index.json', '%2e%2e%2findex.json', '99999999999999999999', '1.png', `${polyId}/x`, `${polyId}.json`]) {
    const r = await fetch(`${http}/token-art/${path}`, { redirect: 'manual' });
    const body = await r.text();
    check(`token art: /token-art/${path} reads nothing outside`, r.status !== 200 || r.headers.get('content-type')?.startsWith('text/html') && !body.includes('"owner"'), `${r.status} ${body.slice(0, 60)}`);
  }

  // someone else's picture: listed only for its owner, not deletable by another name
  const theirs = await tryCall(other, 'tokenArts', {});
  check('token art: another name does not see the pictures', theirs.ok && theirs.value.arts.length === 0, JSON.stringify(theirs.value ?? theirs.message));
  await tryCall(other, 'tokenArtDelete', { id: polyId });
  check('token art: another name cannot delete a picture', (await fetch(`${http}/token-art/${polyId}`)).status === 200);

  // twenty at once from one name never pass the cap or break the index
  const burst = await Promise.all(Array.from({ length: 30 }, () => put(owner, 'Goblin', png.toString('base64'))));
  const list = await tryCall(owner, 'tokenArts', {});
  check('token art: 30 uploads at once stop at 20', list.ok && list.value.arts.length === 20 && burst.filter((r) => !r.ok).length === 11,
    `${list.value?.arts.length} kept, ${burst.filter((r) => !r.ok).length} refused`);
  const ids = list.value.arts.map((a) => a.id);
  check('token art: ids are unique', new Set(ids).size === ids.length);
  await tryCall(owner, 'tokenArtDelete', { id: polyId });
  check('token art: the owner deletes, the address answers 404', (await fetch(`${http}/token-art/${polyId}`)).status === 404);
  const again = await put(owner, 'Goblin', png.toString('base64'));
  check('token art: a new upload never reuses an id', again.ok && !ids.includes(again.value.arts.at(-1).id) && again.value.arts.at(-1).id > Math.max(...ids));
  for (const a of again.value?.arts ?? []) await tryCall(owner, 'tokenArtDelete', { id: a.id });
  check('token art: deleting all leaves an empty list', (await tryCall(owner, 'tokenArts', {})).value?.arts.length === 0);
  const anon = new Bot('anon' + stamp, url);
  await anon.open();
  const before = await tryCall(anon, 'tokenArtPut', { name: 'Goblin', data: png.toString('base64') });
  check('token art: refused before signing in', !before.ok && !LEAK.test(before.message), before.message);
  anon.ws.close();
  owner.ws.close();
  other.ws.close();
}

// ---- 7. other XMage servers and presets ----
{
  // only the listed servers can be reached through this one, whatever the page sends
  for (const [host, port] of [['evil.example.com', 17171], ['127.0.0.1', 17171], ['localhost', 22], ['localhost', 17172], ['169.254.169.254', 80],
    ['10.0.0.1', 17171], ['beta.xmage.today.evil.example', 17171], ['', 17171], ['localhost/../x', 17171], ['0', 0]]) {
    const b = new Bot('rem' + stamp.slice(-4) + String(port).slice(-2), url);
    await b.open();
    const r = await tryCall(b, 'connect', { username: 'rem' + stamp.slice(-5), remote: { host, port } });
    const listed = (process.env.REMOTE_SERVERS ?? '').split(',').some((e) => e.split('=').pop() === `${host}:${port}`)
    check(`remote: ${host}:${port} ${listed ? 'is listed' : 'is refused'}`, listed || (!r.ok && !LEAK.test(r.message)), r.message ?? JSON.stringify(r.value))
    b.ws.close();
  }
  const guest = await client('pre' + stamp);
  const p = await tryCall(guest, 'presetPut', { name: '<img src=x onerror=alert(1)>', data: '{}' });
  check('presets: a guest cannot save one on the server', !p.ok && !LEAK.test(p.message), p.message);
  const d = await tryCall(guest, 'presetDelete', { name: '../../index' });
  check('presets: a guest cannot delete one', !d.ok && !LEAK.test(d.message), d.message);
  const bd = await tryCall(guest, 'botDeck', { bracket: 99, colors: '<b>', kind: 'nope' });
  check('computer decks: nonsense settings answer plainly', !LEAK.test(bd.message ?? ''), bd.message ?? 'ok');
  const br = await tryCall(guest, 'deckBracket', { text: 'A'.repeat(300_000) });
  check('brackets: a huge decklist is refused plainly', !LEAK.test(br.message ?? ''), br.message ?? 'ok');
  guest.ws.close();
}

console.log(failed ? `\n${failed} checks failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
