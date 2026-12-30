import { event } from '../../demo/engine'
import { printCard } from '../../demo/mock/cards'
import type { Card, Game, Prompt } from '../../protocol/messages'

type Player = Game['players'][number]
/** One change of the sample table: what a server would send, `wait` ms after the one before. */
export interface Beat {
  wait: number
  act: (g: Game) => void
  log?: string[]
  /** the question you see with it */
  ask?: (g: Game) => Prompt
}

export const creature = (c: Card) => c.types.includes('Creature')
export const you = (g: Game) => g.players.find((p) => p.you)!
/** the seat before yours, so your turn comes after theirs at any number of players */
const foe = (g: Game) => g.players.filter((p) => !p.you).at(-1)!
const named = (p: Player, name: string) => p.battlefield.find((c) => c.name === name)!
const creatures = (g: Game) => g.players.reduce((n, p) => n + p.battlefield.filter(creature).length, 0)

/** the card as a permanent of `p`; `like` is any permanent the table already has */
export function enter(p: Player, card: Card, sick = false) {
  const like = p.battlefield[0].permanent!
  p.battlefield.push({ ...card, zone: 'BATTLEFIELD', permanent: { ...structuredClone(like), tapped: false, damage: 0, summoningSick: sick } as Card['permanent'] })
}

/** these permanents go to their owners' graveyards */
export function die(g: Game, dies: (c: Card) => boolean) {
  for (const p of g.players) {
    p.graveyard = [...p.graveyard, ...p.battlefield.filter(dies).map((c) => ({ ...c, permanent: null }) as unknown as Card)]
    p.battlefield = p.battlefield.filter((c) => !dies(c))
  }
}

function turnOf(g: Game, p: Player) {
  g.turn++
  g.activePlayerId = p.id
  g.priorityPlayerName = p.name
  for (const o of g.players) o.active = o.hasPriority = o === p
  for (const c of p.battlefield) if (c.permanent) c.permanent.tapped = c.permanent.summoningSick = false
}
const step = (g: Game, s: string) => void (g.step = g.phase = s)

/** taps one untapped land of each name */
const tap = (p: Player, ...lands: string[]) => lands.forEach((name) => (p.battlefield.find((c) => c.name === name && !c.permanent!.tapped)!.permanent!.tapped = true))
/** only these cards of your hand are lit */
const light = (g: Game, ...names: string[]) => g.hand.forEach((c) => (c.playable = names.includes(c.name)))

const select = (g: Game, message: string, options: unknown = null): Prompt => ({ type: 'GAME_SELECT', event: event(g, message, { flag: false as never, options: options as never }) })
const askMain = (g: Game) => select(g, 'Play spells and abilities')
const askFast = (g: Game) => select(g, 'Play instants and activated abilities')

const BASICS: Record<string, [string, string]> = { Island: ['436', 'U'], Mountain: ['443', 'R'] }
/** your land becomes another basic, so the lands pay for what you cast */
function recolor(g: Game, from: string, to: string) {
  const land = named(you(g), from)
  const [number, color] = BASICS[to]
  Object.assign(land, { name: to, setCode: '5ED', number, subtypes: [to], rules: [`{T}: Add {${color}}.`] })
}

const ANGEL = { ...printCard('thune', 'round-angel' as never), zone: 'STACK' }
const ACT = printCard('act', 'round-act' as never)

/**
 * A round of a game that plays itself: their turn with a creature and an attack you block, then yours with a board wipe and
 * your commander. The pauses are those of people: short for a land, longer before a block or a big spell.
 */
export const ROUND: Beat[] = [
  {
    wait: 700,
    log: ['Your opponent draws a card.'],
    act: (g) => {
      recolor(g, 'Forest', 'Island')
      recolor(g, 'Forest', 'Mountain')
      light(g)
      g.turn = 6
      const p = foe(g)
      turnOf(g, p)
      step(g, 'DRAW')
      p.libraryCount--
      p.handCount++
    },
  },
  {
    wait: 1300,
    log: ['Your opponent plays Plains.'],
    act: (g) => {
      const p = foe(g)
      step(g, 'PRECOMBAT_MAIN')
      p.handCount--
      enter(p, { ...named(p, 'Plains'), id: 'round-plains' })
    },
  },
  {
    wait: 1700,
    log: ['Your opponent casts Archangel of Thune.'],
    act: (g) => {
      const p = foe(g)
      tap(p, 'Plains', 'Plains', 'Plains', 'Plains', 'Plains')
      p.handCount--
      g.stack = [ANGEL]
    },
  },
  { wait: 2400, log: ['Archangel of Thune enters the battlefield.'], act: (g) => { g.stack = []; enter(foe(g), ANGEL, true) } },
  {
    wait: 2000,
    log: ['Your opponent attacks you with Ratadrabik of Urborg, Serra Angel and Grizzly Bears.'],
    act: (g) => {
      const p = foe(g)
      step(g, 'DECLARE_ATTACKERS')
      // the other two have vigilance
      named(p, 'Grizzly Bears').permanent!.tapped = true
      g.combat = ['Ratadrabik of Urborg', 'Serra Angel', 'Grizzly Bears'].map((name) => ({
        defenderId: you(g).id, defenderName: you(g).name, attackers: [named(p, name).id], blockers: [], blocked: false,
      })) as unknown as Game['combat']
    },
  },
  {
    wait: 1400,
    act: (g) => step(g, 'DECLARE_BLOCKERS'),
    ask: (g) => select(g, 'Select blockers', { possibleBlockers: you(g).battlefield.filter(creature).map((c) => c.id).join(',') }),
  },
  {
    wait: 2000,
    log: ['Baneslayer Angel blocks Ratadrabik of Urborg.'],
    act: (g) => {
      Object.assign(g.combat[0], { blockers: [named(you(g), 'Baneslayer Angel').id], blocked: true })
    },
  },
  {
    wait: 2000,
    log: ['Baneslayer Angel strikes first: Ratadrabik of Urborg dies and you gain 5 life.'],
    act: (g) => {
      step(g, 'FIRST_COMBAT_DAMAGE')
      const [killed] = g.combat[0].attackers
      g.combat = g.combat.slice(1)
      die(g, (c) => c.id === killed)
      you(g).life += 5
    },
  },
  { wait: 1500, log: ['Serra Angel and Grizzly Bears deal 6 damage to you.'], act: (g) => { step(g, 'COMBAT_DAMAGE'); you(g).life -= 6 } },
  { wait: 1600, act: (g) => { step(g, 'POSTCOMBAT_MAIN'); g.combat = [] } },
  { wait: 1200, log: ['Your turn.'], act: (g) => { turnOf(g, you(g)); step(g, 'UPKEEP') }, ask: askFast },
  {
    wait: 1000,
    log: ['You draw Blasphemous Act.'],
    ask: askFast,
    act: (g) => {
      step(g, 'DRAW')
      you(g).libraryCount--
      you(g).handCount++
      g.hand = [...g.hand, { ...ACT, zone: 'HAND' }]
    },
  },
  { wait: 1300, act: (g) => { step(g, 'PRECOMBAT_MAIN'); light(g, 'Swamp', 'Blasphemous Act') }, ask: askMain },
  {
    wait: 1500,
    log: ['You play Swamp.'],
    ask: askMain,
    act: (g) => {
      const land = g.hand.find((c) => c.name === 'Swamp')!
      g.hand = g.hand.filter((c) => c !== land)
      you(g).handCount--
      enter(you(g), { ...land, playable: false })
      light(g, 'Blasphemous Act')
    },
  },
  {
    wait: 2300,
    log: ['You cast Blasphemous Act.'],
    ask: askFast,
    act: (g) => {
      // {8}{R}, {1} less for each creature: five of them on a table of two, more on a larger one
      const generic = Math.max(0, 8 - creatures(g))
      if (generic >= 2) tap(you(g), 'Sol Ring')
      tap(you(g), 'Mountain', ...Array<string>(generic >= 2 ? generic - 2 : generic).fill('Plains'))
      g.hand = g.hand.filter((c) => c.id !== ACT.id)
      you(g).handCount--
      light(g)
      g.stack = [{ ...ACT, zone: 'STACK' }]
    },
  },
  {
    wait: 2400,
    log: ['Blasphemous Act deals 13 damage to each creature.'],
    ask: askMain,
    act: (g) => {
      g.stack = []
      die(g, creature)
      you(g).graveyard = [...you(g).graveyard, { ...ACT, zone: 'GRAVEYARD' }]
    },
  },
  {
    wait: 3000,
    log: ["You cast Atraxa, Praetors' Voice, your commander."],
    ask: askFast,
    act: (g) => {
      tap(you(g), 'Forest', 'Plains', 'Island', 'Swamp')
      g.stack = you(g).command.map((c) => ({ ...c, zone: 'STACK' }))
      you(g).command = []
    },
  },
  { wait: 2200, log: ["Atraxa, Praetors' Voice enters the battlefield."], act: (g) => { enter(you(g), g.stack[0], true); g.stack = [] }, ask: askMain },
  { wait: 4200, log: ['You end your turn.'], act: (g) => step(g, 'END_TURN'), ask: askFast },
]
