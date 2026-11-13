// Seeds a real game with one of the groups in docker/dev/init.txt and saves what the engine sends, as a fixture
// for the web client's offline demo route. Needs the dev stack (test mode):
//   node capture-fixture.mjs ws://localhost:18081/ws <group> <out.json>
import { writeFileSync } from 'node:fs';

const [, , url = 'ws://localhost:18081/ws', group = 'swarm', out = `${group}.json`] = process.argv;
const deckText = '30 Swamp\n30 Plains';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
setTimeout(() => fail('timeout'), Number(process.env.TIMEOUT ?? 180000));

const ws = new WebSocket(url);
const pending = new Map();
let n = 0;
let gameId = null;
let lastGame = null;
let myId = null;
let seededAt = null; // seq of the first update after the cheat ran
let cheated = false;
let groupChosen = false;
let resolveTries = 0;
const prompts = {};

const call = (type, payload = {}) => new Promise((res, rej) => { const id = 'c' + n++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, type, payload })); });
const send = (type, payload) => call(type, payload).catch((e) => console.log('  ', type, 'failed:', e.message));

ws.onmessage = async (e) => {
  const m = JSON.parse(e.data);
  if (m.type === 'reply' || m.type === 'error') {
    const p = pending.get(m.id); pending.delete(m.id);
    return m.type === 'error' ? p?.rej(new Error(m.payload.message)) : p?.res(m.payload);
  }
  if (m.unmapped) return;
  if (m.type === 'START_GAME') { gameId = m.payload.gameId; await send('gameJoin', { gameId }); return; }
  if (!m.type.startsWith('GAME_')) return;
  const ev = m.payload;
  if (ev.game) { lastGame = ev.game; myId = ev.game.myPlayerId ?? myId; }
  if (process.env.DEBUG && m.type !== 'GAME_UPDATE') console.log(m.type, (ev.message ?? '').replace(/<[^>]*>/g, '').slice(0, 70), 'stack=' + (ev.game?.stack.length ?? '-'), 'cards=' + (ev.cards?.length ?? '-'));
  const g = { gameId };
  switch (m.type) {
    case 'GAME_TARGET':
      if (/starting player/i.test(ev.message ?? '')) return send('playerUUID', { ...g, value: myId });
      if (cheated && ev.cards?.length && !prompts.triggerOrder) { prompts.triggerOrder = { type: m.type, event: ev }; console.log('captured a card-list target prompt:', ev.message, `(${ev.cards.length} cards, targets=${JSON.stringify(ev.targets)})`); }
      // a list of cards (trigger order, pick from library) arrives with an empty target set: every card is a choice
      return send('playerUUID', { ...g, value: ev.targets?.[0] ?? ev.cards?.[0]?.id });
    case 'GAME_ASK': return send('playerBoolean', { ...g, value: false });
    case 'GAME_CHOOSE_CHOICE': {
      const options = ev.choice?.options ?? {};
      console.log('choice:', ev.choice?.message, JSON.stringify(options));
      // options are { key: label }, the label carries the group name
      const key = Object.keys(options).find((k) => options[k] === group || options[k].replace(/<[^>]*>/g, '').includes(group));
      if (!groupChosen && key !== undefined) {
        groupChosen = true; seededAt = Date.now();
        return send('playerString', { ...g, value: key });
      }
      return send('playerBoolean', { ...g, value: false });
    }
    case 'GAME_SELECT': {
      const me = ev.game?.players.find((p) => p.you);
      const mainOfMine = ev.game?.step === 'PRECOMBAT_MAIN' && ev.game?.activePlayerId === myId;
      if (!cheated && mainOfMine) { cheated = true; console.log('casting the cheat on turn', ev.game.turn); return send('cheat', { ...g, playerId: myId }); }
      if (groupChosen && me && me.battlefield.length > 0) {
        if (process.env.RESOLVE && ev.game.stack.length > 0 && (resolveTries += 1) < 60) {
          // let the seeded triggers resolve so the capture shows the settled board
          return send('playerAction', { ...g, action: 'PASS_PRIORITY_UNTIL_STACK_RESOLVED' });
        }
        prompts.select = { type: m.type, event: ev };
        if (process.env.RESOLVE && ev.game.stack.length > 0) return send('playerBoolean', { ...g, value: true });
        return;
      }
      if (!cheated || groupChosen === false && cheated) {
        // still getting to our own main phase: pass priority
        if (!cheated) return send('playerBoolean', { ...g, value: true });
      }
      return;
    }
    case 'GAME_PLAY_MANA': return send('playerBoolean', { ...g, value: false });
  }
};

ws.onopen = async () => {
  await sleep(200);
  if (!(await call('connect', { username: 'fixture' + Math.floor(Math.random() * 900 + 100) })).connected) fail('login');
  const created = await call('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, vsAi: true, name: 'fixture' });
  await call('startMatch', { tableId: created.table.id });
  const end = Date.now() + Number(process.env.TIMEOUT ?? 180000) - 5000;
  while (Date.now() < end && !(groupChosen && prompts.select && (!process.env.RESOLVE || prompts.select.event.game.stack.length === 0))) await sleep(250);
  if (!prompts.select) fail('the seeded board never reached a priority prompt');
  await sleep(1500); // let the triggers from the seeded permanents settle
  const result = { name: group, game: prompts.select.event.game, prompt: process.env.RESOLVE ? prompts.select : (prompts.triggerOrder ?? prompts.select) };
  writeFileSync(out, JSON.stringify(result, null, 1));
  const me = result.game.players.find((p) => p.you);
  console.log(`saved ${out}: ${me.battlefield.length} of my permanents, ${result.game.stack.length} on the stack, prompt ${result.prompt.type}`);
  process.exit(0);
};
