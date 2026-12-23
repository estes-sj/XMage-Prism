// Plays many games against the computer and counts what goes wrong: error replies, GAME_ERROR, callbacks with no
// mapping, and prompts that nobody answers. Each game gets a fresh random deck, so over many games the bot meets a
// wide spread of cards and prompts.
// usage: node soak.mjs [ws://localhost:8080/ws] [games=50] [turns=12] [players=2]
// SOAK_DECK='24 Forest\n36 Nomadic Elf' plays every game with that deck instead of a generated one.
// SOAK_KIND=COMPUTER_MONTE_CARLO plays against that kind of computer instead of mad.
// SOAK_PARALLEL=n plays n games at the same time. SOAK_DUMP=dir saves the deck and the last prompts of every game that
// had a problem, so a game that went wrong can be played again from its deck.
import { Bot } from './bot.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const parallel = Number(process.env.SOAK_PARALLEL ?? 1);
const dump = process.env.SOAK_DUMP;

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const games = Number(process.argv[3] ?? 50);
const turns = Number(process.argv[4] ?? 12);
const players = Number(process.argv[5] ?? 2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The bot from bot.mjs, but it casts whatever it can and answers every kind of prompt instead of cancelling. */
class SoakBot extends Bot {
  constructor(name, url) {
    super(name, url);
    this.problems = [];
    this.lastPromptAt = Date.now();
    this.pendingPrompt = null;
  }
  async onMessage(m) {
    if (m.type === 'error') this.problems.push(`error reply: ${m.payload?.message}`);
    if (m.type === 'GAME_ERROR') this.problems.push(`GAME_ERROR: ${(m.payload?.message ?? '').replace(/<[^>]*>/g, '')}`);
    if (m.unmapped) this.problems.push(`unmapped: ${m.type}`);
    // everything but board updates, with the engine's own words: what it said when it refused an answer
    if (m.type !== 'GAME_UPDATE' && m.type !== 'reply') {
      const text = m.payload?.message ?? m.payload?.text ?? m.payload?.chat?.message ?? '';
      this.trail = [...(this.trail ?? []).slice(-60), `${m.type} ${String(text).replace(/<[^>]*>/g, '').slice(0, 160)}`];
    }
    if (m.type.startsWith('GAME_') && m.type !== 'GAME_UPDATE' && m.type !== 'GAME_UPDATE_AND_INFORM' && m.type !== 'GAME_INFORM_PERSONAL') {
      this.lastPromptAt = Date.now();
      this.pendingPrompt = m.type;
      this.recent = [...(this.recent ?? []).slice(-40), `${m.type} "${(m.payload?.message ?? '').replace(/<[^>]*>/g, '').slice(0, 70)}"`];
    }
    return super.onMessage(m);
  }
  async respond(type, ev) {
    const g = { gameId: this.gameId };
    const me = this.me();
    // the same question again and again means the bot's answer is refused (a cost it cannot pay this way): back out
    // the card count is part of the question: ordering cards to the bottom asks the same words once per card, from a list
    // that shrinks each time (PlayerImpl.putCardsOnBottomOfLibrary), and that is not a refusal
    const offered = ev.cards?.length ?? ev.options?.possibleTargets?.match(/[0-9a-f]{8}-/g)?.length ?? 0;
    const key = `${type}:${ev.message ?? ''}:${offered}`;
    this.repeats = key === this.lastKey ? (this.repeats ?? 0) + 1 : 0;
    this.lastKey = key;
    if (this.repeats >= 6 && type !== 'GAME_SELECT') {
      if (this.repeats === 6) this.problems.push(`bot: answer refused over and over: ${key.slice(0, 80)} (the bot backed out)`);
      return this.send(type === 'GAME_CHOOSE_CHOICE' ? 'playerString' : 'playerBoolean', { ...g, value: type === 'GAME_CHOOSE_CHOICE' ? '' : false });
    }
    switch (type) {
      case 'GAME_SELECT': {
        if (this.concedeWhen()) return this.send('playerAction', { ...g, action: 'CONCEDE' });
        const mine = this.state.activePlayerId === this.state.myPlayerId;
        if (mine && this.state.step === 'DECLARE_ATTACKERS') {
          // the attackers question repeated within one turn: keep what the engine offered and said, then concede
          const turnKey = `atk:${this.state.turn}`;
          this.atkAsks = { ...(this.atkAsks ?? {}), [turnKey]: (this.atkAsks?.[turnKey] ?? 0) + 1 };
          if (this.atkAsks[turnKey] === 40) {
            this.problems.push(`attackers question asked 40 times on turn ${this.state.turn}`);
            this.atkLoop = { options: ev.options, message: ev.message, attackers: me?.battlefield.map((c) => `${c.name}${c.canAttack ? ' (can attack)' : ''}${c.permanent?.attacking ? ' (attacking)' : ''}`), combat: this.state.combat, trail: this.trail };
            return this.send('playerAction', { ...g, action: 'CONCEDE' });
          }
          // a creature that cannot attack alone is refused each time: a second click takes it out again
          const lone = this.atkAsks[turnKey] >= 20 && this.state.combat?.flatMap((c) => c.attackers)[0];
          if (lone) return this.send('playerUUID', { ...g, value: lone });
          const attacker = me?.battlefield.find((c) => c.canAttack && !this.attacked.has(`${this.state.turn}:${c.id}`));
          if (attacker) {
            this.attacked.add(`${this.state.turn}:${attacker.id}`);
            return this.send('playerUUID', { ...g, value: attacker.id });
          }
        }
        // one spell or land per prompt, at most a few per turn so a loop of free spells cannot hold the game
        const key = `cast:${this.state.turn}`;
        this.casts = this.casts ?? {};
        if ((this.casts[key] ?? 0) < 4 && this.state.stack.length === 0) {
          const card = this.state.hand.find((c) => c.playable && c.types.includes('Land')) ?? this.state.hand.find((c) => c.playable)
            ?? me?.command.find((c) => c.playable);
          if (card) {
            this.casts[key] = (this.casts[key] ?? 0) + 1;
            return this.send('playerUUID', { ...g, value: card.id });
          }
        }
        return this.send('playerBoolean', { ...g, value: true });
      }
      case 'GAME_TARGET': {
        const foe = this.state?.players.find((p) => !p.you);
        if (/starting player/i.test(ev.message ?? '') && me) return this.send('playerUUID', { ...g, value: me.id });
        if (foe && ev.targets?.includes(foe.id)) return this.send('playerUUID', { ...g, value: foe.id });
        // a card list sends no target set; the engine names the cards that may be picked in its options
        const possible = ev.options?.possibleTargets?.match(/[0-9a-f]{8}-[0-9a-f-]{27}/g) ?? [];
        const chosen = ev.options?.chosenTargets?.match(/[0-9a-f]{8}-[0-9a-f-]{27}/g) ?? [];
        // a card list does not say which cards are picked already: remember this question's own picks
        if (!/selected [1-9]/.test(ev.message ?? '')) this.ownPicks = [];
        const pick = (ev.targets?.length ? ev.targets : possible.length ? possible : (ev.cards ?? []).map((c) => c.id)).find((id) => !chosen.includes(id) && !(this.ownPicks ?? []).includes(id));
        if (pick) (this.ownPicks ??= []).push(pick);
        // "selected 1 of 2" with a minimum of 2 needs another pick, Done would be refused
        const picked = Number((ev.message ?? '').match(/selected (\d+)/)?.[1] ?? 0);
        // the engine names the minimum in the message ("selected 1 of 2, min 2") more often than in the event
        const min = Math.max(ev.min ?? 0, Number((ev.message ?? '').match(/min (\d+)/)?.[1] ?? 0));
        if (pick && (picked === 0 || picked < min)) return this.send('playerUUID', { ...g, value: pick });
        return this.send('playerBoolean', { ...g, value: true });
      }
      case 'GAME_CHOOSE_CHOICE': {
        const keys = Object.keys(ev.choice?.options ?? {});
        return this.send('playerString', { ...g, value: keys[0] ?? '' });
      }
      case 'GAME_GET_MULTI_AMOUNT': {
        // the defaults the dialog starts from: each label carries its own value
        const values = (ev.amountLabels ?? []).map((l) => Number((l.match(/value=(\d+)/) ?? [])[1] ?? 0));
        let total = values.reduce((a, b) => a + b, 0);
        if (total < (ev.min ?? 0) && values.length) { values[0] += (ev.min ?? 0) - total; total = ev.min; }
        return this.send('playerString', { ...g, value: values.join(' ') });
      }
      case 'GAME_CHOOSE_PILE': return this.send('playerBoolean', { ...g, value: true });
      // "you still have mana in your pool, pass anyway?": yes, a no brings the same priority back forever
      // "you got control of ...": Continue, the other button is Wait and asks again
      case 'GAME_ASK': return this.send('playerBoolean', { ...g, value: /mana pool|switch hands button/i.test(ev.message ?? '') });
      default: return super.respond(type, ev);
    }
  }
}

async function oneGame(n) {
  const bot = new SoakBot(`soak${n}x${Math.floor(Math.random() * 900 + 100)}`, url);
  await bot.open();
  await sleep(200);
  if (!(await bot.call('connect', { username: bot.name })).connected) throw new Error('login refused');
  const colors = ['R', 'G', 'W', 'U', 'B'].sort(() => Math.random() - 0.5).slice(0, 2).join('');
  const { deck } = await bot.call('deckGenerate', { options: { colors, format: 'all', size: 60, singleton: false, artifacts: true, nonBasicLands: true, colorless: false, commander: false, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' } });
  const deckText = process.env.SOAK_DECK ?? deck.main.map((e) => `${e.count} ${e.name}`).join('\n');
  const created = await bot.call('createTable', { gameType: players > 2 ? 'Free For All' : 'Two Player Duel', deckType: 'Constructed - Freeform', deckText, seats: Array(players - 1).fill(process.env.SOAK_KIND ?? 'COMPUTER_MAD'), skill: Number(process.env.SOAK_SKILL ?? 2), aiRandom: true, name: bot.name });
  await bot.call('startMatch', { tableId: created.table.id });
  bot.concedeWhen = () => (bot.state?.turn ?? 0) >= turns;
  const started = Date.now();
  while (!bot.end && !bot.over) {
    await sleep(500);
    if (Date.now() - started > 10 * 60_000) {
      // a prompt that keeps coming back: name the one seen most at the end
      const counts = {};
      for (const r of bot.recent ?? []) counts[r] = (counts[r] ?? 0) + 1;
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      bot.problems.push(`game took over 10 minutes, repeating ${top?.[0]} (${top?.[1]} of the last 40 prompts)`);
      break;
    }
    // the engine waits for someone but nothing new has come for a minute: a prompt nobody can answer
    if (Date.now() - bot.lastPromptAt > 60_000) { bot.problems.push(`stuck after ${bot.pendingPrompt} on turn ${bot.state?.turn} step ${bot.state?.step}`); break; }
  }
  bot.ws.close();
  const casts = Object.values(bot.casts ?? {}).reduce((a, b) => a + b, 0);
  const prompts = Object.keys(bot.seen).filter((t) => t.startsWith('GAME_') && t !== 'GAME_UPDATE').length;
  return { deckText, recent: bot.recent, trail: bot.trail, atkLoop: bot.atkLoop, turns: bot.maxTurn, problems: bot.problems, seconds: Math.round((Date.now() - started) / 1000), colors, casts, prompts };
}

let bad = 0;
const all = {};
let next = 0;
async function worker() {
  while (next < games) {
    const n = ++next;
    let r;
    try {
      r = await oneGame(n);
    } catch (e) {
      r = { turns: 0, problems: [`crashed: ${e.message}`], seconds: 0 };
    }
    for (const p of r.problems) all[p] = (all[p] ?? 0) + 1;
    // "bot:" lines are the bot's own limits, not the server's
    if (r.problems.some((p) => !p.startsWith('bot:'))) bad++;
    if (dump && r.problems.length) {
      mkdirSync(dump, { recursive: true });
      writeFileSync(`${dump}/game-${Date.now()}-${n}.json`, JSON.stringify({ deckText: r.deckText, recent: r.recent, trail: r.trail, atkLoop: r.atkLoop, problems: r.problems }, null, 1));
    }
    console.log(`game ${n}: ${r.colors ?? ''} ${r.turns} turns, ${r.casts ?? 0} lands and spells, ${r.prompts ?? 0} kinds of prompt, ${r.seconds}s${r.problems.length ? ', ' + [...new Set(r.problems)].join('; ') : ''}`);
  }
}
await Promise.all(Array.from({ length: parallel }, worker));
console.log(`\n${games - bad} of ${games} games had no problems`);
for (const [p, c] of Object.entries(all).sort((a, b) => b[1] - a[1])) console.log(`${c}x ${p}`);
process.exit(bad ? 1 : 0);
