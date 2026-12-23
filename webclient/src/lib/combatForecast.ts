import type { Card, Game } from '../protocol/messages'
import { create } from 'zustand'
import { keywordsOf } from './keywords'

/** the forecast on the table right now, for the small marks on the cards; empty outside declaring blocks */
export const useFate = create<{ fate: Forecast['fate'] }>(() => ({ fate: {} }))

export interface Forecast {
  /** the creatures in combat, by id, and whether each lives through it */
  fate: Record<string, 'dies' | 'survives'>
  /** the damage each player is about to take, by id */
  damage: Record<string, number>
  /** the poison counters creatures with infect give instead, by player id */
  poison: Record<string, number>
}

interface Fighter {
  card: Card
  power: number
  /** damage that still kills it */
  left: number
  dead: boolean
  has: (keyword: string) => boolean
  /** a rule of its own prevents the combat damage it deals */
  harmless: boolean
  /** whether combat damage from this creature reaches it: protection, or a rule of its own that prevents it */
  shrugs: (from: Fighter) => boolean
}

const LETTER: Record<string, string> = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }

function fighter(card: Card): Fighter {
  const words = new Set(keywordsOf(card.rules).map((k) => k.name.toLowerCase()))
  // a standing "Prevent all combat damage that would be dealt to and dealt by Fog Bank", not one for a turn or for others
  const prevents = card.rules
    .map((rule) => rule.replace(/<[^>]+>/g, '').replaceAll(card.name, '{this}').match(/^prevent all (?:combat )?damage that would be dealt (to|by|to and dealt by) (?:\{this\}|this creature)\.?$/i)?.[1].toLowerCase())
    .join()
  const guards = [...words].filter((w) => w.startsWith('protection from ')).join()
  return {
    card,
    power: Math.max(0, Number(card.power) || 0),
    left: (Number(card.toughness) || 0) - (card.permanent?.damage ?? 0),
    dead: false,
    has: (k) => words.has(k),
    harmless: prevents.includes('by'),
    shrugs: (from) => prevents.includes('to') || /everything|creatures/.test(guards) || Object.entries(LETTER).some(([colour, letter]) => guards.includes(colour) && from.card.colors.includes(letter)),
  }
}

/**
 * What the combat on the table does if nothing else happens: the damage steps played out from power, toughness and the
 * keywords that change them (first and double strike, deathtouch, trample, indestructible, protection from a colour). Null when nobody attacks.
 */
// shortcut: protection from other things, prevention by other cards and "whenever blocks" triggers are not read, ask the engine's simulation if players need them
export function forecast(game: Pick<Game, 'combat' | 'players'>): Forecast | null {
  if (!game.combat.some((g) => g.attackers.length)) return null
  const cards = new Map(game.players.flatMap((p) => p.battlefield).map((c) => [c.id, c]))
  const fighters = new Map<string, Fighter>()
  const get = (id: string) => {
    const known = fighters.get(id)
    if (known) return known
    const card = cards.get(id)
    if (!card) return undefined
    const f = fighter(card)
    fighters.set(id, f)
    return f
  }
  const damage: Record<string, number> = {}
  const poison: Record<string, number> = {}
  const early = (f: Fighter) => f.has('first strike') || f.has('double strike')
  const steps = game.combat.map((g) => ({ ...g, a: g.attackers.map(get).filter((f) => !!f), b: g.blockers.map(get).filter((f) => !!f) }))
  for (const first of [true, false]) {
    const strikes = (f: Fighter) => !f.dead && f.power > 0 && !f.harmless && (first ? early(f) : !f.has('first strike') || f.has('double strike'))
    // everyone in a step hits at once: gather, then deal
    const hits: { on: Fighter; from: Fighter; amount: number }[] = []
    for (const g of steps) {
      const player = game.players.some((p) => p.id === g.defenderId)
      for (const a of g.a) {
        if (!strikes(a)) continue
        let rest = a.power
        const facing = g.b.filter((b) => !b.dead)
        const blocked = g.blocked || g.b.length > 0
        facing.forEach((b, i) => {
          const lethal = Math.max(0, a.has('deathtouch') ? Math.min(1, b.left) : b.left)
          const last = i === facing.length - 1 && !(a.has('trample') && player)
          const amount = last ? rest : Math.min(rest, lethal)
          rest -= amount
          if (amount) hits.push({ on: b, from: a, amount })
        })
        const to = a.has('infect') ? poison : damage
        if (player && rest > 0 && (!blocked || a.has('trample'))) to[g.defenderId] = (to[g.defenderId] ?? 0) + rest
      }
      // a blocker of several attackers hits the first of its group; the engine groups each attacker by itself
      for (const b of g.b) if (strikes(b) && g.a[0]) hits.push({ on: g.a[0], from: b, amount: b.power })
    }
    for (const h of hits) {
      if (h.on.shrugs(h.from)) continue
      h.on.left -= h.amount
      if ((h.on.left <= 0 || h.from.has('deathtouch')) && !h.on.has('indestructible')) h.on.dead = true
    }
  }
  return { fate: Object.fromEntries([...fighters].map(([id, f]) => [id, f.dead ? 'dies' : 'survives'])), damage, poison }
}

/** The forecast in one sentence: "You take 3. Bear dies, Wall survives." */
export function forecastLine(game: Pick<Game, 'combat' | 'players'>, f: Forecast): string {
  const parts = game.players.filter((p) => f.damage[p.id]).map((p) => `${p.you ? 'You take' : `${p.name} takes`} ${f.damage[p.id]}${f.damage[p.id] >= p.life ? ', which is lethal' : ''}.`)
  for (const p of game.players) if (f.poison[p.id]) parts.push(`${p.you ? 'You get' : `${p.name} gets`} ${f.poison[p.id]} poison.`)
  const cards = new Map(game.players.flatMap((p) => p.battlefield).map((c) => [c.id, c.name]))
  const fell = Object.entries(f.fate).filter(([, how]) => how === 'dies').map(([id]) => cards.get(id) ?? '')
  const many = fell.length > 3
  // creatures only trade when something blocks: with no block, "nothing dies" says nothing
  const fights = game.combat.some((g) => g.blockers.length)
  if (fell.length) parts.push(many ? `${fell.length} creatures die.` : `${fell.join(' and ')} ${fell.length > 1 ? 'die' : 'dies'}.`)
  else if (fights) parts.push('Every creature survives.')
  return parts.join(' ') || 'No damage gets through.'
}
