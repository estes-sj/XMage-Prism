/**
 * Where everything sits on the 3D table, as pure functions so it is tested without WebGL.
 *
 * The table lies in the x/z plane with y up. Every seat has its own frame: x to the owner's right, z towards the owner
 * (away from the centre). Each battlefield is laid out by the 2D layout in pixels, then scaled into the seat's frame.
 */
import { fanPile } from '../../../lib/pileFan'
import type { Card, Player } from '../../../protocol/messages'
import { layoutBattlefield, CARD_ASPECT, type Layout } from '../../../layout/battlefield'

/** the drag data type of a hand card dragged from the hand bar onto the 3D table */
export const DRAG_TYPE = 'application/x-xmage-uuid'

/** world units per layout pixel */
export const PX = 0.01
/** a seat's battlefield in layout pixels */
export const AREA_W = 2200
export const AREA_D = 720
/** the strip between a battlefield and its owner's edge: life, piles and the hand */
export const STRIP_D = 2.2
const GAP = 0.5

export const areaW = AREA_W * PX
export const areaD = AREA_D * PX
/** How wide each seat is. In high detail the rows stand in the middle, so with more players the seats are narrower and everything is nearer to the camera. */
export const seatWidth = (n: number, fine = false) => (fine && n > 2 ? 18 : areaW)

/** Players in seat order: the engine's turn order, starting with you (or, for a spectator, the first player). */
export function seatOrder(players: Player[]): Player[] {
  const me = Math.max(0, players.findIndex((p) => p.you))
  return [...players.slice(me), ...players.slice(0, me)]
}

export interface SeatPose {
  /** the centre of the seat's battlefield */
  x: number
  z: number
  /** rotation about y that turns the seat's frame into the table's */
  angle: number
  /** how wide the seat is */
  w: number
}

/** The distance from the table centre to the middle of each battlefield, so neighbouring seats do not overlap. */
export function seatRadius(n: number, w = areaW): number {
  const half = areaD / 2 + GAP
  if (n <= 2) return half
  return w / 2 / Math.tan(Math.PI / n) + half
}

/**
 * Seat i of n. Turn order passes to the left, which for the bottom of the table is screen left (-x), so the seats go
 * clockwise seen from above. Up to four players sit at a long table, two to a side facing each other:
 *
 * - 2 players: you at the bottom, the opponent across
 * - 3 players: you at the bottom, the other two side by side across
 * - 4 players: you at the bottom right, the next player beside you at the bottom left, the other two across
 *
 * More players than that sit around a circle. In high detail they too sit at a long table, half of them on your side and
 * you in the middle of it, so every board reads the right way up.
 */
export function seatPose(i: number, n: number, fine = false): SeatPose {
  const w = seatWidth(n, fine)
  const z = areaD / 2 + GAP
  // a clear gap between the two battlefields on one side
  const x = w / 2 + GAP
  const bottom = (px: number): SeatPose => ({ x: px, z, angle: 0, w })
  const top = (px: number): SeatPose => ({ x: px, z: -z, angle: Math.PI, w })
  if (n <= 2) return i === 0 ? bottom(0) : top(0)
  if (fine) {
    const near = Math.floor(n / 2)
    const far = n - near
    const me = Math.floor(near / 2)
    const at = (col: number, count: number) => (col - (count - 1) / 2) * 2 * x
    // from you to the left end, back along the other side, and in from the right end
    if (i <= me) return bottom(at(me - i, near))
    const k = i - me - 1
    return k < far ? top(at(k, far)) : bottom(at(near - 1 - (k - far), near))
  }
  if (n === 3) return [bottom(0), top(-x), top(x)][i]
  if (n === 4) return [bottom(x), bottom(-x), top(-x), top(x)][i]
  const angle = (-i * 2 * Math.PI) / n
  const r = seatRadius(n, w)
  return { x: r * Math.sin(angle), z: r * Math.cos(angle), angle, w }
}

export interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

/** The strips of the high-detail table: the hand fan covers the end of yours, and the piles lie beside the cards. */
export const FINE_STRIPS = { mine: 2.5, theirs: 1.1 }
/** the width a seat's cards are laid out in, between the portrait and the piles */
export const fineWidth = (w: number) => w / PX - 2 * 270

/** The box around one seat's battlefield and strip. */
export function seatBounds(i: number, n: number, fine = false): Bounds {
  const strip = !fine ? STRIP_D : i === 0 ? FINE_STRIPS.mine : FINE_STRIPS.theirs
  const b = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity }
  const p = seatPose(i, n, fine)
  for (const lx of [-p.w / 2, p.w / 2]) {
    for (const lz of [-areaD / 2, areaD / 2 + strip]) {
      const x = p.x + lx * Math.cos(p.angle) + lz * Math.sin(p.angle)
      const z = p.z - lx * Math.sin(p.angle) + lz * Math.cos(p.angle)
      b.minX = Math.min(b.minX, x)
      b.maxX = Math.max(b.maxX, x)
      b.minZ = Math.min(b.minZ, z)
      b.maxZ = Math.max(b.maxZ, z)
    }
  }
  return b
}

/** The box around every seat's battlefield and strip, for fitting the camera. */
export function tableBounds(n: number, fine = false): Bounds {
  const all = Array.from({ length: n }, (_, i) => seatBounds(i, n, fine))
  return {
    minX: Math.min(...all.map((b) => b.minX)),
    maxX: Math.max(...all.map((b) => b.maxX)),
    minZ: Math.min(...all.map((b) => b.minZ)),
    maxZ: Math.max(...all.map((b) => b.maxZ)),
  }
}

/** A point on the table in the frame of the nearest seat, for dropping a toy there. The inverse of the seat's turn. */
export function toSeatFrame(x: number, z: number, n: number, fine = false): { seat: number; x: number; z: number } {
  let best = { seat: 0, x: 0, z: 0, d: Infinity }
  for (let i = 0; i < n; i++) {
    const p = seatPose(i, n, fine)
    const dx = x - p.x
    const dz = z - p.z
    const lx = dx * Math.cos(p.angle) - dz * Math.sin(p.angle)
    const lz = dx * Math.sin(p.angle) + dz * Math.cos(p.angle)
    // distance to the seat's battlefield and strip, so a point over a battlefield always belongs to it
    const ox = Math.max(0, Math.abs(lx) - p.w / 2)
    const oz = Math.max(0, lz < 0 ? -lz - areaD / 2 : lz - areaD / 2 - STRIP_D)
    const d = Math.hypot(ox, oz) * 1000 + Math.hypot(dx, dz)
    if (d < best.d) best = { seat: i, x: lx, z: lz, d }
  }
  return { seat: best.seat, x: best.x, z: best.z }
}

export interface CardPose {
  /** centre, in the seat's frame */
  x: number
  z: number
  /** small lift that keeps overlapping cards in order */
  y: number
  w: number
  h: number
  tapped: boolean
}

/** how far the rows of larger cards may reach over both edges of a battlefield together, of its depth */
const SPILL = 0.13

/** `scale` is the card size of the settings: smaller than what fits, or larger where the rows leave room. */
export function layoutSeat(cards: Card[], shareRows: boolean, artifactsWithLands = false, maxCardWidth = 230, width = AREA_W, scale = 1): Layout {
  const height = AREA_D * Math.min(1 + SPILL, Math.max(1, scale))
  const fit = (max: number) => layoutBattlefield(cards, { width, height, top: false, minCardWidth: 70, maxCardWidth: Math.max(70, Math.round(max)), shareRows, artifactsWithLands })
  const full = fit(maxCardWidth * Math.max(1, scale))
  if (scale < 1) return fit(full.cardWidth * scale)
  const over = Math.min(height, full.contentHeight) - AREA_D
  if (over <= 0) return full
  return { ...full, placed: new Map([...full.placed].map(([id, p]) => [id, { ...p, y: p.y - over / 2 }])), stacks: full.stacks.map((s) => ({ ...s, y: s.y - over / 2 })) }
}

/** The same rows, each moved to the middle of the battlefield. A row that fills it stays. */
export function centerRows(layout: Layout): Layout {
  const rows: { y: number; cards: [string, Layout['placed'] extends Map<string, infer P> ? P : never][] }[] = []
  for (const entry of [...layout.placed].sort((a, b) => a[1].y - b[1].y)) {
    const row = rows[rows.length - 1]
    // cards fanned in a pile or behind their host start a little lower than each other, a new row starts well below
    if (row && entry[1].y - row.y < layout.cardHeight * 0.7) row.cards.push(entry)
    else rows.push({ y: entry[1].y, cards: [entry] })
  }
  const placed: Layout['placed'] = new Map()
  for (const { cards } of rows) {
    const left = Math.min(...cards.map(([, p]) => p.x))
    const right = Math.max(...cards.map(([, p]) => p.x)) + layout.cardWidth
    const shift = Math.max(0, Math.round((AREA_W - (right - left)) / 2)) - left
    for (const [id, p] of cards) placed.set(id, right - left < AREA_W ? { ...p, x: p.x + shift } : p)
  }
  return { ...layout, placed }
}

/**
 * The same places with every pile, and every card with what is attached to it, turned round in its own spot. A seat
 * across the table has its cards turned to face you, so what peeks out of a pile must peek out at their other end.
 */
export function turnPiles(layout: Layout, cards: Card[]): Layout {
  const byId = new Map(cards.map((c) => [c.id, c]))
  const pile = new Map(layout.stacks.flatMap((s) => s.ids.map((id) => [id, s.ids[0]] as const)))
  const root = (id: string) => {
    let at = id
    for (let i = 0, on = byId.get(at)?.permanent?.attachedTo; on && layout.placed.has(on) && i < 20; on = byId.get(at)?.permanent?.attachedTo, i++) at = on
    return pile.get(at) ?? at
  }
  const box = new Map<string, { x0: number; x1: number; y0: number; y1: number }>()
  for (const [id, p] of layout.placed) {
    const b = box.get(root(id))
    if (!b) box.set(root(id), { x0: p.x, x1: p.x, y0: p.y, y1: p.y })
    else Object.assign(b, { x0: Math.min(b.x0, p.x), x1: Math.max(b.x1, p.x), y0: Math.min(b.y0, p.y), y1: Math.max(b.y1, p.y) })
  }
  return {
    ...layout,
    placed: new Map(
      [...layout.placed].map(([id, p]) => {
        const b = box.get(root(id))!
        return [id, { ...p, x: b.x0 + b.x1 - p.x, y: b.y0 + b.y1 - p.y }]
      }),
    ),
  }
}

/** The cards that lie under another of their pile, which shows the badges for all of them: from above theirs would show through it. */
export const coveredCards = (layout: Layout) => new Set(layout.stacks.flatMap((s) => s.ids.slice(0, -1)))

/**
 * The layout with one pile spread out over its neighbors, and the box it then takes in the seat's frame, its old place
 * included. `width`: the layout pixels the rows may use, in the middle of the battlefield. Null when there is no room.
 */
export function spreadPile(layout: Layout, ids: string[], width = AREA_W) {
  const top = layout.placed.get(ids[ids.length - 1])
  const left = (AREA_W - width) / 2
  const fan = top && fanPile(ids, top.x - left, top.y, layout.cardWidth, width)
  if (!fan) return null
  const placed = new Map(layout.placed)
  const old = ids.map((id) => layout.placed.get(id)!)
  // high enough to lie over the cards beside it, and over those lifted because they can be clicked
  for (const [id, x] of fan.x) placed.set(id, { ...placed.get(id)!, x: x + left, y: fan.y, z: placed.get(id)!.z + SPREAD_Z })
  const side = layout.cardWidth * CARD_ASPECT
  const box = {
    minX: Math.min(fan.left + left, ...old.map((p) => p.x)) * PX - areaW / 2,
    maxX: (Math.max(fan.left + left, fan.right + left - layout.cardWidth, ...old.map((p) => p.x)) + side) * PX - areaW / 2,
    minZ: Math.min(fan.y, ...old.map((p) => p.y)) * PX - areaD / 2,
    maxZ: (Math.max(fan.y, ...old.map((p) => p.y)) + side) * PX - areaD / 2,
  }
  return { layout: { ...layout, placed }, box }
}
const SPREAD_Z = 80

/** A placed card in the seat's frame. Matches Battlefield.tsx: the layout gives the top left corner of the untapped card. */
export function cardPose(layout: Layout, card: Card): CardPose | null {
  const placed = layout.placed.get(card.id)
  if (!placed) return null
  const w = layout.cardWidth
  const h = Math.round(w * CARD_ASPECT)
  const tapped = !!card.permanent?.tapped
  // a tapped card is drawn turned about its centre, shifted back in by half the difference of its sides
  const shift = tapped ? Math.round((Math.round(w * 1.4) - w) / 2) : 0
  return {
    x: (placed.x + shift + w / 2) * PX - areaW / 2,
    z: (placed.y + h / 2) * PX - areaD / 2,
    y: 0.02 + placed.z * 0.002,
    w: w * PX,
    h: h * PX,
    tapped,
  }
}
