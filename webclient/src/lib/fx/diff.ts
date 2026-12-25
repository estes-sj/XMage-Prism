import { signEvents, type SignEvent } from './signs'
import { begun } from '../matchStory'
import type { Card, Game, Player } from '../../protocol/messages'
import { combatSummary, hitsNow, type Summary } from './combat'

/**
 * What changed on the table between two updates, as events the animations and sounds play. Worked out per update in
 * the store, before the 140 ms pacing folds several updates into one draw, so nothing is lost on a computer's busy turn.
 */
export type FxEvent =
  /**
   * a spell or ability went on the stack; `fromHand` when it was in this player's hand, else who cast it if known.
   * `was` is the id the card had where it came from: the engine gives a card a new id in each zone
   */
  | { kind: 'cast'; id: string; card: Card; fromHand: boolean; by: string | null; ability: boolean; was: string | null; turn: number; copyOf?: string; grave?: string; exile?: string }
  /**
   * a permanent arrived; `from` is the zone it was seen in last, `was` its id there. `grave` is whose graveyard it came
   * back from, `copyOf` the permanent it copies
   */
  | { kind: 'enter'; id: string; card: Card; playerId: string; from: 'stack' | 'hand' | 'other'; legendary: boolean; was: string | null; grave?: string; copyOf?: string }
  /** `sacrificed` when the log says its controller sacrificed it; `cause` what killed it, where the update shows it */
  | { kind: 'leave'; id: string; card: Card; playerId: string; to: LeaveTo; sacrificed?: boolean; cause?: Killer }
  /** a permanent went to another player's battlefield (control changed), keeping its id */
  | { kind: 'control'; id: string; card: Card; from: string; to: string }
  /** a player scried or surveilled (from the game log: a scry changes nothing the table shows) */
  | { kind: 'scry'; playerId: string; count: number; surveil: boolean; /** looked at the top cards by other words than scry */ dig?: boolean }
  /** an emblem, the Ring or a dungeon showed up in a player's command zone (`fresh`), or changed (a tempt, a new room) */
  | { kind: 'command'; playerId: string; card: Card; what: 'ring' | 'dungeon' | 'emblem'; fresh: boolean; room: string | null }
  /** a counter on a permanent (loyalty included) or a player went up or down */
  | { kind: 'counter'; target: string; name: string; delta: number; count: number }
  /** an aura or equipment moved to another permanent, or was attached for the first time */
  | { kind: 'attach'; id: string; card: Card; from: string | null; to: string }
  /** `you` when it is your life; `combat` when it changed in a combat damage step */
  | { kind: 'life'; playerId: string; delta: number; life: number; you: boolean; combat: boolean }
  /** a permanent turned to its other face (transformed, a flip card flipped, or a face-down card turned face up) */
  | { kind: 'transform'; id: string; card: Card; playerId: string }
  /** a player is out while the game goes on: where they placed among `of`, on which turn */
  | { kind: 'out'; playerId: string; name: string; place: number; of: number; turn: number }
  /** the monarch or the initiative went to `to`, from `from` when someone had it */
  | { kind: 'crown'; what: 'monarch' | 'initiative'; from: string | null; to: string }
  /** a commander (`id`, named `name`) dealt `delta` more combat damage to player `to`, `total` in all */
  | { kind: 'cmdDamage'; id: string; name: string; to: string; delta: number; total: number }
  /** cards went from a player's library straight to their graveyard; `surveil` when the log says they surveilled */
  | { kind: 'mill'; playerId: string; cards: Card[]; surveil?: boolean }
  /** cards went from a player's hand to their graveyard; `was` the id it had in your hand */
  | { kind: 'discard'; playerId: string; cards: { card: Card; was: string | null }[] }
  | SignEvent
  /** a player's library was shuffled (from the game log, not the table) */
  | { kind: 'shuffle'; playerId: string }
  /** it became day or night */
  | { kind: 'daynight'; to: 'day' | 'night' }
  /** a permanent became tapped */
  | { kind: 'tap'; id: string; playerId: string }
  /** combat damage is being dealt: each attacker and what it hits, in combat order */
  | { kind: 'strike'; first: boolean; hits: { attacker: string; target: string }[]; cards: Record<string, Card>; how?: Record<string, Keywords>; styles?: Record<string, Style> }
  /** what that damage did, for the summary beside the table */
  | { kind: 'damage'; summary: Summary; turn: number }
  /** a spell was countered (`how` countered) or lost its targets (fizzled): the log says so, the table only shows it gone */
  | { kind: 'countered'; id: string; card: Card; how: 'countered' | 'fizzled' }
  /**
   * a spell or ability resolved without becoming a permanent: what it does picks the look, and its card goes to `to`
   * (the graveyard or exile of `owner`)
   */
  | { kind: 'resolve'; id: string; card: Card; look: Look; mass: boolean; targets: string[]; to: 'graveyard' | 'exile' | 'other'; owner: string | null }
  /** cards drawn: for you the new cards in hand, for others only how many; your opening hand is `deal`t (`redeal` after a mulligan in the same update), and `keep` once you keep it */
  | { kind: 'draw'; playerId: string; ids: string[]; count: number; opening?: 'deal' | 'redeal' | 'keep'; tutor?: boolean }
  /** your hand went back to the library for a mulligan: the ids it had */
  | { kind: 'mulligan'; playerId: string; was: string[] }
  /**
   * mana sources that tapped, each with the symbol it made: the pool's new mana first (pooled), then what the source
   * offers, for mana spent in the same update (a cost paid at once)
   */
  | { kind: 'mana'; playerId: string; pips: { id: string; sym: string; pooled: boolean }[] }
  /** your permanents that untapped in your untap step */
  | { kind: 'untap'; playerId: string; ids: string[] }
  /** creatures declared as attackers, each with what it attacks; `total` counts all the attackers on each defender now */
  | { kind: 'attack'; attackers: { id: string; defender: string }[]; total: Record<string, number> }
  /** creatures declared as blockers, each with the attacker it blocks */
  | { kind: 'block'; blockers: { id: string; attacker: string }[] }
  /** a creature that should have died to a destroy spell or lethal damage stayed: it is indestructible */
  | { kind: 'hold'; ids: string[] }
  /** creatures whose summoning sickness ended */
  | { kind: 'wake'; ids: string[] }
  /** creatures that grew, or shrank below what is printed on them, by this much power and toughness together */
  | { kind: 'size'; changes: { id: string; delta: number }[] }
  /** permanents that stayed tapped through their controller's untap step */
  | { kind: 'frost'; ids: string[] }
  /** the player who just had a turn takes another */
  | { kind: 'extraTurn'; playerId: string }
  /** many permanents left at once (a board wipe): one event, so a full board still plays */
  /** a vehicle became a creature, crewed by those that tapped for it in this update */
  | { kind: 'crew'; id: string; by: string[] }
  /** a planeswalker spent six loyalty or more on an ability: its ultimate. It may be gone with it */
  | { kind: 'ultimate'; id: string; card: Card }
  /** these permanents and players got more of their counters from a proliferate */
  | { kind: 'proliferate'; ids: string[] }
  /** a storm spell copies itself this many times (from the game log) */
  | { kind: 'storm'; name: string; copies: number }
  /** a card was stationed: its charge went `from` to `to` on the way to `goal`; `ready` when that reached it */
  | { kind: 'station'; id: string; by: string[]; from: number; to: number; goal: number; ready: boolean }
  /** cards exiled off a library by cascade, in order: the last one is the spell found */
  | { kind: 'cascade'; playerId: string; cards: Card[] }
  /** a player lost by something other than life, as the log tells it */
  | { kind: 'lost'; playerId: string; how: 'poison' | 'decked' }
  /** `as` the way it goes, by the spell behind it */
  | { kind: 'wipe'; cards: Left[]; as?: WipeAs }
  /** many tokens arrived at once */
  | { kind: 'tokens'; cards: { id: string; card: Card; playerId: string }[] }

/** what an attacker's keywords do as it hits: `trample` the player it breaks through to, `lifelink` who gains the life */
export interface Keywords {
  first?: boolean
  deathtouch?: boolean
  trample?: string
  lifelink?: string
}

/** the shape damage takes: lightning, or the way of the spell's colour */
export type Element = 'bolt' | 'fire' | 'ice' | 'thorns' | 'shadow' | 'light'
/** how a wipe goes over the table: a wall of fire, a flood, judgement from above or a hole in the middle */
export type WipeAs = 'fire' | 'ice' | 'light' | 'void'
/** what killed a permanent, for the way it dies */
export type Killer = 'blade' | 'touch' | Exclude<Element, 'bolt'>

const BY_COLOR: Record<string, Element> = { R: 'fire', U: 'ice', G: 'thorns', B: 'shadow', W: 'light' }
const LETTERS: Record<string, string> = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }
/** the first colour of a spell, or of what an ability came from */
const colorOf = (card: Card) => {
  const c = card.colors?.[0] ?? card.source?.colors?.[0]
  return c ? (LETTERS[c.toLowerCase()] ?? c) : null
}

/** damage looks like its name when that says so (Lightning Bolt, Fireball, Frost Bite), else like its colour */
export function elementOf(card: Card): Element {
  const name = card.name.toLowerCase()
  if (/lightning|\bbolt|shock|thunder|spark|storm/.test(name)) return 'bolt'
  if (/fire|flame|burn|blaze|lava|magma|inferno/.test(name)) return 'fire'
  if (/frost|\bice|icy|snow|freez/.test(name)) return 'ice'
  return BY_COLOR[colorOf(card) ?? ''] ?? 'bolt'
}

/** how a wipe goes: a bounce is a flood and an exile a hole in the middle, the rest by colour; combat has no spell behind it */
function wipeAs(cards: Left[], by: { card: Card } | undefined): WipeAs | undefined {
  if (!by) return undefined
  const most = (to: LeaveTo) => cards.filter((c) => c.to === to).length * 2 > cards.length
  if (most('hand')) return 'ice'
  if (most('exile')) return 'void'
  return ({ R: 'fire', U: 'ice', W: 'light', G: 'fire' } as const)[colorOf(by.card) as 'R'] ?? 'void'
}

/** how an attacker comes in, by the keyword that shows most */
export type Style = 'flying' | 'haste' | 'double' | 'sneak'

function styleOf(c: Card): Style | null {
  if (hasKeyword(c, 'double strike')) return 'double'
  if (/can't be blocked/i.test(c.rules.join()) || ['shadow', 'fear', 'intimidate', 'skulk', 'horsemanship'].some((k) => hasKeyword(c, k))) return 'sneak'
  if (hasKeyword(c, 'haste') && c.permanent?.summoningSick) return 'haste'
  return hasKeyword(c, 'flying') ? 'flying' : null
}

export type LeaveTo = 'graveyard' | 'exile' | 'hand' | 'command' | 'library' | 'other'
export interface Left {
  id: string
  card: Card
  playerId: string
  to: LeaveTo
}

/** this many permanents leaving (or tokens arriving) in one update is a wipe (a swarm), played as one */
export const WIPE_AT = 4
/** in a combat damage step the dead fall one by one after the strikes, unless there are this many */
const COMBAT_WIPE_AT = 12

/** loyalty spent at once that makes an ability an ultimate */
const ULTIMATE_AT = 6

const DAMAGE_STEPS = new Set(['FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE'])
const EARLY_STEPS = new Set(['UNTAP', 'UPKEEP', 'DRAW'])

/** the ways to lose that the life total does not show, by the engine's words for them */
const LOST = [['poison', '10 or more poison counters'], ['decked', 'drawing from an empty library']] as const

type Resolved = Extract<FxEvent, { kind: 'resolve' }>
/** the spell that resolved last, kept with the state it led to: what it kills may only leave the table with the next update or two */
const resolved = new WeakMap<Game, { spell: Resolved; at: number }>()
const RESOLVED_MS = 1500

export function diffGame(prev: Game | null, next: Game | null, log: string[] = []): FxEvent[] {
  if (!prev || !next) return []
  // the line may come with a table that has not changed, and who won is told after it
  const last = log.slice(-5).map((l) => l.replace(/<[^>]*>/g, ''))
  const lost: FxEvent[] = next.players.flatMap((p) => LOST.flatMap(([how, words]) => (last.some((l) => l.startsWith(`${p.name} lost the game due`) && l.includes(words)) ? [{ kind: 'lost', playerId: p.id, how } as const] : [])))
  if (prev === next) return lost
  const out: FxEvent[] = lost
  const prevField = battlefieldIndex(prev.players)
  const nextField = battlefieldIndex(next.players)
  const prevStack = new Set(prev.stack.map((c) => c.id))
  // the engine gives a card a new id when it changes zones, so a card that left the hand or the stack in this update is
  // matched by name (each one once): the same id where it kept it, else the first of that name
  const leftHand = gone(prev.hand, next.hand)
  const leftStack = gone(prev.stack, next.stack)
  const leftGraves = next.players.map((p) => ({ id: p.id, cards: gone(prev.players.find((o) => o.id === p.id)?.graveyard ?? [], p.graveyard) }))

  for (const card of next.stack) {
    if (prevStack.has(card.id)) continue
    const ability = card.ability || !!card.source
    const was = ability ? null : take(leftHand, card)
    const fromHand = was !== null
    const by = fromHand ? (next.players.find((p) => p.you)?.id ?? null) : casterOf(prev, next, card)
    // a copy of a spell: one by that name was there, and the card came from nowhere
    const twin = ability || fromHand ? undefined : prev.stack.find((c) => c.name === card.name && !c.ability)
    const copied = twin && !next.players.some((p) => handShrank(prev, p)) && !leftGraves.some((g) => g.cards.has(card.name))
    // cast out of a graveyard: whose it was
    const grave = ability || fromHand || copied ? undefined : leftGraves.find((g) => take(g.cards, card) !== null)?.id
    // or out of exile, by the card's own number, which it keeps
    const exile = ability || fromHand || copied || grave ? undefined : prev.players.find((p) => p.exile.some((c) => (c.id === card.id || c.name === card.name) && !next.players.some((o) => o.exile.some((x) => x.id === c.id))))?.id
    out.push({ kind: 'cast', id: card.id, card, fromHand, by, ability, was, turn: next.turn, ...(copied && { copyOf: twin.id }), ...(grave && { grave }), ...(exile && { exile }) })
  }

  const nextStack = new Set(next.stack.map((c) => c.id))
  const stopped = new Set<string>()
  for (const card of prev.stack) {
    const how = nextStack.has(card.id) ? null : counteredHow(card.name, log)
    if (!how) continue
    stopped.add(card.id)
    out.push({ kind: 'countered', id: card.id, card, how })
  }

  for (const [id, { card, player }] of nextField) {
    const before = prevField.get(id)
    if (!before) {
      const onStack = take(leftStack, card)
      const inHand = onStack === null ? take(leftHand, card) : null
      const grave = onStack === null && inHand === null && !card.token ? leftGraves.find((g) => take(g.cards, card) !== null)?.id : undefined
      const twin = card.permanent?.copy ? [...prevField.values()].find((o) => o.card.name === card.name)?.card.id : undefined
      const from = onStack !== null ? 'stack' : inHand !== null ? 'hand' : 'other'
      out.push({ kind: 'enter', id, card, playerId: player.id, from, legendary: card.supertypes.includes('Legendary'), was: onStack ?? inHand, ...(grave && { grave }), ...(twin && { copyOf: twin }) })
      continue
    }
    if (before.player.id !== player.id) out.push({ kind: 'control', id, card, from: before.player.id, to: player.id })
    counterChanges(id, before.card.counters, card.counters, out)
    if (card.permanent?.tapped && !before.card.permanent?.tapped) out.push({ kind: 'tap', id, playerId: player.id })
    const was = before.card.permanent?.attachedTo || null
    const now = card.permanent?.attachedTo || null
    if (now && now !== was) out.push({ kind: 'attach', id, card, from: was, to: now })
    const face = (c: Card) => `${!!c.permanent?.transformed}${!!c.permanent?.flipped}`
    if (card.subtypes.includes('Vehicle') && card.types.includes('Creature') && !before.card.types.includes('Creature'))
      out.push({ kind: 'crew', id, by: player.battlefield.filter((c) => c.id !== id && c.permanent?.tapped && prevField.get(c.id)?.card.permanent?.tapped === false).map((c) => c.id) })
    const charge = [countOf(before.card, 'charge'), countOf(card, 'charge')]
    const goals = charge[1] > charge[0] ? card.rules.flatMap((r) => [...r.matchAll(/\bSTATION (\d+)\+/g)].map((m) => Number(m[1]))).sort((a, b) => a - b) : []
    const goal = goals.find((n) => n > charge[0])
    // charged past its last level there is nothing left to show
    if (goal) out.push({ kind: 'station', id, by: player.battlefield.filter((c) => c.id !== id && c.permanent?.tapped && prevField.get(c.id)?.card.permanent?.tapped === false).map((c) => c.id), from: charge[0], to: charge[1], goal, ready: charge[1] >= goal })
    if (face(card) !== face(before.card) || (before.card.faceDown && !card.faceDown)) out.push({ kind: 'transform', id, card, playerId: player.id })
  }

  for (const [id, { card }] of prevField) {
    if (!card.types.includes('Planeswalker')) continue
    const spent = countOf(card, 'loyalty') - countOf(nextField.get(id)?.card, 'loyalty')
    if (spent >= ULTIMATE_AT && next.stack.some((c) => c.source?.id === id)) out.push({ kind: 'ultimate', id, card })
  }

  // what is left of the stack's leavers did not become a permanent: it resolved (unless taken back by Undo, to the hand)
  const backInHand = gone(next.hand, prev.hand)
  for (const card of prev.stack) {
    if (nextStack.has(card.id) || stopped.has(card.id) || !leftStack.get(card.name)?.includes(card.id) || backInHand.has(card.name)) continue
    const grew = (zone: 'graveyard' | 'exile') => next.players.find((p) => p[zone].length > (prev.players.find((o) => o.id === p.id)?.[zone].length ?? 0) && p[zone].some((c) => c.name === card.name))
    const grave = card.ability ? undefined : grew('graveyard')
    const exile = grave || card.ability ? undefined : grew('exile')
    const { look, mass } = resolveLook(card)
    out.push({ kind: 'resolve', id: card.id, card, look, mass, targets: card.targets ?? [], to: grave ? 'graveyard' : exile ? 'exile' : 'other', owner: (grave ?? exile)?.id ?? null })
  }

  const kept = resolved.get(prev)
  const carried = kept && performance.now() - kept.at < RESOLVED_MS ? kept.spell : undefined
  const latest = out.find((e): e is Resolved => e.kind === 'resolve' && !e.card.ability)
  if (latest) resolved.set(next, { spell: latest, at: performance.now() })
  else if (kept && carried) resolved.set(next, kept)

  // your hand gives a card a new id too: a card new in it by the same name went back to it
  const newInHand = gone(next.hand, prev.hand)
  for (const [id, { card, player }] of prevField) {
    if (nextField.has(id)) continue
    const owner = next.players.find((p) => p.id === player.id)
    const to = owner?.graveyard.some((c) => c.id === id)
      ? 'graveyard'
      : next.players.some((p) => p.exile.some((c) => c.id === id))
        ? 'exile'
        : next.hand.some((c) => c.id === id) || take(newInHand, card) !== null
          ? 'hand'
          : next.players.some((p) => p.command.some((c) => c.id === id))
            ? 'command'
            : // an opponent's hand is only a count: a card gone while it grew went back to it (tokens just cease)
              !card.token && owner && !owner.you && owner.handCount > player.handCount
              ? 'hand'
              : !card.token && owner && owner.libraryCount > player.libraryCount
                ? 'library'
                : 'other'
    const sacrificed = to === 'graveyard' && said(log, player.name, ` sacrificed ${card.name}`)
    const cause = to === 'graveyard' && !sacrificed ? causeOf(id, card, prev, next, prevField, carried ? [...out, carried] : out) : undefined
    out.push({ kind: 'leave', id, card, playerId: player.id, to, ...(sacrificed && { sacrificed }), ...(cause && { cause }) })
  }

  for (const p of next.players) {
    const before = prev.players.find((o) => o.id === p.id)
    if (!before) continue
    if (p.life !== before.life && begun(prev)) out.push({ kind: 'life', playerId: p.id, delta: p.life - before.life, life: p.life, you: !!p.you, combat: DAMAGE_STEPS.has(next.step) })
    counterChanges(p.id, before.counters, p.counters, out)
    const fled = p.exile.filter((c) => !before.exile.some((o) => o.id === c.id) && !prevField.has(c.id))
    if (fled.length && before.libraryCount - p.libraryCount >= fled.length && [...prev.stack, ...next.stack].some((c) => (c.ability || c.source) && /\b(cascade|discover)/i.test([...c.rules, c.abilityRule ?? ''].join()))) out.push({ kind: 'cascade', playerId: p.id, cards: fled })
    // cards left the library and the hand grew (or a hidden hand did): a draw
    const taken = Math.max(0, before.libraryCount - p.libraryCount)
    // before the first turn (no one's turn yet) cards that leave your hand go back for a mulligan, and new ones are
    // dealt, with the library as big as before when both happen in one update
    const opening = p.you && !next.players.some((o) => o.id === next.activePlayerId)
    const had = new Set(prev.hand.map((c) => c.id))
    const dealt = p.you && (taken || opening) ? next.hand.filter((c) => !had.has(c.id)).map((c) => c.id) : []
    const gone = opening ? prev.hand.filter((c) => !next.hand.some((n) => n.id === c.id)).map((c) => c.id) : []
    // a mulligan sends all of them back, also one that is dealt again
    const redealt = gone.length > 0 && dealt.length > 0
    const back = redealt ? prev.hand.map((c) => c.id) : gone
    const ids = redealt ? next.hand.map((c) => c.id) : dealt
    const count = p.you ? ids.length : Math.min(taken, p.handCount - before.handCount)
    if (back.length) out.push({ kind: 'mulligan', playerId: p.id, was: back })
    // a card searched for and put in the hand left the library too
    const tutor = !opening && said(log, p.name, ' searches ')
    if (count > 0) out.push({ kind: 'draw', playerId: p.id, ids, count, ...(opening && { opening: back.length ? 'redeal' : 'deal' }), ...(tutor && { tutor }) })

    // emblems, the Ring and dungeons have no card behind them (no types), unlike a commander
    for (const c of p.command) {
      if (c.types.length || c.commanderInfo) continue
      const was = before.command.find((o) => o.id === c.id)
      if (was && was.rules.join() === c.rules.join()) continue
      const what = c.name === 'The Ring' ? 'ring' : DUNGEONS.has(c.name) ? 'dungeon' : 'emblem'
      const room = /Currently in ([^)<]+)/.exec(c.rules[0] ?? '')?.[1]?.trim() ?? null
      out.push({ kind: 'command', playerId: p.id, card: c, what, fresh: !was, room })
    }

    // cards new in the graveyard that were not on the battlefield or the stack: from the hand (what is left of the
    // hand's leavers, by name) a discard, else from the library (what it lost beyond the draw) milled
    const known = new Set(before.graveyard.map((c) => c.id))
    const fresh = p.graveyard.filter((c) => !known.has(c.id) && !prevField.has(c.id) && take(leftStack, c) === null)
    if (!fresh.length) continue
    const discarded: { card: Card; was: string | null }[] = p.you ? fresh.flatMap((card) => { const was = take(leftHand, card); return was ? [{ card, was }] : [] }) : []
    const rest = fresh.filter((c) => !discarded.some((d) => d.card === c))
    const milled = rest.slice(0, Math.max(0, taken - Math.max(0, count)))
    const surveil = said(log, p.name, ' surveils ')
    if (milled.length) out.push({ kind: 'mill', playerId: p.id, cards: milled, ...(surveil && { surveil }) })
    if (!p.you) discarded.push(...rest.slice(milled.length, milled.length + Math.max(0, before.handCount - p.handCount)).map((card) => ({ card, was: null })))
    if (discarded.length) out.push({ kind: 'discard', playerId: p.id, cards: discarded })
  }

  // a player out with two or more still playing (the last one out ends the game, which plays its own ending); not you,
  // whose game ends here
  const playing = next.players.filter((p) => !p.left).length
  if (playing >= 2)
    for (const p of next.players)
      if (p.left && !p.you && prev.players.some((o) => o.id === p.id && !o.left)) out.push({ kind: 'out', playerId: p.id, name: p.name, place: playing + 1, of: next.players.length, turn: next.turn })

  for (const what of ['monarch', 'initiative'] as const) {
    const was = prev.players.find((p) => p[what])?.id ?? null
    const now = next.players.find((p) => p[what])?.id ?? null
    if (now && now !== was) out.push({ kind: 'crown', what, from: was, to: now })
  }
  // something that proliferates left the stack as these counters went up
  if (prev.stack.some((c) => !nextStack.has(c.id) && !stopped.has(c.id) && /\bproliferate\b/i.test([...c.rules, c.abilityRule ?? ''].join(' ')))) {
    const ids = [...new Set(out.flatMap((e) => (e.kind === 'counter' && e.delta > 0 ? [e.target] : [])))]
    if (ids.length) out.push({ kind: 'proliferate', ids })
  }

  if (next.dayNight && next.dayNight !== prev.dayNight) out.push({ kind: 'daynight', to: next.dayNight })
  // only a commander that was already out: one cast again comes back from the stack (or a hand) with all it has dealt
  const before = commanderDamage(prev)
  const wasOut = new Set([...before.values()].map((d) => d.at))
  for (const p of prev.players) for (const c of [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile]) if (c.commanderInfo) wasOut.add(`${p.id}|${c.name}`)
  for (const [key, { card, victim, total, at }] of commanderDamage(next)) {
    const delta = total - (before.get(key)?.total ?? 0)
    const to = next.players.find((p) => p.name === victim)
    if (delta > 0 && to && wasOut.has(at)) out.push({ kind: 'cmdDamage', id: card.id, name: card.name, to: to.id, delta, total })
  }

  out.push(...signEvents(prev, next, out, leftGraves, stopped, log))
  manaEvents(prev, next, prevField, out)
  creatureEvents(prev, next, prevField, nextField, stopped, out)

  // your untap step: what untapped
  const me = next.players.find((p) => p.you)
  // (the first update of your turn can already be past the untap step when its stops are off)
  if (me && next.activePlayerId === me.id && (EARLY_STEPS.has(next.step) || prev.activePlayerId !== me.id)) {
    const ids = me.battlefield.filter((c) => !c.permanent?.tapped && prevField.get(c.id)?.card.permanent?.tapped).map((c) => c.id)
    if (ids.length) out.push({ kind: 'untap', playerId: me.id, ids })
  }

  // attackers and blockers as they are declared (one click at a time, or all at once for a computer)
  const attacking = new Set(prev.turn === next.turn ? prev.combat.flatMap((g) => g.attackers) : [])
  const attackers = next.combat.flatMap((g) => g.attackers.filter((id) => !attacking.has(id)).map((id) => ({ id, defender: g.defenderId })))
  if (attackers.length) {
    const total: Record<string, number> = {}
    for (const g of next.combat) total[g.defenderId] = (total[g.defenderId] ?? 0) + g.attackers.length
    out.push({ kind: 'attack', attackers, total })
  }
  const blocking = new Set(prev.turn === next.turn ? prev.combat.flatMap((g) => g.blockers) : [])
  const blockers = next.combat.flatMap((g) => g.blockers.filter((id) => !blocking.has(id)).map((id) => ({ id, attacker: g.attackers[0] })))
  if (blockers.length) out.push({ kind: 'block', blockers })

  if (DAMAGE_STEPS.has(next.step) && (next.step !== prev.step || next.turn !== prev.turn)) {
    // the combat groups of the step before damage: a creature that dies to the damage is gone from the new ones
    const groups = prev.combat.length ? prev.combat : next.combat
    // a blocked attacker hits its first blocker; one whose blockers are all gone deals no damage (barring trample)
    // only those that deal damage in this step strike: a first striker in the first step, the others in the second
    const first = next.step === 'FIRST_COMBAT_DAMAGE'
    const striking = (id: string) => {
      const c = prevField.get(id)?.card
      return !c || hitsNow(c, first)
    }
    const hits = groups.flatMap((g) => (g.blocked && !g.blockers.length ? [] : g.attackers.filter(striking).map((attacker) => ({ attacker, target: g.blocked ? g.blockers[0] : g.defenderId }))))
    // the attackers as they were, for one that dies to the damage
    const cards = Object.fromEntries(hits.flatMap((h) => (prevField.get(h.attacker) ? [[h.attacker, prevField.get(h.attacker)!.card]] : [])))
    if (hits.length) {
      const how: Record<string, Keywords> = {}
      for (const { attacker } of hits) {
        const was = prevField.get(attacker)
        if (!was) continue
        const g = groups.find((x) => x.attackers.includes(attacker))!
        const hurt = next.players.some((p) => p.id === g.defenderId && p.life < (prev.players.find((o) => o.id === p.id)?.life ?? 0))
        const k: Keywords = {
          ...(first && { first: true }),
          ...(g.blocked && hasKeyword(was.card, 'deathtouch') && { deathtouch: true }),
          ...(g.blocked && hurt && hasKeyword(was.card, 'trample') && { trample: g.defenderId }),
          ...(hasKeyword(was.card, 'lifelink') && { lifelink: was.player.id }),
        }
        if (Object.keys(k).length) how[attacker] = k
      }
      const styles = Object.fromEntries(hits.flatMap(({ attacker }) => (cards[attacker] && styleOf(cards[attacker]) ? [[attacker, styleOf(cards[attacker])!]] : [])))
      out.push({ kind: 'strike', first, hits, cards, ...(Object.keys(how).length && { how }), ...(Object.keys(styles).length && { styles }) })
      out.push({ kind: 'damage', summary: combatSummary(prev, next, groups), turn: next.turn })
    }
  }
  return aggregate(out, carried)
}

/** what killed a permanent: combat (deathtouch leaves its own mark), or a spell of this update that burns or destroys */
function causeOf(id: string, card: Card, prev: Game, next: Game, prevField: ReturnType<typeof battlefieldIndex>, out: FxEvent[]): Killer | undefined {
  const foes = DAMAGE_STEPS.has(next.step) ? prev.combat.flatMap((g) => (g.attackers.includes(id) ? g.blockers : g.blockers.includes(id) ? g.attackers : [])) : []
  if (foes.length) return foes.some((f) => prevField.get(f) && hasKeyword(prevField.get(f)!.card, 'deathtouch')) ? 'touch' : 'blade'
  const spell = out.find((e): e is Extract<FxEvent, { kind: 'resolve' }> => e.kind === 'resolve' && (e.targets.includes(id) || e.mass))
  if (spell?.look === 'damage') return elementOf(spell.card) === 'bolt' ? 'fire' : (elementOf(spell.card) as Killer)
  if (spell?.look === 'destroy' || spell?.look === 'fight') return 'blade'
  // shrunk away: -1/-1 effects take its toughness and nothing else touched it
  return spell && card.types.includes('Creature') && /-\d+\/-\d+|-x\/-x/i.test(spell.card.rules.join()) ? 'touch' : undefined
}

/** a keyword of its own in the card's rules ("Trample", "First strike, lifelink"), not one it only mentions */
export const hasKeyword = (c: Card, word: string) =>
  c.rules.some((r) => r.replace(/<[^>]*>|\([^)]*\)/g, '').split(',').some((x) => x.trim().replace(/\.$/, '').toLowerCase() === word))

const size = (power?: string | null, toughness?: string | null) => (/^-?\d+$/.test(power ?? '') && /^-?\d+$/.test(toughness ?? '') ? Number(power) + Number(toughness) : null)

/** what happened to permanents that stayed: held against death, woke, grew or shrank, did not untap; and an extra turn */
function creatureEvents(prev: Game, next: Game, prevField: ReturnType<typeof battlefieldIndex>, nextField: ReturnType<typeof battlefieldIndex>, stopped: Set<string>, out: FxEvent[]) {
  const hold: string[] = []
  const wake: string[] = []
  const frost: string[] = []
  const changes: { id: string; delta: number }[] = []
  const destroys = out.filter((e): e is Extract<FxEvent, { kind: 'resolve' }> => e.kind === 'resolve' && e.look === 'destroy' && !stopped.has(e.id))
  // the update that takes the active player out of the untap step: what is still tapped was not allowed to untap
  const untapped = next.step !== 'UNTAP' && (prev.turn !== next.turn || prev.step === 'UNTAP')
  for (const [id, { card, player }] of nextField) {
    const was = prevField.get(id)?.card
    if (!was) continue
    const p = card.permanent
    const before = was.permanent
    if (untapped && player.id === next.activePlayerId && p?.tapped && before?.tapped) frost.push(id)
    if (!card.types.includes('Creature')) continue
    if (before?.summoningSick && p && !p.summoningSick) wake.push(id)
    const tough = Number(card.toughness)
    const lethal = tough > 0 && (p?.damage ?? 0) >= tough && (before?.damage ?? 0) < tough
    if ((lethal || destroys.some((d) => d.targets.includes(id) || (d.mass && /creature|permanent/i.test(d.card.rules.join())))) && hasKeyword(card, 'indestructible')) hold.push(id)
    const now = size(card.power, card.toughness)
    const then = size(was.power, was.toughness)
    if (now === null || then === null || now === then || card.name !== was.name) continue
    const printed = size(p?.printedPower, p?.printedToughness)
    // a pump that wears off is no news; smaller than printed is
    if (now > then || (printed !== null && now < printed)) changes.push({ id, delta: now - then })
  }
  if (hold.length) out.push({ kind: 'hold', ids: hold })
  if (wake.length) out.push({ kind: 'wake', ids: wake })
  if (changes.length) out.push({ kind: 'size', changes })
  if (frost.length) out.push({ kind: 'frost', ids: frost })
  if (next.turn === prev.turn + 1 && next.activePlayerId === prev.activePlayerId && next.players.filter((p) => !p.left).length > 1) out.push({ kind: 'extraTurn', playerId: next.activePlayerId })
}

/** many leaving or many tokens arriving become one event each, which plays even on a full board */
function aggregate(out: FxEvent[], carried?: Resolved): FxEvent[] {
  const strike = out.some((e) => e.kind === 'strike')
  const leaves = out.filter((e): e is Extract<FxEvent, { kind: 'leave' }> => e.kind === 'leave')
  const tokens = out.filter((e): e is Extract<FxEvent, { kind: 'enter' }> => e.kind === 'enter' && e.card.token)
  const wipe = leaves.length >= (strike ? COMBAT_WIPE_AT : WIPE_AT)
  const swarm = tokens.length >= WIPE_AT
  if (!wipe && !swarm) return out
  const kept = out.filter((e) => !(wipe && e.kind === 'leave') && !(swarm && e.kind === 'enter' && e.card.token))
  if (wipe) {
    const cards = leaves.map(({ id, card, playerId, to }) => ({ id, card, playerId, to }))
    const as = strike ? undefined : wipeAs(cards, out.find((e): e is Resolved => e.kind === 'resolve') ?? (carried?.mass ? carried : undefined))
    kept.push({ kind: 'wipe', cards, ...(as && { as }) })
  }
  if (swarm) kept.push({ kind: 'tokens', cards: tokens.map(({ id, card, playerId }) => ({ id, card, playerId })) })
  return kept
}

/**
 * Who put this on the stack, which the engine's view does not say: an ability belongs to whoever has its source, a
 * spell to the player whose hand shrank, anything else to the player who had priority just before.
 * shortcut: a guess; send the controller from the gateway if it is ever wrong enough to matter.
 */
export function casterOf(prev: Game, next: Game, card: Card): string | null {
  const source = card.source?.id
  const holds = (p: Player) => !!source && [p.battlefield, p.graveyard, p.exile, p.command].some((zone) => zone.some((c) => c.id === source))
  const by = next.players.find(holds) ?? next.players.find((p) => handShrank(prev, p)) ?? prev.players.find((p) => p.name === prev.priorityPlayerName)
  return by?.id ?? null
}

const DUNGEONS = new Set(['Tomb of Annihilation', 'Undercity', 'Lost Mine of Phandelver', 'Dungeon of the Mad Mage'])

/** one of the last few lines of the log (tags stripped) has this player doing this: "Ann sacrificed Bear" */
function said(log: string[], who: string, what: string): boolean {
  return log.slice(-4).some((line) => line.replace(/<[^>]*>/g, '').includes(`${who}${what}`))
}

/** a log line where a player scried or surveilled, else null */
export function scryLine(line: string, players: Pick<Player, 'id' | 'name'>[]): Extract<FxEvent, { kind: 'scry' }> | null {
  const m = /(scries|surveils) (\d+)/.exec(line.replace(/<[^>]*>/g, ''))
  const p = m && players.find((o) => line.replace(/<[^>]*>/g, '').startsWith(`${o.name} ${m[1]}`))
  return m && p ? { kind: 'scry', playerId: p.id, count: Number(m[2]), surveil: m[1] === 'surveils' } : null
}

/**
 * A log line that puts a looked-at card back on or under its library, else null. A scry writes such lines too, so
 * `scried` is the source of the last one ("(source: ...)" of its line).
 */
export function digLine(line: string, players: Pick<Player, 'id' | 'name'>[], scried: string | null): Extract<FxEvent, { kind: 'scry' }> | null {
  const text = line.replace(/<[^>]*>/g, '')
  const m = / puts .+ from library to the (?:top|bottom) of their library( \(source: .+\))?$/.exec(text)
  const p = m && m[1] && m[1].trim() !== scried && players.find((o) => text.startsWith(`${o.name} puts `))
  return p ? { kind: 'scry', playerId: p.id, count: 3, surveil: false, dig: true } : null
}

/** a log line where a storm spell is copied, else null */
export function stormLine(line: string): Extract<FxEvent, { kind: 'storm' }> | null {
  const m = /^Storm: (.+?)(?: \[\w+\])? will be copied (\d+) time/.exec(line.replace(/<[^>]*>/g, ''))
  return m && { kind: 'storm', name: m[1], copies: Number(m[2]) }
}

/** one of the last lines of the log says this spell was countered or fizzled */
export const wasCountered = (name: string, log: string[]) => counteredHow(name, log) !== null

/** whether the last lines of the log say this spell was countered, or fizzled for want of its targets */
export function counteredHow(name: string, log: string[]): 'countered' | 'fizzled' | null {
  if (!name) return null
  // newest first: an older line about another copy of the spell must not decide
  for (const line of log.slice(-6).reverse()) {
    const text = line.replace(/<[^>]*>/g, '')
    const at = text.indexOf(name)
    const m = at >= 0 ? /^[^.]{0,12}(is countered by|has been fizzled)/.exec(text.slice(at + name.length)) : null
    if (m) return m[1] === 'has been fizzled' ? 'fizzled' : 'countered'
  }
  return null
}

/** how a resolving spell or ability looks, by what its text says it does */
export type Look = 'wheel' | 'fight' | 'damage' | 'destroy' | 'exile' | 'bounce' | 'counter' | 'draw' | 'pump' | 'gain' | 'tutor' | 'flare'

const LOOKS: [Look, RegExp][] = [
  ['wheel', /each player[^.]*(discards (their|his or her) hand|shuffles (their|his or her) hand)[^.]*,? then draws/],
  ['fight', /\bfights? (target|another target|up to one)|\bfight each other\b/],
  ['counter', /\bcounter target\b/],
  ['damage', /\bdeals? (\d+|x|that much|damage equal)[^.]*damage|\bdeals? damage\b/],
  ['destroy', /\bdestroy (target|all|each|up to)\b/],
  ['exile', /\bexile (target|all|each|up to)\b/],
  ['bounce', /\breturn[^.]*to (its|their) owner'?s'? hands?/],
  ['tutor', /\bsearch(es)? (your|their|target player's) library\b/],
  ['draw', /\bdraws? (a|an|one|two|three|four|five|x|\d+|that many) cards?\b/],
  ['gain', /\bgains? (\d+|x|that much) life\b/],
  ['pump', /\+\d+\/\+\d+|\+\d+\/\+0|counters? on\b|\bgets? \+/],
]

/** the look for a resolving spell or ability, and whether it hits everything at once ("all", "each") */
export function resolveLook(card: Pick<Card, 'rules'> & Partial<Pick<Card, 'abilityRule'>>): { look: Look; mass: boolean } {
  const text = [...(card.rules ?? []), card.abilityRule ?? ''].join(' ').replace(/<[^>]*>/g, '').toLowerCase()
  const look = LOOKS.find(([, re]) => re.test(text))?.[0] ?? 'flare'
  const mass = /\b(all|each)( other)? (creatures?|permanents?|nonland|artifacts?|enchantments?|players?|opponents?|planeswalkers?)\b/.test(text)
  return { look, mass }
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
  // a split card can go by the name of one of its halves in the other zone
  const half = (a: string, b: string) => a.includes(' // ') && a.split(' // ').includes(b)
  const ids = left.get(card.name)?.length ? left.get(card.name) : [...left].find(([name, l]) => l.length && (half(name, card.name) || half(card.name, name)))?.[1]
  if (!ids?.length) return null
  const at = ids.indexOf(card.id)
  return ids.splice(at >= 0 ? at : 0, 1)[0]
}

/** the commander damage each commander has dealt to each player (by name), keyed by its owner, name and victim */
export function commanderDamage(game: Pick<Game, 'players'>): Map<string, { card: Card; victim: string; total: number; at: string }> {
  const out = new Map<string, { card: Card; victim: string; total: number; at: string }>()
  for (const p of game.players)
    for (const card of [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile])
      for (const [victim, total] of Object.entries(card.commanderInfo?.damage ?? {})) out.set(`${p.id}|${card.name}|${victim}`, { card, victim, total, at: `${p.id}|${card.name}` })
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

const countOf = (card: Card | undefined, name: string) => card?.counters.find((c) => c.name.toLowerCase() === name)?.count ?? 0

function counterChanges(target: string, before: Card['counters'], after: Card['counters'], out: FxEvent[]) {
  if (before === after) return
  const names = new Set([...before.map((c) => c.name), ...after.map((c) => c.name)])
  for (const name of names) {
    const was = before.find((c) => c.name === name)?.count ?? 0
    const count = after.find((c) => c.name === name)?.count ?? 0
    if (count !== was) out.push({ kind: 'counter', target, name, delta: count - was, count })
  }
}

const POOL_SYMS = [['white', 'W'], ['blue', 'U'], ['black', 'B'], ['red', 'R'], ['green', 'G'], ['colorless', 'C']] as const

/** the first mana symbol a permanent's {T} mana ability adds, null for none or any colour */
export function manaOffered(card: Card): string | null {
  for (const rule of card.rules) {
    const text = rule.replace(/<[^>]*>/g, '')
    if (!/\{T\}[^:]*:\s*Add/i.test(text)) continue
    return /Add\s[^.]*?\{([WUBRGC])\}/i.exec(text)?.[1] ?? null
  }
  return null
}

/** mana sources that tapped (not to attack), with what the pool gained */
function manaEvents(prev: Game, next: Game, prevField: ReturnType<typeof battlefieldIndex>, out: FxEvent[]) {
  const attackers = new Set(next.combat.flatMap((g) => g.attackers))
  for (const p of next.players) {
    const was = prev.players.find((o) => o.id === p.id)
    if (!was) continue
    const tapped = p.battlefield.filter((c) => c.permanent?.tapped && prevField.get(c.id)?.card.permanent?.tapped === false && !attackers.has(c.id) && c.rules.some((r) => /\{T\}[^:]*:\s*Add/i.test(r.replace(/<[^>]*>/g, ''))))
    if (!tapped.length) continue
    const gained = POOL_SYMS.flatMap(([k, sym]) => Array<string>(Math.max(0, p.mana[k] - was.mana[k])).fill(sym))
    // each source takes the gained symbol it offers, else any left (a dual land, a Sol Ring)
    const pips = tapped.map((c) => {
      const offer = manaOffered(c)
      const at = gained.includes(offer ?? '') ? gained.indexOf(offer!) : gained.length ? 0 : -1
      return at < 0 ? { id: c.id, sym: offer ?? 'C', pooled: false } : { id: c.id, sym: gained.splice(at, 1)[0], pooled: true }
    })
    out.push({ kind: 'mana', playerId: p.id, pips })
  }
}
