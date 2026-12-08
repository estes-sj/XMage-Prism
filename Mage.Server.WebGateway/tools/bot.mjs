// A scripted player for the gateway, shared by commander-duel.mjs and restore-board.mjs.
// It keeps its hand, plays lands, casts its commander as soon as it can and, with attack set, attacks with it.
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };

export class Bot {
  constructor(name, url) {
    this.name = name; this.url = url; this.nextId = 1; this.pending = new Map(); this.lastSeq = 0;
    this.gameId = null; this.state = null; this.seen = {}; this.handled = new Set();
    this.commanderCast = false; this.commanderSeen = null; this.over = null; this.end = null; this.maxTurn = 0;
    this.concedeWhen = () => false;
    this.attack = false; this.attacked = new Set(); this.boltsCast = 0;
  }
  open() {
    this.ws = new WebSocket(this.url);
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
    if (m.type === 'toys') { this.toys = m.payload; return; }
    // an outside bot (signed in with a bot key) is invited to a table: sit down with the deck it was given
    if (m.type === 'botInvite') { this.invite = m.payload; if (!this.ignoreInvites) await this.send('joinTable', { tableId: m.payload.tableId, deckText: m.payload.deckText, password: m.payload.password }); return; }
    if (m.type === 'botMissing') { this.botMissing = m.payload; return; }
    if (m.type === 'boardLoaded') { this.loaded = m.payload; return; }
    // between the games of a match: keep the same deck
    if (m.type === 'SIDEBOARD' || m.type === 'CONSTRUCT') { await this.send('deckSubmit', { tableId: m.payload.tableId, main: m.payload.main, sideboard: m.payload.sideboard }); return; }
    if (m.type === 'CHATMESSAGE') { (this.chat ??= []).push(m.payload.message); return; }
    if (m.type === 'WATCHGAME') { this.gameId = m.objectId ?? m.payload.gameId; await this.send('gameWatchStart', { gameId: this.gameId }); return; }
    if (m.unmapped) { if (process.env.DEBUG) log(`[${this.name}] (unmapped ${m.type})`); return; }
    if (m.type === 'START_GAME') { this.gameId = m.payload.gameId; await this.send('gameJoin', { gameId: this.gameId }); return; }
    if (m.type === 'END_GAME_INFO') { this.end = m.payload; return; }
    if (m.type === 'GAME_OVER') this.over = true;
    if (!m.type.startsWith('GAME_')) return;
    const ev = m.payload;
    if (ev.game) { this.state = ev.game; this.maxTurn = Math.max(this.maxTurn, ev.game.turn); this.scan(); }
    const key = `${m.type}:${m.seq}`; if (this.handled.has(key)) return; this.handled.add(key);
    if (process.env.DEBUG) log(`[${this.name}] ${m.type}`, (ev.message ?? '').replace(/<[^>]*>/g, '').slice(0, 90), ev.targets ? `targets=${ev.targets.length}` : '', ev.flag === undefined ? '' : `flag=${ev.flag}`);
    // a test may look at the question first, while the game waits (bot-sim.mjs simulates here)
    if (this.beforeAnswer) await this.beforeAnswer(m.type, ev);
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

