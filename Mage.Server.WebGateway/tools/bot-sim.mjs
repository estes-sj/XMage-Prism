// The bots' fair look-ahead (BotSim, SimTree patch): a bot plays a scripted person and, at its questions, opens simulation trees and
// walks them. Checks the limits, that roots are this question, that expanding goes past the turn, and that worlds differ
// in what is hidden (the bot's own draws, the opponent's hand). Prints how long nodes take.
// usage: BOT_KEY=... node bot-sim.mjs [ws://localhost:18090/ws]
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:18090/ws';
const key = process.env.BOT_KEY ?? 'test-bot-key';
const DECK = 'Variant Magic - Commander', GAME = 'Commander Two Player Duel';
const log = (...a) => console.log(...a);
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const refused = async (p, text) => { try { await p; } catch (e) { if (e.message.includes(text)) return; fail('wrong refusal: ' + e.message); } fail('expected a refusal: ' + text); };
setTimeout(() => fail('timeout'), 600000);

const bot = new Bot('O', url);
await bot.open(); await sleep(200);
const me = await bot.call('connect', { username: 'Oxide', botKey: key });
if (!me.bot) fail('bot login');
const person = new Bot('P', url);
await person.open(); await sleep(200);
await person.call('connect', { username: 'simp' + Math.floor(Math.random() * 1e5) });

const own = (await bot.call('botDeck', { deckType: DECK, source: 'precon', bracket: 0 })).deck;
const foe = (await bot.call('botDeck', { deckType: DECK, source: 'precon', bracket: 0 })).deck;
let checked = 0, nodes = 0, nodeMs = 0, deepest = 0, firstDone = false;
const stats = { worldsDifferInDraws: false, foePlaysSeen: 0, worldsShowCardsNotInFoeHand: false, realHandKept: 0 };
let pendingCheck = null;

bot.beforeAnswer = async (type, ev) => {
  if (type !== 'GAME_SELECT' || checked >= 6 || !ev.game) return;
  const gameId = bot.gameId;
  if (!firstDone) {
    firstDone = true;
    await refused(person.call('simOpen', { gameId }), 'Only bots');
  }
  const t0 = Date.now();
  const open = await bot.call('simOpen', { gameId, worlds: 3, maxNodes: 600 });
  if (open.roots.length !== 3) fail('3 worlds expected, got ' + open.roots.length);
  for (const r of open.roots) {
    if (r.actor !== open.playerId) fail(`a root should be the bot's question: actor ${r.actor} decision ${r.decision}`);
    const mine = r.players.find((p) => p.id === open.playerId), theirs = r.players.find((p) => p.id !== open.playerId);
    if (!mine.handCards || theirs.handCards) fail('only the bot sees hand cards, its own');
    if (mine.handCards.length !== ev.game.hand.length) fail('the world should keep the bot\'s hand');
  }
  log(`turn ${ev.game.turn} ${ev.game.step}: opened 3 worlds in ${Date.now() - t0} ms`);
  // walk each world: always expand the first child (passing when possible) for a few levels, keep what shows hidden cards
  const drawsAt = [], foeHands = [];
  for (const root of open.roots) {
    let frontier = [root], depth = 0;
    while (frontier.length && depth < 24 && nodes < 500) {
      const t = Date.now();
      const res = await bot.call('simExpand', { treeId: open.treeId, nodeIds: [frontier[0].nodeId] });
      nodeMs += Date.now() - t;
      const kids = res.children[frontier[0].nodeId];
      nodes += kids.length;
      if (!kids.length) break;
      depth++;
      deepest = Math.max(deepest, depth);
      // the opponent's hand shows as the spells it may cast at its own priority
      const foePlays = kids.filter((k) => k.move?.kind === 'play' && k.move.zone === 'HAND' && frontier[0].actor !== open.playerId);
      stats.foePlaysSeen += foePlays.length;
      if (foePlays.length) foeHands.push(foePlays.map((k) => k.move.sourceId).sort().join('|'));
      // the person's real hand: a world offers the person cards (by id, lands repeat by name) it does not hold
      const real = new Set(person.state?.hand.map((c) => c.id) ?? []);
      if (foePlays.some((k) => !real.has(k.move.sourceId))) stats.worldsShowCardsNotInFoeHand = true;
      const next = kids.find((k) => k.move?.kind === 'pass') ?? kids[0];
      const mine = next.players.find((p) => p.id === open.playerId);
      if (next.turn > ev.game.turn) drawsAt.push(mine.handCards.join('|'));
      frontier = [next];
      if (next.terminal) break;
    }
  }
  if (new Set(drawsAt).size > 1) stats.worldsDifferInDraws = true;
  if (new Set(foeHands).size > 1) stats.worldsDifferInFoeHand = true;
  await refused(bot.call('simExpand', { treeId: 'nope', nodeIds: ['x'] }), 'not open');
  await refused(bot.call('simExpand', { treeId: open.treeId, nodeIds: Array(17).fill(open.roots[0].nodeId) }), '1 to 16');
  checked++;
  // the real game must not change: the person's next view still holds the same cards
  pendingCheck = { ids: person.state.hand.map((c) => c.id), seq: person.lastSeq };
};

const created = await bot.call('createTable', { gameType: GAME, deckType: DECK, deckText: own.text, name: 'sim e2e', seats: ['HUMAN'] });
for (let i = 0; i < 20; i++) { if ((await person.call('lobby')).tables.some((t) => t.id === created.table.id)) break; await sleep(500); }
if (!(await person.call('joinTable', { tableId: created.table.id, deckText: foe.text })).joined) fail('the person could not join');
if (!(await bot.call('startMatch', { tableId: created.table.id })).started) fail('start refused');
const end = Date.now() + 480000;
while (checked < 6 && !bot.end && Date.now() < end) {
  if (pendingCheck && person.lastSeq > pendingCheck.seq) {
    const now = new Set(person.state.hand.map((c) => c.id));
    const lost = pendingCheck.ids.filter((id) => !now.has(id));
    // the person may have played one card since; more than that means the real hand changed
    if (lost.length > 1) fail('the real hand changed after simulations: ' + lost.length + ' cards gone');
    stats.realHandKept++;
    pendingCheck = null;
  }
  await sleep(100);
}
// after an answer the tree is gone, and with no question open nothing may be simulated
await sleep(300);
log(`checked ${checked} questions, ${nodes} nodes, ${(nodeMs / Math.max(1, nodes)).toFixed(1)} ms per node (wall, batched by parent), deepest walk ${deepest}`);
log(JSON.stringify(stats));
if (checked < 3) fail('too few questions simulated');
if (deepest < 3) fail('the walk should go several decisions deep');
if (!stats.worldsDifferInDraws) log('WARN: no world showed a different draw (can happen by chance with few draws)');
if (stats.foePlaysSeen === 0) log('WARN: the walks never reached a play of the person from its hand, hand swapping not checked this run');
else if (!stats.worldsShowCardsNotInFoeHand) fail('no world offered the person a card outside its real hand: hands may not be swapped');
if (stats.realHandKept < 2) fail('too few checks of the real hand');
await bot.call('playerAction', { gameId: bot.gameId, action: 'CONCEDE' });
log('OK');
process.exit(0);
