import { buzz, canVibrate } from '../alerts'
import { loadedPictures } from './pictures'
import { create } from 'zustand'
import type { FxEvent } from './diff'
import type { Card } from '../../protocol/messages'
import { useCombatSummary } from './combat'
import { useSettings } from '../useSettings'
import { playFx } from './fxSounds'
import { planWipe, type WipePlan } from '../../components/game/fx/table'
import { cardAt, cardEl, in3d, openedAt, pictureOf, playerAt, spotOf, stackAt, type Spot } from '../../components/game/fx/where'
import { played } from '../../components/game/fx/runner'
import { imageCandidates } from '../../images/resolver'
import { useStore } from '../../state/store'

/** an event with where its card was on screen before the update was drawn, for flights that start there */
export interface Fx {
  seq: number
  event: FxEvent
  from: DOMRect | null
  /** for a strike: where each attacker and what it hits were, as a creature that dies to the damage is gone from the new board */
  rects?: Record<string, DOMRect>
  /** for a wipe: where the cards that go were, on the board or the 3D table, and when the wave reaches each */
  wipe?: WipePlan
  /** for a spell that resolves or is countered: its picture on the stack, and where its targets were */
  img?: HTMLImageElement | null
  targets?: Record<string, Spot>
  /** for a countered spell: where the spell that countered it was on the stack */
  by?: DOMRect | null
  /** for a permanent going to exile, a hand or the command zone: where it was, on the board or the 3D table */
  spot?: Spot
  /** for cards discarded from your hand: where each was in it, and its picture */
  cards?: { spot: Spot; img: HTMLImageElement | null }[]
}

interface FxStore {
  queue: Fx[]
  /** every event so far, and the latest ones in short, for the tests (window.__fx) */
  count: number
  recent: string[]
  /** life totals shown as they were until the combat strike that changes them lands, by player id */
  held: Record<string, number>
  /** who put each spell or ability on the stack, by its id */
  owners: Record<string, string>
  /** permanents that did not untap, until they do */
  frozen: Record<string, true>
  /** how many spells were cast this turn */
  spells: { turn: number; n: number }
  push: (events: FxEvent[]) => void
  take: () => Fx[]
  /** shows the true life of this player, or of every player */
  release: (playerId?: string) => void
}

// a computer's turn or a rollback can pile up hundreds of changes: past this many waiting, the oldest are dropped
const MAX_QUEUED = 40
// the longest a life total is shown as it was before a strike
const HOLD_MAX_MS = 3000

export const useFx = create<FxStore>((set, get) => ({
  queue: [],
  count: 0,
  recent: [],
  held: {},
  owners: {},
  frozen: {},
  spells: { turn: 0, n: 0 },
  push(events) {
    if (!events.length) return
    const { count, queue, held } = get()
    // the page still shows the board before this update, so this is where the cards were
    const added = events.map((event, i): Fx => ({
      ...spellSnap(event), seq: count + i + 1, event, from: startRect(event), rects: event.kind === 'strike' ? strikeRects(event.hits) : undefined, wipe: event.kind === 'wipe' && motionOn() && typeof document !== 'undefined' ? planWipe(event.cards, useSettings.getState().ui.animSpeed || 1, event.as) : undefined }))
    // a countered spell is struck from the counterspell resolving in the same update
    for (const fx of added) {
      const e = fx.event
      if (e.kind !== 'countered') continue
      fx.by = added.find((o) => o.event.kind === 'resolve' && o.event.look === 'counter' && o.event.targets.includes(e.id))?.from ?? null
    }
    const recent = [...get().recent, ...events.map(describe)].slice(-30)
    const nextHeld = holdLife(events, held)
    const casts = events.flatMap((e) => (e.kind === 'cast' && e.by ? [[e.id, e.by]] : []))
    if (casts.length) set({ owners: { ...get().owners, ...Object.fromEntries(casts) } })
    for (const e of events) {
      if (e.kind === 'frost') set({ frozen: { ...get().frozen, ...Object.fromEntries(e.ids.map((id) => [id, true as const])) } })
      // tapped again: it did untap in between
      if (e.kind === 'tap' && get().frozen[e.id]) set(({ frozen: { [e.id]: _, ...frozen } }) => ({ frozen }))
      // a new turn starts the count again; a copy was not cast
      if (e.kind === 'cast' && !e.ability && !e.copyOf) set(({ spells }) => ({ spells: { turn: e.turn, n: spells.turn === e.turn ? spells.n + 1 : 1 } }))
    }
    for (const e of events) if (e.kind === 'damage') useCombatSummary.setState({ summary: e.summary, turn: e.turn, pinned: false })
    feel(events)
    playFx(events, animationsOn())
    set({ queue: [...queue, ...added].slice(-MAX_QUEUED), count: count + events.length, recent, held: nextHeld })
    // whatever happens to the strike (dropped from a full queue, a hidden tab), the true totals show soon
    if (nextHeld !== held) setTimeout(() => get().release(), HOLD_MAX_MS)
  },
  release(playerId) {
    const held = get().held
    if (playerId === undefined) {
      if (Object.keys(held).length) set({ held: {} })
    } else if (playerId in held) {
      const { [playerId]: _, ...rest } = held
      set({ held: rest })
    }
  },
  take() {
    const queue = get().queue
    if (queue.length) set({ queue: [] })
    return queue
  },
}))

function describe(e: FxEvent): string {
  switch (e.kind) {
    case 'cast':
      return `cast ${e.card.name}${e.fromHand ? ' from hand' : ''}${e.ability ? ' ability' : ''}`
    case 'enter':
      return `enter ${e.card.name} from ${e.from}`
    case 'leave':
      return `leave ${e.card.name} to ${e.to}${e.sacrificed ? ' sacrificed' : ''}`
    case 'control':
      return `control ${e.card.name}`
    case 'scry':
      return `${e.surveil ? 'surveil' : 'scry'} ${e.count}`
    case 'command':
      return `command ${e.what}${e.fresh ? '' : ' changed'}`
    case 'counter':
      return `counter ${e.name} ${e.delta > 0 ? '+' : ''}${e.delta}`
    case 'attach':
      return `attach ${e.card.name}`
    case 'life':
      return `life ${e.delta > 0 ? '+' : ''}${e.delta}`
    case 'strike':
      return `strike ${e.hits.length}`
    case 'tap':
      return 'tap'
    case 'mana':
      return `mana ${e.pips.map((p) => p.sym).join('')}`
    case 'transform':
      return `transform ${e.card.name}`
    case 'out':
      return `out ${e.name} ${e.place}`
    case 'crown':
      return `crown ${e.what}`
    case 'cmdDamage':
      return `commander damage ${e.name} +${e.delta}`
    case 'shuffle':
      return 'shuffle'
    case 'mulligan':
      return `mulligan ${e.was.length}`
    case 'untap':
      return `untap ${e.ids.length}`
    case 'mill':
      return `mill ${e.cards.length}${e.surveil ? ' surveilled' : ''}`
    case 'discard':
      return `discard ${e.cards.length}`
    case 'daynight':
      return `daynight ${e.to}`
    case 'damage':
      return 'damage'
    case 'countered':
      return `${e.how} ${e.card.name}`
    case 'draw':
      return `${e.tutor ? 'tutor' : 'draw'} ${e.count}`
    case 'attack':
      return `attack ${e.attackers.length}`
    case 'block':
      return `block ${e.blockers.length}`
    case 'resolve':
      return `resolve ${e.card.name} ${e.look}${e.mass ? ' mass' : ''}`
    case 'wipe':
      return `wipe ${e.cards.length}`
    case 'tokens':
      return `tokens ${e.cards.length}`
    case 'hold':
    case 'wake':
    case 'frost':
      return `${e.kind} ${e.ids.length}`
    case 'size':
      return `size ${e.changes.map((c) => c.delta).join(' ')}`
    case 'extraTurn':
      return 'extra turn'
    case 'crew':
      return `crew ${e.by.length}`
    case 'cascade':
      return `cascade ${e.cards.length}`
    case 'lost':
      return `lost ${e.how}`
    case 'ultimate':
      return `ultimate ${e.card.name}`
    case 'proliferate':
      return `proliferate ${e.ids.length}`
    case 'storm':
      return `storm ${e.copies}`
    case 'sign':
      return `sign ${e.what}`
    case 'station':
      return `station ${e.to}/${e.goal}`
  }
}

/** the table does not put cards in the page: a picture to draw over it comes from the same address the page uses (cached by now) */
function pictureFor(card: Card | null): HTMLImageElement | null {
  const urls = card ? imageCandidates(card) : []
  // the one the table already shows, else the first address (cached by the browser, but it may take a frame to decode)
  const shown = urls.map((u) => loadedPictures.get(u)).find((img) => img)
  if (shown) return shown
  const url = urls[0]
  if (!url) return null
  const img = new Image()
  img.src = url
  return img
}

/** on a phone that can: a light tick for a card you play, a long one for a hit of 5 or more to you */
function feel(events: FxEvent[]) {
  if (!canVibrate || !useSettings.getState().ui.vibrate) return
  if (events.some((e) => e.kind === 'life' && e.you && e.delta <= -5)) buzz(120)
  else if (events.some((e) => (e.kind === 'cast' && e.fromHand) || (e.kind === 'enter' && e.from === 'hand'))) buzz(10)
}

/** a spell leaving the stack: its picture there, and where its targets are, before the update takes them away */
function spellSnap(event: FxEvent): Pick<Fx, 'img' | 'targets' | 'spot' | 'cards'> {
  if (typeof document === 'undefined' || !motionOn()) return {}
  if (event.kind === 'discard' || event.kind === 'mulligan') {
    const cards = (event.kind === 'discard' ? event.cards.map((c) => c.was) : event.was).flatMap((was) => {
      const opened = was && event.kind === 'mulligan' && openedAt.get(was)
      if (opened) return [opened]
      const el = was ? document.querySelector<HTMLElement>(`.hand [data-card-id="${CSS.escape(was)}"]`) : null
      return el ? [{ spot: spotOf(el.getBoundingClientRect()), img: pictureOf(el) }] : []
    })
    return { cards }
  }
  if (event.kind === 'sign') return { img: pictureFor(event.card ?? null) }
  if (event.kind === 'ultimate') return { spot: cardAt(event.id) ?? undefined, img: in3d() ? pictureFor(event.card) : pictureOf(cardEl(event.id)) }
  if (event.kind === 'control' && in3d()) return { spot: cardAt(event.id) ?? undefined, img: pictureFor(event.card) }
  if (event.kind === 'storm') {
    const spell = useStore.getState().game?.state?.stack.find((c) => c.name === event.name && !c.ability)
    return { img: pictureFor(spell ?? null) }
  }
  if ((event.kind === 'leave' && (event.to === 'exile' || event.to === 'hand' || event.to === 'command' || event.to === 'library' || !!event.card.token || !!event.cause || !!event.sacrificed)) || event.kind === 'transform') {
    const spot = cardAt(event.id)
    return spot ? { spot, img: in3d() ? pictureFor(event.kind === 'leave' || event.kind === 'transform' ? event.card : null) : pictureOf(cardEl(event.id)) } : {}
  }
  if (event.kind !== 'resolve' && event.kind !== 'countered') return {}
  const img = pictureOf(document.querySelector(`[data-stack-id="${CSS.escape(event.id)}"]`))
  const targets: Record<string, Spot> = {}
  for (const id of event.kind === 'resolve' ? event.targets : []) {
    const spot = cardAt(id) ?? playerAt(id) ?? stackAt(id)
    if (spot) targets[id] = spot
  }
  return { img, targets }
}

/** True when things may move: the setting is on and the system does not ask for reduced motion. */
export function motionOn(): boolean {
  if (typeof window === 'undefined' || !useSettings.getState().ui.animations) return false
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** True when only the movement that explains the game plays (the Calm setting). */
export const calmOn = () => useSettings.getState().ui.calm

/** True when the table's animations play over it: the flat board's, and the beats drawn over the 3D table. */
export function animationsOn(): boolean {
  return motionOn()
}

/** a player losing life to a combat strike keeps showing the old total until the attacker lands */
function holdLife(events: FxEvent[], held: Record<string, number>): Record<string, number> {
  const strike = events.find((e) => e.kind === 'strike')
  if (!strike || !animationsOn()) return held
  const targets = new Set(strike.hits.map((h) => h.target))
  let out = held
  for (const e of events) {
    if (e.kind !== 'life' || e.delta >= 0 || !targets.has(e.playerId) || e.playerId in out) continue
    out = { ...out, [e.playerId]: e.life - e.delta }
  }
  return out
}

function strikeRects(hits: { attacker: string; target: string }[]): Record<string, DOMRect> {
  const out: Record<string, DOMRect> = {}
  if (typeof document === 'undefined') return out
  for (const id of hits.flatMap((h) => [h.attacker, h.target])) {
    const sel = CSS.escape(id)
    const el = document.querySelector(`.bf-canvas [data-card-id="${sel}"]`) ?? document.querySelector(`[data-player-id="${sel}"]`)
    if (el) out[id] = el.getBoundingClientRect()
    // on the 3D table a permanent is not in the page
    const spot = el ? null : cardAt(id)
    if (spot) out[id] = new DOMRect(spot.x - spot.w / 2, spot.y - spot.h / 2, spot.w, spot.h)
  }
  return out
}

function startRect(event: FxEvent): DOMRect | null {
  if (typeof document === 'undefined') return null
  if (!('id' in event) || event.kind === 'tap' || event.kind === 'cmdDamage' || event.kind === 'crew') return null
  // a cast or a permanent arriving starts where the card was before it changed zones (and ids)
  const id = event.kind === 'cast' || event.kind === 'enter' ? event.was : event.id
  if (!id) return null
  const sel = CSS.escape(id)
  // a stack item is a row, the card picture in it is where a resolving spell starts
  const stack = document.querySelector(`[data-stack-id="${sel}"]`)
  const el = stack ? (stack.querySelector('.card-tile, .card-image, img') ?? stack) : document.querySelector(`[data-card-id="${sel}"]`)
  return el?.getBoundingClientRect() ?? null
}

declare global {
  interface Window {
    __fx?: () => { count: number; queued: string[]; recent: string[]; played: string[] }
  }
}
if (typeof window !== 'undefined') window.__fx = () => ({ count: useFx.getState().count, queued: useFx.getState().queue.map((f) => f.event.kind), recent: useFx.getState().recent, played: [...played] })
