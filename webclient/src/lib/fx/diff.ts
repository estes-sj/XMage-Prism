import type { Card, Game, Player } from '../../protocol/messages'

/**
 * What changed on the table between two updates, as events the animations and sounds play. Worked out per update in
 * the store, before the 140 ms pacing folds several updates into one draw, so nothing is lost on a computer's busy turn.
 */
export type FxEvent =
  /** a spell or ability went on the stack; `fromHand` when it was in this player's hand, else who cast it if known */
  | { kind: 'cast'; id: string; card: Card; fromHand: boolean; by: string | null; ability: boolean }
  /** a permanent arrived; `from` is the zone it was seen in last */
  | { kind: 'enter'; id: string; card: Card; playerId: string; from: 'stack' | 'hand' | 'other'; legendary: boolean }
  | { kind: 'leave'; id: string; card: Card; playerId: string; to: 'graveyard' | 'exile' | 'hand' | 'command' | 'other' }
  /** a counter on a permanent (loyalty included) or a player went up or down */
  | { kind: 'counter'; target: string; name: string; delta: number; count: number }
  /** an aura or equipment moved to another permanent, or was attached for the first time */
  | { kind: 'attach'; id: string; card: Card; from: string | null; to: string }
  | { kind: 'life'; playerId: string; delta: number; life: number }
  /** combat damage is being dealt: each attacker and what it hits, in combat order */
  | { kind: 'strike'; first: boolean; hits: { attacker: string; target: string }[]; cards: Record<string, Card> }

const DAMAGE_STEPS = new Set(['FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE'])

export function diffGame(prev: Game | null, next: Game | null): FxEvent[] {
  if (!prev || !next || prev === next) return []
  const out: FxEvent[] = []
  const prevField = battlefieldIndex(prev.players)
  const nextField = battlefieldIndex(next.players)
  const prevHand = new Set(prev.hand.map((c) => c.id))
  const prevStack = new Set(prev.stack.map((c) => c.id))

  for (const card of next.stack) {
    if (prevStack.has(card.id)) continue
    const fromHand = prevHand.has(card.id)
    // an opponent's spell: the player whose hand shrank cast it
    const by = fromHand ? (next.players.find((p) => p.you)?.id ?? null) : (next.players.find((p) => handShrank(prev, p))?.id ?? null)
    out.push({ kind: 'cast', id: card.id, card, fromHand, by, ability: card.ability || !!card.source })
  }

  for (const [id, { card, player }] of nextField) {
    const before = prevField.get(id)
    if (!before) {
      const from = prevStack.has(id) ? 'stack' : prevHand.has(id) ? 'hand' : 'other'
      out.push({ kind: 'enter', id, card, playerId: player.id, from, legendary: card.supertypes.includes('Legendary') })
      continue
    }
    counterChanges(id, before.card.counters, card.counters, out)
    const was = before.card.permanent?.attachedTo || null
    const now = card.permanent?.attachedTo || null
    if (now && now !== was) out.push({ kind: 'attach', id, card, from: was, to: now })
  }

  for (const [id, { card, player }] of prevField) {
    if (nextField.has(id)) continue
    const owner = next.players.find((p) => p.id === player.id)
    const to = owner?.graveyard.some((c) => c.id === id)
      ? 'graveyard'
      : next.players.some((p) => p.exile.some((c) => c.id === id))
        ? 'exile'
        : next.hand.some((c) => c.id === id)
          ? 'hand'
          : next.players.some((p) => p.command.some((c) => c.id === id))
            ? 'command'
            : 'other'
    out.push({ kind: 'leave', id, card, playerId: player.id, to })
  }

  for (const p of next.players) {
    const before = prev.players.find((o) => o.id === p.id)
    if (!before) continue
    if (p.life !== before.life) out.push({ kind: 'life', playerId: p.id, delta: p.life - before.life, life: p.life })
    counterChanges(p.id, before.counters, p.counters, out)
  }

  if (DAMAGE_STEPS.has(next.step) && (next.step !== prev.step || next.turn !== prev.turn)) {
    // the combat groups of the step before damage: a creature that dies to the damage is gone from the new ones
    const groups = prev.combat.length ? prev.combat : next.combat
    // a blocked attacker hits its first blocker; one whose blockers are all gone deals no damage (barring trample)
    const hits = groups.flatMap((g) => (g.blocked && !g.blockers.length ? [] : g.attackers.map((attacker) => ({ attacker, target: g.blocked ? g.blockers[0] : g.defenderId }))))
    // the attackers as they were, for one that dies to the damage
    const cards = Object.fromEntries(hits.flatMap((h) => (prevField.get(h.attacker) ? [[h.attacker, prevField.get(h.attacker)!.card]] : [])))
    if (hits.length) out.push({ kind: 'strike', first: next.step === 'FIRST_COMBAT_DAMAGE', hits, cards })
  }
  return out
}

function battlefieldIndex(players: Player[]): Map<string, { card: Card; player: Player }> {
  const index = new Map<string, { card: Card; player: Player }>()
  for (const player of players) for (const card of player.battlefield) index.set(card.id, { card, player })
  return index
}

function handShrank(prev: Game, p: Player): boolean {
  const before = prev.players.find((o) => o.id === p.id)
  return !p.you && !!before && p.handCount < before.handCount
}

function counterChanges(target: string, before: Card['counters'], after: Card['counters'], out: FxEvent[]) {
  if (before === after) return
  const names = new Set([...before.map((c) => c.name), ...after.map((c) => c.name)])
  for (const name of names) {
    const was = before.find((c) => c.name === name)?.count ?? 0
    const count = after.find((c) => c.name === name)?.count ?? 0
    if (count !== was) out.push({ kind: 'counter', target, name, delta: count - was, count })
  }
}
