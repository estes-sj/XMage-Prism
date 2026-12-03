import type { Card, Game, Player } from '../../protocol/messages'

/**
 * What changed on the table between two updates, as events the animations and sounds play. Worked out per update in
 * the store, before the 140 ms pacing folds several updates into one draw, so nothing is lost on a computer's busy turn.
 */
export type FxEvent =
  /**
   * a spell or ability went on the stack; `fromHand` when it was in this player's hand, else who cast it if known.
   * `was` is the id the card had where it came from: the engine gives a card a new id in each zone
   */
  | { kind: 'cast'; id: string; card: Card; fromHand: boolean; by: string | null; ability: boolean; was: string | null }
  /** a permanent arrived; `from` is the zone it was seen in last, `was` its id there */
  | { kind: 'enter'; id: string; card: Card; playerId: string; from: 'stack' | 'hand' | 'other'; legendary: boolean; was: string | null }
  | { kind: 'leave'; id: string; card: Card; playerId: string; to: 'graveyard' | 'exile' | 'hand' | 'command' | 'other' }
  /** a counter on a permanent (loyalty included) or a player went up or down */
  | { kind: 'counter'; target: string; name: string; delta: number; count: number }
  /** an aura or equipment moved to another permanent, or was attached for the first time */
  | { kind: 'attach'; id: string; card: Card; from: string | null; to: string }
  | { kind: 'life'; playerId: string; delta: number; life: number }
  /** a permanent became tapped */
  | { kind: 'tap'; id: string; playerId: string }
  /** combat damage is being dealt: each attacker and what it hits, in combat order */
  | { kind: 'strike'; first: boolean; hits: { attacker: string; target: string }[]; cards: Record<string, Card> }

const DAMAGE_STEPS = new Set(['FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE'])

export function diffGame(prev: Game | null, next: Game | null): FxEvent[] {
  if (!prev || !next || prev === next) return []
  const out: FxEvent[] = []
  const prevField = battlefieldIndex(prev.players)
  const nextField = battlefieldIndex(next.players)
  const prevStack = new Set(prev.stack.map((c) => c.id))
  // the engine gives a card a new id when it changes zones, so a card that left the hand or the stack in this update is
  // matched by name (each one once): the same id where it kept it, else the first of that name
  const leftHand = gone(prev.hand, next.hand)
  const leftStack = gone(prev.stack, next.stack)

  for (const card of next.stack) {
    if (prevStack.has(card.id)) continue
    const ability = card.ability || !!card.source
    const was = ability ? null : take(leftHand, card)
    const fromHand = was !== null
    // an opponent's spell: the player whose hand shrank cast it
    const by = fromHand ? (next.players.find((p) => p.you)?.id ?? null) : (next.players.find((p) => handShrank(prev, p))?.id ?? null)
    out.push({ kind: 'cast', id: card.id, card, fromHand, by, ability, was })
  }

  for (const [id, { card, player }] of nextField) {
    const before = prevField.get(id)
    if (!before) {
      const onStack = take(leftStack, card)
      const inHand = onStack === null ? take(leftHand, card) : null
      const from = onStack !== null ? 'stack' : inHand !== null ? 'hand' : 'other'
      out.push({ kind: 'enter', id, card, playerId: player.id, from, legendary: card.supertypes.includes('Legendary'), was: onStack ?? inHand })
      continue
    }
    counterChanges(id, before.card.counters, card.counters, out)
    if (card.permanent?.tapped && !before.card.permanent?.tapped) out.push({ kind: 'tap', id, playerId: player.id })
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

/** the cards of `before` that are not in `after`, by name */
function gone(before: Card[], after: Card[]): Map<string, string[]> {
  const ids = new Set(after.map((c) => c.id))
  const out = new Map<string, string[]>()
  for (const c of before) if (!ids.has(c.id)) out.set(c.name, [...(out.get(c.name) ?? []), c.id])
  return out
}

/** the id a card had in the zone it left, used up so two cards of the same name each find their own */
function take(left: Map<string, string[]>, card: Card): string | null {
  const ids = left.get(card.name)
  if (!ids?.length) return null
  const at = ids.indexOf(card.id)
  return ids.splice(at >= 0 ? at : 0, 1)[0]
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
