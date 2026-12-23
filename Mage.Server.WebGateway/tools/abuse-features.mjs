// The hostile side of what players share: friends, records, replays, pointing, reactions, rematches, sealed, deck links,
// invite pages, error reports and private tables: node abuse-features.mjs [ws://localhost:8080/ws]
// Run it against a throw-away stack. Each check prints PASS or FAIL. The script exits 1 when any check failed.
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const http = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LEAK = /\b(java|javax|org|mage|com)\.[a-z]+[.\w]*|Exception|\bat [\w.$]+\(|No enum constant|\.java:\d+/;
let failed = 0, n = 0;
const said = [];
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === '' ? '' : ' - ' + String(detail).slice(0, 220)}`); };
const stamp = String(Date.now() % 1e6);
const uuid = () => crypto.randomUUID();
const PASSWORD = 'correct horse battery';

/** A connection from an address of its own (the test server trusts a local proxy's header). */
async function open(address = `198.51.100.${1 + (n % 250)}`) {
  const ws = new WebSocket(url, { headers: { 'X-Forwarded-For': address } });
  const waiting = new Map();
  const c = { ws, events: [], of: (type) => c.events.filter((e) => e.type === type) };
  c.call = (type, payload = {}) => new Promise((done) => {
    const id = 'c' + ++n;
    const timer = setTimeout(() => done({ ok: false, message: 'TIMEOUT', ms: 25000 }), 25000), t0 = Date.now();
    waiting.set(id, (m) => { clearTimeout(timer); if (m.type === 'error') said.push(`${type}: ${m.payload.message}`); done({ ok: m.type === 'reply', message: m.payload?.message ?? '', value: m.payload, ms: Date.now() - t0 }); });
    ws.send(JSON.stringify({ id, type, payload }));
  });
  await new Promise((ready, no) => {
    ws.onerror = () => no(new Error('no connection'));
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === 'hello') { c.session = m.payload.sessionId; ready(); } if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else c.events.push(m); };
  });
  ws.onclose = () => { c.closed = true; };
  return c;
}
async function guest(name) { const c = await open(); const r = await c.call('connect', { username: name }); if (!r.value?.connected) throw new Error(name + ': ' + r.message); c.name = name; return c; }
async function member(name) {
  const c = await open(); const reg = await c.call('register', { username: name, password: PASSWORD });
  const r = await c.call('connect', { username: name, password: PASSWORD });
  if (!r.value?.connected) throw new Error(name + ': ' + reg.message + r.message);
  c.name = name; c.code = reg.value.recoveryCode; c.restoreId = r.value.restoreId; return c;
}
const until = async (test, ms = 20000) => { for (let i = 0; i < ms / 200; i++) { const v = test(); if (v) return v; await sleep(200); } return null; };
async function start(owner, options = {}) {
  const made = await owner.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '60 Mountain', vsAi: true, name: 'abuse ' + stamp, ...options });
  if (!made.ok) throw new Error('no table: ' + made.message);
  return made.value.table.id;
}
const joinGame = async (p, count = 1) => { const e = await until(() => p.of('START_GAME').length >= count && p.of('START_GAME').at(-1)); await p.call('gameJoin', { gameId: e.payload.gameId }); return e.payload.gameId; };

const [ann, bob, cat, gus] = await Promise.all([member('Ann' + stamp), member('Bob' + stamp), member('Cat' + stamp), guest('gus' + stamp)]);

// ---- 1. before signing in ----
{
  const out = await open();
  const room = (await ann.call('chatFindByRoom')).value.chatId;
  await ann.call('chatJoin', { chatId: room });
  const tries = await Promise.all([out.call('chatSend', { chatId: room, message: 'unsigned ' + stamp }), out.call('chatJoin', { chatId: room }), out.call('lobby'), out.call('roomUsers'), out.call('finishedMatches'),
    out.call('botDeck', { deckType: 'Variant Magic - Commander' }), out.call('deckPreview', { text: '60 Mountain' }), out.call('deckFromLink', { url: 'https://moxfield.com/decks/x' }), out.call('serverState')]);
  await sleep(500);
  check('a visitor who did not sign in gets nothing but the sign-in', tries.every((r) => !r.ok), tries.filter((r) => r.ok).length);
  check('and posts nothing in the chat', !ann.of('CHATMESSAGE').some((m) => /unsigned/.test(m.payload.message)));
  const second = await gus.call('connect', { username: 'other' + stamp });
  check('one connection keeps one name', !second.ok, second.message);
  out.ws.close();
}

// ---- 2. friends ----
{
  check('a guest has no friends list', !(await gus.call('friends')).ok && !(await gus.call('friendAsk', { name: ann.name })).ok);
  check('nobody befriends themselves', !(await ann.call('friendAsk', { name: ann.name })).ok);
  check('only registered names can be asked', !(await ann.call('friendAsk', { name: gus.name })).ok);
  await ann.call('friendAsk', { name: bob.name });
  const forged = await cat.call('friendAnswer', { name: ann.name, yes: true });
  check('a stranger cannot answer a request made to someone else', !forged.ok, forged.message);
  const self = await ann.call('friendAnswer', { name: bob.name, yes: true });
  check('the asker cannot answer their own request', !self.ok, self.message);
  const table = await start(ann, { vsAi: false, password: 'pw' });
  const early = await ann.call('friendInvite', { name: bob.name, tableId: table });
  check('no invitation before the other said yes', !early.ok, early.message);
  await bob.call('friendAnswer', { name: ann.name, yes: true });
  check('a yes makes both friends', (await ann.call('friends')).value.friends.friends.includes(bob.name));
  const away = await bob.call('friendInvite', { name: ann.name, tableId: table });
  check('an invitation needs a seat at that table', !away.ok, away.message);
  check('a friend can be invited', (await ann.call('friendInvite', { name: bob.name, tableId: table })).ok);
  const flood = await Promise.all(Array.from({ length: 20 }, () => ann.call('friendInvite', { name: bob.name, tableId: table })));
  check('invitations cannot be repeated at once', flood.every((r) => !r.ok) && bob.of('friendInvite').length === 1, bob.of('friendInvite').length);
  const before = bob.of('friends').length;
  await Promise.all(Array.from({ length: 30 }, () => cat.call('friendEnd', { name: bob.name })));
  await sleep(300);
  check('someone who is no friend cannot stir another player\'s page', bob.of('friends').length === before, bob.of('friends').length - before);
  const asks = await Promise.all(Array.from({ length: 320 }, (_, i) => cat.call('friendAsk', { name: 'Nobody' + i })));
  check('friend requests are limited per address', asks.some((r) => /Too many|Wait/i.test(r.message)));

  // ---- the invite page of that table ----
  const page = await fetch(`${http}/join/${table}`).then((r) => r.text());
  check('the invite page names the table', /invites you/.test(page));
  const evil = await start(cat, { vsAi: false, name: '"><script>alert(1)</script>' });
  const shown = await fetch(`${http}/join/${evil}`, { headers: { Host: 'evil.test"><script>' } }).then((r) => r.text()).catch(() => '');
  check('markup in a table name stays text on the invite page', !/<script/i.test(shown));
  for (const id of ['x', '..%2f..%2fetc', '%22%3E%3Cscript%3E', uuid()]) {
    const r = await fetch(`${http}/join/${id}`); const t = await r.text();
    check(`the invite page for ${id.slice(0, 20)} is plain`, r.status < 500 && !/<script/i.test(t) && !LEAK.test(t), r.status);
  }
  await ann.call('leaveTable', { tableId: table }); await ann.call('removeTable', { tableId: table }); await cat.call('removeTable', { tableId: evil });
}

// ---- 3. records ----
{
  check('a guest has no record', !(await gus.call('record')).ok && !(await gus.call('recordAdd', { game: { gameId: uuid(), result: 'won', opponents: [] } })).ok);
  const bad = [null, 'x', {}, { gameId: uuid() }, { gameId: uuid(), result: 'champion', opponents: [] }, { gameId: 'x'.repeat(50), result: 'won', opponents: [] },
    { gameId: uuid(), result: 'won', opponents: Array(11).fill({ name: 'a', human: true }) }, { gameId: uuid(), result: 'won', opponents: [null] }];
  const r = await Promise.all(bad.map((game) => ann.call('recordAdd', { game })));
  check('things that are no finished game are refused', r.every((x) => !x.ok), r.map((x, i) => (x.ok ? i : '')).join(''));
  const id = uuid();
  const twice = await Promise.all([1, 2, 3].map(() => ann.call('recordAdd', { game: { gameId: id, result: 'won', deck: 'd'.repeat(5000), turns: 1e9, hit: -5, opponents: [{ name: 'x', human: true }] } })));
  const games = (await ann.call('record')).value.games;
  check('one game counts once, clipped', games.filter((g) => g.gameId === id).length === 1 && games[0].deck.length <= 80 && games[0].hit === 0, twice.map((x) => x.ok));
  check('nobody else sees it', (await bob.call('record')).value.games.length === 0);
}

// ---- 4. a private game: watching, its chat, pointing, reactions, reasons, looks ----
let finished;
{
  const table = await start(ann, { spectators: false, password: 'pw' });
  const game = await joinGame(ann);
  const at = await ann.call('chatFindByGame', { gameId: game });
  check('a player finds the chat of their game', at.ok && !!at.value.chatId, at.message);
  const tries = await Promise.all([cat.call('watchTable', { tableId: table }), cat.call('watchTable', { tableId: table, password: 'pw' }), cat.call('gameWatchStart', { gameId: game }),
    cat.call('chatFindByGame', { gameId: game }), cat.call('chatFindByTable', { tableId: table })]);
  check('a table without watchers keeps its game and its chats to itself', tries.every((r) => !r.ok), tries.map((r) => r.ok));
  await cat.call('gameJoin', { gameId: game });
  for (const [type, extra] of [['point', { id: uuid() }], ['react', { code: 1 }], ['whyNot', { cardId: uuid() }], ['toyAdd', { kind: 'note', text: 'x' }], ['myDeck', {}], ['boardSnapshots', {}], ['boardRestore', { fromGameId: game, turn: 1 }]]) {
    const r = await cat.call(type, { gameId: game, ...extra });
    check(`a stranger's ${type} is refused`, !r.ok, r.message);
  }
  await sleep(800);
  check('joining a game by its id shows a stranger nothing', !cat.events.some((e) => /^GAME_/.test(e.type) && e.objectId === game));
  for (const v of ['../x', '<b>', 'a'.repeat(30), 'UPPER']) check(`the look ${v.slice(0, 8)} is refused`, !(await ann.call('look', { sleeve: v })).ok);
  check('unknown reactions are refused', !(await ann.call('react', { gameId: game, code: 99 })).ok && !(await ann.call('react', { gameId: game, code: -1 })).ok);
  await sleep(1600);
  const r = await Promise.all(Array.from({ length: 10 }, () => ann.call('react', { gameId: game, code: 1 })));
  check('reactions are spaced out', r.filter((x) => x.ok).length === 1, r.filter((x) => x.ok).length);
  const p = await Promise.all(Array.from({ length: 10 }, () => ann.call('point', { gameId: game, id: uuid() })));
  check('pointing is spaced out', p.filter((x) => x.ok).length === 1, p.filter((x) => x.ok).length);
  const why = await ann.call('whyNot', { gameId: game, cardId: uuid() });
  check('no reason is given for a card that is not in the hand', !why.value?.reason, JSON.stringify(why.value));
  await ann.call('playerAction', { gameId: game, action: 'CONCEDE' });
  await until(() => ann.events.some((e) => /GAME_OVER|END_GAME/.test(e.type)));
  finished = { game, table };
}

// ---- 5. replays ----
{
  let match = null;
  for (let i = 0; i < 20 && !match; i++) { match = (await ann.call('finishedMatches')).value.matches.find((m) => m.tableId === finished.table); if (!match) await sleep(1000); }
  check('the finished game is listed', !!match);
  if (match) {
    const own = await ann.call('replayInit', { gameId: finished.game });
    const other = await cat.call('replayInit', { gameId: finished.game });
    await sleep(1500);
    console.log(`INFO replay: its player ${own.ok ? 'asked' : own.message}, got ${[...new Set(ann.events.map((e) => e.type).filter((t) => /REPLAY/.test(t)))]}; a stranger got ${[...new Set(cat.events.map((e) => e.type).filter((t) => /REPLAY/.test(t)))] || 'nothing'}`);
    // anyone with the link may replay a game, as the page's Link button offers, but no replay shows a stranger a hand
    await cat.call('replayStart', { gameId: finished.game });
    await sleep(1000);
    check('a stranger\'s replay shows no hand', cat.events.filter((e) => /REPLAY_/.test(e.type)).every((e) => !(e.payload?.game?.hand?.length || e.payload?.hand?.length)), other.message);
    check('a guest keeps no replay', !(await gus.call('replayKeep', { matchId: match.id })).ok);
    await ann.call('replayKeep', { matchId: match.id, keep: true });
    const again = await ann.call('replayKeep', { matchId: match.id, keep: true });
    check('keeping twice counts once', again.ok && again.value.kept.filter((k) => k === match.id).length === 1, again.message);
    await cat.call('replayKeep', { matchId: match.id, keep: false });
    check('a stranger cannot take the star off', (await ann.call('finishedMatches')).value.kept.includes(match.id));
    await ann.call('replayKeep', { matchId: match.id, keep: false });
  }
  check('a match that is not listed cannot be kept', !(await ann.call('replayKeep', { matchId: '../../x' })).ok);
}

// ---- 6. rematch ----
{
  const stranger = await cat.call('rematch', { tableId: finished.table, deckText: '60 Mountain' });
  check('a stranger cannot ask for the rematch of a table', !stranger.ok, stranger.message);
  const table = await start(ann, { vsAi: false, password: 'pw' });
  await cat.call('joinTable', { tableId: table, deckText: '60 Mountain', password: 'pw' });
  await cat.call('leaveTable', { tableId: table });
  await bob.call('joinTable', { tableId: table, deckText: '60 Mountain', password: 'pw' });
  await ann.call('startMatch', { tableId: table });
  const game = await joinGame(bob);
  const left = await cat.call('rematch', { tableId: table, deckText: '60 Mountain' });
  check('someone who left before the game is not asked back in', !left.ok, left.message);
  await bob.call('playerAction', { gameId: game, action: 'CONCEDE' });
  await sleep(1500);
  const both = await Promise.all([ann.call('rematch', { tableId: table, deckText: '60 Mountain' }), bob.call('rematch', { tableId: table, deckText: '60 Mountain' })]);
  check('both asking at once meet at one table', both.every((r) => r.ok), both.map((r) => r.message));
  const second = await until(() => ann.of('START_GAME').length >= 2 && ann.of('START_GAME').at(-1));
  check('and the rematch starts', !!second);
  if (second) { await ann.call('gameJoin', { gameId: second.payload.gameId }); await ann.call('playerAction', { gameId: second.payload.gameId, action: 'CONCEDE' }); }
}

// ---- 7. sealed, precons, deck links ----
{
  for (const set of ['', 'NOPE', '../x', null, 5]) check(`sealed of ${JSON.stringify(set)} is refused`, !(await ann.call('sealedOpen', { set })).ok);
  for (const name of ['../../etc/passwd', '', null]) check(`the ready-made deck ${JSON.stringify(name)} is refused`, !(await ann.call('preconDeck', { name })).ok);
  const links = ['http://127.0.0.1:8080/healthz', 'http://169.254.169.254/latest/meta-data', 'file:///etc/passwd', 'https://moxfield.com.evil.test/decks/abc', 'https://evil.test/?https://moxfield.com/decks/abc',
    'https://moxfield.com@evil.test/decks/abc', 'https://www.moxfield.com/decks/../../x', 'https://archidekt.com/decks/1%2f..%2fx', 'https://moxfield.com/decks/' + 'a'.repeat(300), 'http://[::1]/decks/1', 'nonsense'];
  for (const link of links) { const r = await bob.call('deckFromLink', { url: link }); check(`the deck link ${link.slice(0, 50)} is refused`, !r.ok && r.ms < 3000, `${r.ms} ms ${r.message}`); }
}

// ---- 8. long decklists: the card database answers one question at a time ----
{
  const list = (n) => Array.from({ length: n }, (_, i) => `1 Nocard ${i}`).join('\n');
  const over = await cat.call('deckPreview', { text: list(5000) });
  check('a list of 5000 lines is refused at once', !over.ok && over.ms < 1000, `${over.ms} ms ${over.message}`);
  const unknown = await cat.call('deckPreview', { text: list(200) });
  check('200 unknown names are read in a second', unknown.ok && unknown.ms < 1000, `${unknown.ms} ms`);
  const crowd = await Promise.all(Array.from({ length: 6 }, (_, i) => guest('crowd' + i + stamp)));
  const slow = crowd.map((c) => c.call('deckPreview', { text: '1 Mountain\n'.repeat(900) }));
  await sleep(200);
  const quick = await bob.call('deckPreview', { text: '56 Mountain\n4 Shock' });
  check('a normal deck is read while others send long ones', quick.ok && quick.ms < 2000, `${quick.ms} ms`);
  const read = (await Promise.all(slow)).filter((r) => r.ok).length;
  check('only two long lists are read at once', read <= 2, read);
}

// ---- 9. error reports ----
{
  const post = (body, address = '203.0.113.7') => fetch(http + '/client-error', { method: 'POST', body, headers: { 'X-Forwarded-For': address } }).then((r) => r.status);
  check('a report of 8 KB is taken, a larger one is not', await post(JSON.stringify({ message: 'a\nb', stack: 'x'.repeat(7000) })) === 204 && await post(JSON.stringify({ message: 'x'.repeat(9000) })) === 400);
  check('a report that is not JSON is refused', await post('{') === 400 && await post('') === 400);
  const codes = await Promise.all(Array.from({ length: 30 }, () => post('{"message":"flood"}', '203.0.113.8')));
  check('reports are limited per address', codes.filter((c) => c === 204).length === 10, codes.filter((c) => c === 204).length);
  const v6 = await Promise.all(Array.from({ length: 30 }, (_, i) => post('{"message":"flood"}', `2001:db8:5:${parseInt(stamp, 10) % 9000}::${i + 1}`)));
  check('one IPv6 network counts as one address', v6.filter((c) => c === 204).length === 10, v6.filter((c) => c === 204).length);
}

// ---- 10. taking over a session ----
{
  const thief = await open();
  const r = await thief.call('connect', { username: ann.name, restoreSessionId: ann.restoreId });
  check('a session id does not replace the password of a registered name', !r.value?.connected, r.message);
  const other = await open(); const g = await other.call('connect', { username: 'gus' + stamp, restoreSessionId: uuid() });
  check('a made-up session id does not take a guest\'s name from another address', !g.value?.connected, g.message || JSON.stringify(g.value));
  const twin = await open(); await twin.call('connect', { username: cat.name, password: PASSWORD });
  await sleep(300);
  const changed = await twin.call('changePassword', { password: PASSWORD, newPassword: 'another good password' });
  await sleep(1000);
  check('a new password ends the name\'s other connections', changed.ok && cat.closed === true, changed.message);
  const stale = await open(); const s = await stale.call('connect', { username: cat.name, password: PASSWORD });
  check('the old password is dead', !s.value?.connected, s.message);
}

// ---- 11. a computer for a seat that was opened for a person ----
{
  const host = await guest('host' + stamp), stranger = await guest('strn' + stamp), deckText = '60 Mountain';
  const made = await host.call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, seats: ['HUMAN'], vsAi: false });
  const tableId = made.value.table.id;
  check('a stranger cannot seat a computer at a table', !(await stranger.call('addAi', { tableId, deckText })).ok);
  const bad = await host.call('addAi', { tableId, deckText: '1 Mountain' });
  const filled = await host.call('addAi', { tableId, deckText });
  check('an illegal computer deck is refused and the table stays', !bad.ok && filled.value?.joined === true, bad.message);
  const pushed = await stranger.call('startMatch', { tableId });
  const started = await host.call('startMatch', { tableId });
  check('a stranger cannot start a full table, its owner still can', !pushed.ok && started.value?.started === true && await until(() => host.of('START_GAME').length), pushed.message);
}

// ---- 12. card searches ----
{
  const query = { text: 'phyrexian', inTypes: true, inNames: false, inRules: false, unique: true, limit: 60 };
  const one = await bob.call('cardSearch', { query });
  check('a type search reads every card, not the first few thousand', one.value?.result?.more === true, one.message);
  const people = await Promise.all(Array.from({ length: 20 }, (_, i) => guest('srch' + i + stamp)));
  const all = await Promise.all(people.map((p) => p.call('cardSearch', { query: { text: 'goblin' } })));
  check('twenty people search at once', all.every((r) => r.ok && r.ms < 10000), Math.max(...all.map((r) => r.ms)) + ' ms');
}

// ---- 13. conceding while the other player is being asked ----
{
  const pair = [await guest('cona' + stamp), await guest('conb' + stamp)], deckText = '60 Mountain';
  const made = await pair[0].call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, seats: ['HUMAN'], vsAi: false, timeLimit: 'MIN___5' });
  await pair[1].call('joinTable', { tableId: made.value.table.id, deckText });
  await pair[0].call('startMatch', { tableId: made.value.table.id });
  const gameId = (await until(() => pair[0].of('START_GAME')[0])).payload.gameId;
  for (const p of pair) await p.call('gameJoin', { gameId });
  // whoever is asked for the starting player holds the game up; the other one gives in
  const asked = await until(() => pair.find((p) => p.events.some((e) => /^GAME_(ASK|TARGET|SELECT)$/.test(e.type))));
  const quitter = pair.find((p) => p !== asked);
  await sleep(3000);
  const late = await guest('late' + stamp);
  await late.call('gameWatchStart', { gameId });
  const view = await until(() => late.events.filter((e) => e.payload?.game?.players).at(-1), 5000);
  check('a late watcher sees the clocks as they are', view?.payload.game.players.some((p) => p.timeLeftSeconds < 300), JSON.stringify(view?.payload.game.players.map((p) => p.timeLeftSeconds)));
  await quitter.call('playerAction', { gameId, action: 'CONCEDE' });
  const over = await until(() => asked.of('GAME_OVER')[0] && quitter.of('GAME_OVER')[0], 5000);
  check('a concession ends the game at once, whoever is being asked', over?.payload.message.includes(asked.name), over?.payload.message ?? 'nobody was told');
}

// ---- 14. one name, several spellings ----
{
  const mixed = await member('MiXed' + stamp);
  await mixed.call('savedDeckPut', { name: 'mine', text: '60 Mountain', cards: 60 });
  const lower = await open(); const r = await lower.call('connect', { username: mixed.name.toLowerCase(), password: PASSWORD });
  check('another spelling signs in as the registered name, with its decks', r.value?.userName === mixed.name && (await lower.call('savedDecks')).value?.decks.length === 1, r.message || JSON.stringify(r.value));
  const spellings = [mixed.name, mixed.name.toLowerCase(), mixed.name.toUpperCase()], guesses = [];
  for (let i = 0; i < 12; i++) { const c = await open('203.0.113.99'); guesses.push(await c.call('connect', { username: spellings[i % 3], password: 'wrong password ' + i })); c.ws.close(); }
  check('wrong passwords count for the name, not for each spelling', guesses.some((g) => /Too many|minutes|Wait/i.test(g.message)), guesses.at(-1).message);
}

// ---- 15. files that do not exist ----
{
  const web = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
  const gone = await fetch(web + '/assets/gone-abc.js');
  check('a script that does not exist is a 404 that nobody keeps', gone.status === 404 && gone.headers.get('cache-control') === 'no-store');
  const page = await (await fetch(web + '/')).text(), script = page.match(/\/assets\/[\w.-]+\.js/)?.[0];
  check('the page and its script are still served', !!script && (await fetch(web + script)).headers.get('content-type')?.includes('javascript'), script);
}

// ---- 16. the life a gauntlet game starts with stays out of games against people ----
{
  const [one, two] = [await member('Lone' + stamp), await member('Ltwo' + stamp)];
  const table = { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '60 Mountain' };
  await one.call('createTable', { ...table, vsAi: true, life: 200 });
  const made = await one.call('createTable', table);
  let joined; for (let i = 0; i < 12 && !joined?.value?.joined; i++) { joined = await two.call('joinTable', { tableId: made.value?.table.id, deckText: '60 Mountain' }); if (!joined.value?.joined) await sleep(500); }
  await one.call('startMatch', { tableId: made.value?.table.id });
  let g; for (let i = 0; i < 40 && !g; i++) { await sleep(250); g = two.events.find((e) => e.type === 'START_GAME')?.payload.gameId; }
  for (const c of [one, two]) await c.call('gameJoin', { gameId: g });
  for (let i = 0; i < 16; i++) { await sleep(250); for (const c of [one, two]) { const q = c.events.filter((e) => e.type === 'GAME_TARGET' && !e.done).at(-1); if (q) { q.done = true; await c.call('playerUUID', { gameId: g, value: q.payload.targets?.[0] }); } } }
  const lives = two.events.filter((e) => e.payload?.game?.players).at(-1)?.payload.game.players.map((p) => p.life);
  check('gauntlet life is not brought into a game against a person', lives?.length === 2 && lives.every((l) => l === 20), JSON.stringify(lives));
  await one.call('playerAction', { gameId: g, action: 'CONCEDE' });
}

// ---- 17. saved sign-ins ----
{
  const m = await member('Stay' + stamp), other = await member('Sother' + stamp);
  const signIn = async (payload) => { const c = await open(); const r = await c.call('connect', payload); return { c, r, token: r.value?.signInToken }; };
  const by = (username, signInToken, more = {}) => signIn({ username, signInToken, ...more });
  check('no token without asking for one', (await signIn({ username: m.name, password: PASSWORD })).token == null);
  check('a wrong password brings no token', (await signIn({ username: m.name, password: 'wrong password', stay: true })).token == null);
  check('a guest gets no token', (await signIn({ username: 'sguest' + stamp, stay: true })).token == null);
  const first = await signIn({ username: m.name, password: PASSWORD, stay: true });
  const second = await by(m.name.toLowerCase(), first.token);
  check('a token signs in, in any spelling, as the registered player', second.r.value?.registered && second.r.value.userName === m.name, second.r.message);
  check('each use brings a new token', second.token?.length >= 43 && second.token !== first.token);
  const wrong = [by(other.name, second.token), by(m.name, 'A'.repeat(43)), by(m.name, second.token + 'x'), by('nobody' + stamp, second.token), by('../../x', second.token)];
  const refused = await Promise.all(wrong);
  check('no other name, guess or path gets in with a token', refused.every((x) => !x.r.ok), refused.map((x) => x.r.message).join(' | '));
  check('and every refusal reads the same, so names cannot be probed', new Set(refused.map((x) => x.r.message)).size === 1, refused.map((x) => x.r.message).join(' | '));
  for (const odd of [{}, [], 5, true, null]) check('a token that is no text gets nobody in: ' + JSON.stringify(odd), !(await by(m.name, odd)).r.value?.connected);
  // a thief with a token cannot take the account over
  const thief = await by(m.name, second.token);
  check('a token does not change the password', !(await thief.c.call('changePassword', { password: '', newPassword: 'thief password' })).ok && !(await thief.c.call('changePassword', { password: thief.token, newPassword: 'thief password' })).ok);
  check('nor bring a new recovery code', !(await thief.c.call('newRecoveryCode', { password: thief.token })).ok);
  const owner = await signIn({ username: m.name, password: PASSWORD, stay: true });
  const changed = await owner.c.call('changePassword', { password: PASSWORD, newPassword: 'brand new password', stay: true });
  check('a new password ends every token but the new one', changed.ok && !(await by(m.name, thief.token)).r.ok && !(await by(m.name, owner.token)).r.ok && !(await by(m.name, second.token)).r.ok);
  const kept = await by(m.name, changed.value.signInToken);
  check('the browser that changed it stays signed in', kept.r.value?.connected, kept.r.message);
  await kept.c.call('signOut', { signInToken: kept.token });
  check('signing out ends the token', !(await by(m.name, kept.token)).r.ok);
  const desk = await signIn({ username: m.name, password: 'brand new password', stay: true });
  const else1 = await signIn({ username: m.name, password: 'brand new password', stay: true });
  const out = await else1.c.call('signOutElsewhere', { stay: false });
  check('signing out everywhere else ends the others', out.ok && out.value.signInToken == null && !(await by(m.name, desk.token)).r.ok);
  const before = await signIn({ username: m.name, password: 'brand new password', stay: true });
  const outsider = await open(); const reset = await outsider.call('resetPassword', { username: m.name, code: changed.value.recoveryCode, newPassword: 'after the reset 1' });
  await sleep(300);
  check('a recovery code ends the tokens and the connection', reset.ok && before.c.closed && !(await by(m.name, before.token)).r.ok, reset.message);
  check('a visitor or a guest cannot sign others out', !(await outsider.call('signOutElsewhere')).ok && !(await gus.call('signOutElsewhere')).ok);
  // an account made in the lobby
  const g = await guest('Lobby' + stamp), g2 = await guest('Lobbz' + stamp);
  check('a guest cannot register the name of another guest who is here', !(await g2.call('register', { username: g.name, password: PASSWORD })).ok);
  const own = await g.call('register', { username: g.name, password: PASSWORD, stay: true });
  check('a guest registers their own name and is in the account at once', own.ok && !!own.value.signInToken && (await g.call('savedDeckPut', { name: 'x', text: '60 Mountain', cards: 60 })).ok, own.message);
  check('from then on it needs the password', !(await signIn({ username: g.name })).r.value?.connected);
  check('and cannot be registered again', !(await g.call('register', { username: g.name, password: 'another password' })).ok);
  // many browsers: the list stays short
  let last; for (let i = 0; i < 14; i++) { last = await signIn({ username: other.name, password: PASSWORD, stay: true }); last.c.ws.close(); }
  check('the newest of many sign-ins works', (await by(other.name, last.token)).r.value?.connected);
}

// 18. the player list says how long somebody did nothing (the check before an update reads it): an open page does not count
{
  const c = await guest('idle' + stamp);
  const idle = async () => (await c.call('roomUsers')).value?.users?.find((u) => u.name === c.name)?.idleSecs;
  for (let i = 0; i < 6 && (await idle()) === undefined; i++) await sleep(1500);
  await sleep(3000);
  const before = await idle();
  await c.call('playerBoolean', { gameId: uuid(), value: true });
  const after = await idle();
  check('asking for the list does not count as a move, an answer does', before >= 3 && after < before, `${before} then ${after}`);
}

const leaks = said.filter((m) => LEAK.test(m) || /TIMEOUT/.test(m));
check('no refusal showed Java text', leaks.length === 0, leaks[0] ?? '');
check('the server still answers', (await fetch(http + '/healthz').then((r) => r.text())) === 'ok');
console.log(failed ? `${failed} failed` : 'OK');
process.exit(failed ? 1 : 0);
