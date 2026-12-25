import { create } from 'zustand'
import { areaD, areaW } from './seats'

/**
 * Where you moved your own permanents on the 3D table, in your seat's frame. Only you see it, it is kept in this browser
 * for the current game only, and cards you never moved keep the automatic layout.
 */
export interface Spot {
  x: number
  z: number
}

interface Saved {
  gameId: string
  cards: Record<string, Spot>
}

const KEY = 'xmage.arrange.v1'
// shortcut: keeps at most this many moved cards, the oldest go first; enough for any board
const MAX = 300

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    const saved = raw ? (JSON.parse(raw) as Saved) : null
    return saved && typeof saved.gameId === 'string' && saved.cards && typeof saved.cards === 'object' ? saved : { gameId: '', cards: {} }
  } catch {
    return { gameId: '', cards: {} }
  }
}

function save(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // blocked storage: the arrangement lasts for this visit
  }
}

/** Keeps a moved card inside your battlefield, whatever card size it has. */
export function clampSpot(spot: Spot, w: number, h: number, seatW = areaW): Spot {
  const hx = seatW / 2 - w / 2
  const hz = areaD / 2 - h / 2
  return { x: Math.max(-hx, Math.min(hx, spot.x)), z: Math.max(-hz, Math.min(hz, spot.z)) }
}

interface ArrangeStore extends Saved {
  /** the moved cards of this game, an empty list for any other game */
  of: (gameId: string) => Record<string, Spot>
  move: (gameId: string, cardId: string, spot: Spot) => void
  reset: () => void
}

export const useArrange = create<ArrangeStore>((set, get) => ({
  ...load(),
  of: (gameId) => (get().gameId === gameId ? get().cards : {}),
  move(gameId, cardId, spot) {
    // a new game starts a new arrangement
    const cards = get().gameId === gameId ? { ...get().cards } : {}
    delete cards[cardId]
    cards[cardId] = spot
    const ids = Object.keys(cards)
    for (const id of ids.slice(0, Math.max(0, ids.length - MAX))) delete cards[id]
    set({ gameId, cards })
    save({ gameId, cards })
  },
  reset() {
    set({ cards: {} })
    save({ gameId: get().gameId, cards: {} })
  },
}))
