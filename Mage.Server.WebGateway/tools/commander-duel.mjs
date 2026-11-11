// Two humans play a Commander Two Player Duel through the gateway.
// usage: node commander-duel.mjs ws://localhost:8080/ws deck.txt
// Player A creates the table, B joins, A starts. Each bot keeps its hand, plays lands and casts its commander
// from the command zone as soon as it can; when both have, A concedes and B must see the win.
import { readFileSync } from 'node:fs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const deckText = readFileSync(process.argv[3], 'utf8');
const GAME = 'Commander Two Player Duel';
const DECK = 'Variant Magic - Commander';
const suffix = Math.floor(Math.random() * 900 + 100);
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
setTimeout(() => fail('timeout'), 240000);

class Bot {
  constructor(name) {
    this.name = name; this.nextId = 1; this.pending = new Map(); this.lastSeq = 0;
    this.gameId = null; this.state = null; this.seen = {}; this.handled = new Set();
    this.commanderCast = false; this.commanderSeen = null; this.over = null; this.end = null; this.maxTurn = 0;
    this.concedeWhen = () => false;
    this.attack = false; this.attacked = new Set(); this.boltsCast = 0;
  }
  open() {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (e) => this.onMessage(JSON.parse(e.data));
    return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = () => rej(new Error('socket')); });
  }
  call(type, payload = {}) {
    const id = `${this.name}${this.nextId++}`;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, type, payload })); });
  }
  send(type, payload) { if (process.env.DEBUG) log(`  [${this.name}] -> ${type} ${JSON.stringify({ ...payload, gameId: undefined })}`); return this.call(type, payload).catch((e) => log(`  [${this.name}] ${type} failed: ${e.message}`)); }
  async onMessage(m) {
    if (m.seq <= this.lastSeq) fail(`${this.name}: seq went backwards ${this.lastSeq} -> ${m.seq}`);
    this.lastSeq = m.seq;
    this.seen[m.type] = (this.seen[m.type] ?? 0) + 1;
    if (m.type === 'reply' || m.type === 'error') {
      const p = this.pending.get(m.id); if (!p) return; this.pending.delete(m.id);
      return m.type === 'error' ? p.reject(new Error(m.payload.message)) : p.resolve(m.payload);
    }
    if (m.unmapped) { if (process.env.DEBUG) log(`[${this.name}] (unmapped ${m.type})`); return; }
    if (m.type === 'START_GAME') { this.gameId = m.payload.gameId; await this.send('gameJoin', { gameId: this.gameId }); return; }
    if (m.type === 'END_GAME_INFO') { this.end = m.payload; return; }
    if (m.type === 'GAME_OVER') this.over = true;
    if (!m.type.startsWith('GAME_')) return;
    const ev = m.payload;
    if (ev.game) { this.state = ev.game; this.maxTurn = Math.max(this.maxTurn, ev.game.turn); this.scan(); }
    const key = `${m.type}:${m.seq}`; if (this.handled.has(key)) return; this.handled.add(key);
    if (process.env.DEBUG) log(`[${this.name}] ${m.type}`, (ev.message ?? '').replace(/<[^>]*>/g, '').slice(0, 90), ev.targets ? `targets=${ev.targets.length}` : '', ev.flag === undefined ? '' : `flag=${ev.flag}`);
    await this.respond(m.type, ev);
  }
  me() { return this.state?.players.find((p) => p.you); }
  scan() {
    const me = this.me(); if (!me) return;
    const cmd = [...me.command, ...me.battlefield].find((c) => c.commanderInfo);
    if (cmd) this.commanderSeen = cmd;
    if (me.battlefield.some((c) => c.commanderInfo)) this.commanderCast = true;
  }
  async respond(type, ev) {
    const g = { gameId: this.gameId };
    const me = this.me();
    switch (type) {
      case 'GAME_ASK': return this.send('playerBoolean', { ...g, value: false }); // keep the hand
      case 'GAME_TARGET': {
        const foe = this.state?.players.find((p) => !p.you);
        const opening = /starting player/i.test(ev.message ?? '');
        if (!opening && foe && ev.targets?.includes(foe.id)) return this.send('playerUUID', { ...g, value: foe.id }); // aim spells at the opponent
        const mine = me && ev.targets?.includes(me.id);
        if (mine) return this.send('playerUUID', { ...g, value: me.id });
        if (ev.targets?.length && ev.flag) return this.send('playerUUID', { ...g, value: ev.targets[0] });
        return this.send('playerBoolean', { ...g, value: false });
      }
      case 'GAME_SELECT': {
        if (this.concedeWhen()) return this.send('playerAction', { ...g, action: 'CONCEDE' });
        if (process.env.DEBUG && this.state.step === 'DECLARE_ATTACKERS') log(`[${this.name}] turn ${this.state.turn} DECLARE_ATTACKERS prompt "${(ev.message ?? '').replace(/<[^>]*>/g, '')}"`, JSON.stringify(me?.battlefield.filter((c) => c.types.includes('Creature')).map((c) => ({ n: c.name, canAttack: c.canAttack, sick: c.permanent.summoningSick, tapped: c.permanent.tapped }))));
        if (this.attack && this.state.step === 'DECLARE_ATTACKERS') {
          const attacker = me?.battlefield.find((c) => c.commanderInfo && c.canAttack);
          const key = `${this.state.turn}:${attacker?.id}`;
          if (attacker && !this.attacked.has(key)) { // clicking again would take it out of the attack
            this.attacked.add(key);
            log(`[${this.name}] attacking with ${attacker.name} on turn ${this.state.turn}`);
            return this.send('playerUUID', { ...g, value: attacker.id });
          }
        }
        const bolt = this.attack && this.state.hand.find((c) => c.playable && c.name === 'Lightning Bolt');
        if (bolt) { this.boltsCast++; log(`[${this.name}] casting Lightning Bolt`); return this.send('playerUUID', { ...g, value: bolt.id }); }
        const cmd = me?.command.find((c) => c.commander && c.playable);
        if (cmd) { log(`[${this.name}] casting commander ${cmd.name}`); return this.send('playerUUID', { ...g, value: cmd.id }); }
        const land = this.state.hand.find((c) => c.playable && c.types.includes('Land'));
        if (land) return this.send('playerUUID', { ...g, value: land.id });
        if (process.env.PASS_ACTION) return this.send('playerAction', { ...g, action: process.env.PASS_ACTION });
        return this.send('playerBoolean', { ...g, value: true });
      }
      case 'GAME_PLAY_MANA': {
        const land = me?.battlefield.find((c) => !c.permanent.tapped && c.types.includes('Land'));
        return land ? this.send('playerUUID', { ...g, value: land.id }) : this.send('playerBoolean', { ...g, value: false });
      }
      case 'GAME_CHOOSE_ABILITY': return this.send('playerUUID', { ...g, value: ev.abilities[0].id });
      case 'GAME_CHOOSE_CHOICE': return this.send('playerBoolean', { ...g, value: false });
      case 'GAME_GET_AMOUNT': case 'GAME_PLAY_XMANA': return this.send('playerInteger', { ...g, value: ev.min ?? 0 });
    }
  }
}

const a = new Bot('A'), b = new Bot('B');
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
