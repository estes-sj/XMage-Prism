import { create } from 'zustand'
import type { Card, CombatGroup, Game, Player } from '../../protocol/messages'

export interface Hit {
  from: string
  fromPlayer: string
  to: string
  toPlayer: string
  amount: number
  died: boolean
}

export interface Summary {
  hits: Hit[]
  /** what combat did to each player's life */
  lives: { playerId: string; name: string; delta: number; before: number; after: number }[]
}

const strikes = (c: Card, keyword: RegExp) => c.rules.some((r) => keyword.test(r.replace(/<[^>]*>/g, '')))

/** gone, or still shown with lethal damage: the engine can send the damage a moment before the creature leaves */
function dies(after: { card: Card } | null): boolean {
  if (!after) return true
  const c = after.card
  const toughness = Number(c.toughness)
  return toughness > 0 && (c.permanent?.damage ?? 0) >= toughness && !strikes(c, /\bindestructible\b/i)
}

/** whether this creature deals damage in this damage step */
export function hitsNow(c: Card, first: boolean): boolean {
  const early = strikes(c, /\bfirst strike\b/i)
  const double = strikes(c, /\bdouble strike\b/i)
  return first ? early || double : !early || double
}

/**
 * Who hit whom for how much in a combat damage step, from the table before and after it. Damage on a creature that
 * survives is read from the board; what a creature that died took, and damage to players, comes from the dealer's power.
 */
export function combatSummary(prev: Game, next: Game, groups: CombatGroup[]): Summary {
  const find = (g: Game, id: string) => {
    for (const p of g.players) for (const c of p.battlefield) if (c.id === id) return { card: c, player: p }
    return null
  }
  const first = next.step === 'FIRST_COMBAT_DAMAGE'
  const hits: Hit[] = []
  const add = (from: { card: Card; player: Player }, to: string, toPlayer: string, amount: number, died: boolean) => {
    if (amount > 0) hits.push({ from: from.card.name, fromPlayer: from.player.id, to, toPlayer, amount, died })
  }
  const power = (c: Card) => Math.max(0, Number(c.power) || 0)
  for (const g of groups) {
    for (const attackerId of g.attackers) {
      const a = find(prev, attackerId)
      if (!a) continue
      if (!g.blocked) {
        if (!hitsNow(a.card, first)) continue
        const player = next.players.find((p) => p.id === g.defenderId)
        const walker = player ? null : find(prev, g.defenderId)
        if (player) add(a, player.name, player.id, power(a.card), false)
        else if (walker) add(a, walker.card.name, walker.player.id, power(a.card), !find(next, g.defenderId))
        continue
      }
      for (const blockerId of g.blockers) {
        const b = find(prev, blockerId)
        if (!b) continue
        const after = find(next, blockerId)
        if (hitsNow(a.card, first)) {
          const taken = after ? (after.card.permanent?.damage ?? 0) - (b.card.permanent?.damage ?? 0) : power(a.card)
          add(a, b.card.name, b.player.id, taken, dies(after))
        }
        if (hitsNow(b.card, first)) add(b, a.card.name, a.player.id, power(b.card), dies(find(next, attackerId)))
      }
    }
  }
  const lives = next.players.flatMap((p) => {
    const before = prev.players.find((o) => o.id === p.id)
    return before && before.life !== p.life ? [{ playerId: p.id, name: p.name, delta: p.life - before.life, before: before.life, after: p.life }] : []
  })
  return { hits, lives }
}

/** The damage unblocked attackers are about to deal to a player: what is on the way until combat damage is dealt. */
export function incoming(game: Pick<Game, 'combat' | 'step' | 'players'>, playerId: string): number {
  if (!/^(DECLARE_ATTACKERS|DECLARE_BLOCKERS|FIRST_COMBAT_DAMAGE)$/.test(game.step)) return 0
  let sum = 0
  for (const g of game.combat) {
    if (g.defenderId !== playerId || g.blocked) continue
    for (const id of g.attackers) {
      const c = game.players.flatMap((p) => p.battlefield).find((x) => x.id === id)
      const power = Math.max(0, Number(c?.power) || 0)
      if (!c || !power) continue
      const double = strikes(c, /\bdouble strike\b/i)
      const early = strikes(c, /\bfirst strike\b/i)
      // the first damage is dealt already: double strikers have one hit left, first strikers none
      sum += game.step === 'FIRST_COMBAT_DAMAGE' ? (early && !double ? 0 : power) : power * (double ? 2 : 1)
    }
  }
  return sum
}

/** The combat damage summary on screen: it stays until you next answer the engine, unless you pin it. */
export const useCombatSummary = create<{ summary: Summary | null; pinned: boolean; turn: number }>(() => ({ summary: null, pinned: false, turn: 0 }))

/** the blows are landing; a game that has just started has no step yet, whatever the type says */
export const inDamage = (step: string | null | undefined) => !!step?.endsWith('COMBAT_DAMAGE')
