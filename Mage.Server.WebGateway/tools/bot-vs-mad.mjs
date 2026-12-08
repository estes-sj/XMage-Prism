// Baseline for computer players: a scripted bot (bot.mjs) plays Commander duels against mad and this prints how long
// mad takes per turn, who won and, with CONTAINER set, the server's memory after each game.
// usage: node bot-vs-mad.mjs [ws://localhost:18090/ws] [games] [skill]
// env: MAX_TURNS (default 14, the bot concedes after it), CONTAINER (docker name for memory), AI_TYPE (COMPUTER_MAD)
import { execSync } from 'node:child_process';
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:18090/ws';
const games = Number(process.argv[3] ?? 3);
const skill = Number(process.argv[4] ?? 2);
const maxTurns = Number(process.env.MAX_TURNS ?? 14);
const aiType = process.env.AI_TYPE ?? 'COMPUTER_MAD';
const GAME = 'Commander Two Player Duel';
const DECK = 'Variant Magic - Commander';
const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const memory = () => {
  if (!process.env.CONTAINER) return '';
  try { return execSync(`docker stats --no-stream --format '{{.MemUsage}}' ${process.env.CONTAINER}`).toString().trim(); } catch { return '?'; }
};
const median = (xs) => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const p95 = (xs) => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] : 0; };

const results = [];
for (let g = 1; g <= games; g++) {
  const bot = new Bot('B', url);
  bot.attack = true;
  await bot.open();
  await sleep(200);
  // names are capped at 14 characters
  if (!(await bot.call('connect', { username: 'base' + Math.floor(Math.random() * 1e6) })).connected) throw new Error('login');
  const own = (await bot.call('botDeck', { deckType: DECK, source: 'precon', bracket: 0 })).deck;
  const foe = (await bot.call('botDeck', { deckType: DECK, source: 'precon', bracket: 0 })).deck;
  // a table with only computers besides the creator starts at once
  await bot.call('createTable', { gameType: GAME, deckType: DECK, deckText: own.text, name: 'baseline', seats: [{ type: aiType, skill, deck: { source: 'text', text: foe.text } }] });

  // time each turn: from the first message of a turn to the first of the next
  const turns = [];
  let cur = null;
  const started = Date.now();
  const deadline = started + 30 * 60_000;
  while (!bot.end && Date.now() < deadline) {
    const s = bot.state;
    if (s && (!cur || s.turn !== cur.turn)) {
      if (cur) turns.push({ ...cur, ms: Date.now() - cur.at });
      cur = { turn: s.turn, at: Date.now(), mine: s.activePlayerId === bot.me()?.id };
    }
    if (s && s.turn > maxTurns && !bot.concededAt) {
      bot.concededAt = s.turn;
      bot.concedeWhen = () => true;
      await bot.send('playerAction', { gameId: bot.gameId, action: 'CONCEDE' });
    }
    await sleep(100);
  }
  const madTurns = turns.filter((t) => !t.mine).map((t) => t.ms / 1000);
  const r = { game: g, decks: `${own.name} vs ${foe.name}`, won: !!bot.end?.won, turns: bot.maxTurn, conceded: !!bot.concededAt,
    minutes: ((Date.now() - started) / 60000).toFixed(1), madTurnMedian: median(madTurns).toFixed(1), madTurnP95: p95(madTurns).toFixed(1), memory: memory() };
  results.push({ ...r, madTurns });
  log(JSON.stringify(r));
  bot.ws.close();
  await sleep(2000);
}
const all = results.flatMap((r) => r.madTurns);
log(`\n${aiType} skill ${skill}: ${results.length} games, bot won ${results.filter((r) => r.won).length}, mad seconds per turn median ${median(all).toFixed(1)} p95 ${p95(all).toFixed(1)}`);
process.exit(0);
