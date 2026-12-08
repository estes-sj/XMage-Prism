import { create } from 'zustand'
import type { FxEvent } from './diff'
import { useCombatSummary } from './combat'
import { useSettings } from '../useSettings'
import { playFx } from './fxSounds'
import { planWipe, type WipePlan } from '../../components/game/fx/table'
import { played } from '../../components/game/fx/runner'

/** an event with where its card was on screen before the update was drawn, for flights that start there */
export interface Fx {
  seq: number
  event: FxEvent
  from: DOMRect | null
  /** for a strike: where each attacker and what it hits were, as a creature that dies to the damage is gone from the new board */
  rects?: Record<string, DOMRect>
  /** for a wipe: where the cards that go were, on the board or the 3D table, and when the wave reaches each */
  wipe?: WipePlan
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
  push(events) {
    if (!events.length) return
    const { count, queue, held } = get()
    // the page still shows the board before this update, so this is where the cards were
    const added = events.map((event, i): Fx => ({ seq: count + i + 1, event, from: startRect(event), rects: event.kind === 'strike' ? strikeRects(event.hits) : undefined, wipe: event.kind === 'wipe' && motionOn() && typeof document !== 'undefined' ? planWipe(event.cards, useSettings.getState().ui.animSpeed || 1) : undefined }))
    const recent = [...get().recent, ...events.map(describe)].slice(-30)
    const nextHeld = holdLife(events, held)
    const casts = events.flatMap((e) => (e.kind === 'cast' && e.by ? [[e.id, e.by]] : []))
    if (casts.length) set({ owners: { ...get().owners, ...Object.fromEntries(casts) } })
    for (const e of events) if (e.kind === 'damage') useCombatSummary.setState({ summary: e.summary, turn: e.turn, pinned: false })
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
      return `leave ${e.card.name} to ${e.to}`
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
    case 'damage':
      return 'damage'
    case 'countered':
      return `countered ${e.card.name}`
    case 'draw':
      return `draw ${e.count}`
    case 'wipe':
      return `wipe ${e.cards.length}`
    case 'tokens':
      return `tokens ${e.cards.length}`
  }
}

/** True when things may move: the setting is on and the system does not ask for reduced motion. */
export function motionOn(): boolean {
  if (typeof window === 'undefined' || !useSettings.getState().ui.animations) return false
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** True when the flat board's animations play over it (the 3D table moves its own cards). */
export function animationsOn(): boolean {
  return useSettings.getState().ui.view !== '3d' && motionOn()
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
  }
  return out
}

function startRect(event: FxEvent): DOMRect | null {
  if (typeof document === 'undefined') return null
  if (event.kind === 'counter' || event.kind === 'life' || event.kind === 'strike' || event.kind === 'tap' || event.kind === 'damage' || event.kind === 'draw' || event.kind === 'wipe' || event.kind === 'tokens') return null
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
