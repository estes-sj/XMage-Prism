// Plays a real game on the dev stack (test mode) and saves three states the web client needs to be checked against:
//   <dir>/target.json   a spell on the stack that targets the opponent (target arrows)
//   <dir>/attack.json   the player's creatures attacking (attack arrows)
//   <dir>/block.json    the opponent attacking and the player's creatures blocking (block arrows)
//   node capture-combat.mjs ws://localhost:18081/ws webclient/src/fixtures
import { writeFileSync } from 'node:fs';

const [, , url = 'ws://localhost:18081/ws', dir = '.'] = process.argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
setTimeout(() => fail('timeout'), Number(process.env.TIMEOUT ?? 240000));

const ws = new WebSocket(url);
const pending = new Map();
let n = 0, gameId = null, myId = null;
let cheated = false, seeded = false, bolted = false;
const saved = new Set();
let attackedOnTurn = -1, blockedOnTurn = -1;
const call = (type, payload = {}) => new Promise((res, rej) => { const id = 'c' + n++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, type, payload })); });
const send = (type, payload) => call(type, payload).catch((e) => console.log('  ', type, 'failed:', e.message));
const save = (name, game, prompt) => {
  if (saved.has(name)) return;
  saved.add(name);
  writeFileSync(`${dir}/${name}.json`, JSON.stringify({ name, game, prompt }, null, 1));
  console.log(`saved ${name}.json (stack ${game.stack.length}, combat groups ${game.combat.length})`);
};

ws.onmessage = async (e) => {
  const m = JSON.parse(e.data);
  if (m.type === 'reply' || m.type === 'error') {
    const p = pending.get(m.id); pending.delete(m.id);
    return m.type === 'error' ? p?.rej(new Error(m.payload.message)) : p?.res(m.payload);
  }
  if (m.unmapped) return;
  if (m.type === 'START_GAME') { gameId = m.payload.gameId; await send('gameJoin', { gameId }); return; }
  if (!m.type.startsWith('GAME_')) return;
  const ev = m.payload, g = { gameId };
  const game = ev.game;
  if (game) myId = game.myPlayerId ?? myId;
  const me = game?.players.find((p) => p.you);

  // a spell on the stack with a target: that is the picture for target arrows
  if (game && game.stack.some((c) => c.targets.length > 0) && !saved.has('target')) save('target', game, null);

  switch (m.type) {
    case 'GAME_ASK': return send('playerBoolean', { ...g, value: false });
    case 'GAME_CHOOSE_CHOICE': {
      const options = ev.choice?.options ?? {};
      const key = Object.keys(options).find((k) => /board/.test(options[k]));
      if (!seeded && key !== undefined) { seeded = true; return send('playerString', { ...g, value: key }); }
      return send('playerBoolean', { ...g, value: false });
    }
    case 'GAME_TARGET': {
      if (/starting player/i.test(ev.message ?? '')) return send('playerUUID', { ...g, value: myId });
      const foe = game.players.find((p) => !p.you);
      if (foe && ev.targets?.includes(foe.id)) return send('playerUUID', { ...g, value: foe.id }); // bolt the opponent
      return send('playerUUID', { ...g, value: ev.targets?.[0] ?? ev.cards?.[0]?.id });
    }
    case 'GAME_PLAY_MANA': return send('playerBoolean', { ...g, value: false });
    case 'GAME_SELECT': {
      const step = game.step;
      // my main phase: seed the board, then cast a bolt at the opponent
      if (!cheated && step === 'PRECOMBAT_MAIN' && game.activePlayerId === myId) { cheated = true; return send('cheat', { ...g, playerId: myId }); }
      if (seeded && !bolted && step === 'PRECOMBAT_MAIN' && game.activePlayerId === myId) {
        const bolt = game.hand.find((c) => c.name === 'Lightning Bolt' && c.playable);
        if (bolt) { bolted = true; return send('playerUUID', { ...g, value: bolt.id }); }
      }
      // opponent is attacking: pick blockers, then the attackers they block
      if (ev.options?.possibleBlockers && step === 'DECLARE_BLOCKERS' && game.combat.length && blockedOnTurn !== game.turn) {
        blockedOnTurn = game.turn;
        save('block-prompt', game, { type: m.type, event: ev });
        const blockers = me.battlefield.filter((c) => c.canBlock);
        const attacker = game.combat[0].attackers[0];
        for (const b of blockers.slice(0, 2)) { await send('playerUUID', { ...g, value: b.id }); await sleep(250); await send('playerUUID', { ...g, value: attacker }); await sleep(250); }
        return;
      }
      if (game.combat.some((c) => c.blockers.length) && !saved.has('block')) save('block', game, { type: m.type, event: ev });
      // my attack
      if (step === 'DECLARE_ATTACKERS' && game.activePlayerId === myId && ev.options?.possibleAttackers && attackedOnTurn !== game.turn) {
        const mine = me.battlefield.filter((c) => c.canAttack);
        if (mine.length) {
          attackedOnTurn = game.turn;
          for (const c of mine) { await send('playerUUID', { ...g, value: c.id }); await sleep(200); }
          return;
        }
      }
      if (game.combat.some((c) => c.attackers.length) && game.activePlayerId === myId && !saved.has('attack')) save('attack', game, { type: m.type, event: ev });
      if (saved.has('target') && saved.has('attack') && saved.has('block')) { console.log('all saved'); process.exit(0); }
      return send('playerBoolean', { ...g, value: true });
    }
  }
};

ws.onopen = async () => {
  await sleep(200);
  if (!(await call('connect', { username: 'combat' + Math.floor(Math.random() * 900 + 100) })).connected) fail('login');
  const created = await call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '30 Mountain\n30 Forest', vsAi: true, name: 'combat' });
  await call('startMatch', { tableId: created.table.id });
};
