import { create } from 'zustand'
import type { FxEvent } from './diff'

/** an event with where its card was on screen before the update was drawn, for flights that start there */
export interface Fx {
  seq: number
  event: FxEvent
  from: DOMRect | null
}

interface FxStore {
  queue: Fx[]
  /** every event so far, for the tests (window.__fx) */
  count: number
  push: (events: FxEvent[]) => void
  take: () => Fx[]
}

// a computer's turn or a rollback can pile up hundreds of changes: past this many waiting, the oldest are dropped
const MAX_QUEUED = 40

export const useFx = create<FxStore>((set, get) => ({
  queue: [],
  count: 0,
  push(events) {
    if (!events.length) return
    const { count, queue } = get()
    // the page still shows the board before this update, so this is where the cards were
    const added = events.map((event, i) => ({ seq: count + i + 1, event, from: startRect(event) }))
    set({ queue: [...queue, ...added].slice(-MAX_QUEUED), count: count + events.length })
  },
  take() {
    const queue = get().queue
    if (queue.length) set({ queue: [] })
    return queue
  },
}))

function startRect(event: FxEvent): DOMRect | null {
  if (typeof document === 'undefined') return null
  const id = 'id' in event ? event.id : null
  if (!id || event.kind === 'counter' || event.kind === 'life' || event.kind === 'strike') return null
  const el = document.querySelector(`[data-stack-id="${id}"]`) ?? document.querySelector(`[data-card-id="${id}"]`)
  return el?.getBoundingClientRect() ?? null
}

declare global {
  interface Window {
    __fx?: () => { count: number; queued: string[] }
  }
}
if (typeof window !== 'undefined') window.__fx = () => ({ count: useFx.getState().count, queued: useFx.getState().queue.map((f) => f.event.kind) })
