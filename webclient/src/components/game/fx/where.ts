import { useStore } from '../../../state/store'

/**
 * Where things are on screen, on the flat board or the 3D table, for the effects drawn over either. The 3D table
 * registers how to project one of its named objects; the flat board is looked up in the page.
 */

/** a place on screen: its middle, its size, and on the 3D table how many pixels one table unit is there */
export interface Spot {
  x: number
  y: number
  w: number
  h: number
  /** turned sideways (a tapped card on the flat board) */
  rot?: boolean
}

type Project = (name: string) => { x: number; y: number; unit: number } | null
let project: Project | null = null

/** set by the 3D table while it is drawn */
export function setProjector(f: Project | null) {
  project = f
}

export const in3d = () => project !== null

const q = (sel: string) => document.querySelector<HTMLElement>(sel)
const esc = (s: string) => CSS.escape(s)

/** a rectangle read earlier, as a spot */
export const spotOf = (r: DOMRect): Spot => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rot: r.width > r.height * 1.05 })

function rectSpot(el: Element | null): Spot | null {
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (!r.width && !r.height) return null
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rot: r.width > r.height * 1.05 }
}

/** a 3D object of this name, as a spot `w` by `h` table units (`flat`: as it lies on the table, seen at an angle) */
function at3d(name: string, w: number, h: number, flat = true): Spot | null {
  const p = project?.(name)
  return p ? { x: p.x, y: p.y, w: w * p.unit, h: h * p.unit * (flat ? 0.55 : 1) } : null
}

export const cardEl = (id: string) => q(`.bf-canvas [data-card-id="${esc(id)}"]`)

/** on the 3D table a card keeps its name in a pile too: only one still on the battlefield counts */
const onField = (id: string) => !!useStore.getState().game?.state?.players.some((p) => p.battlefield.some((c) => c.id === id))

/** a permanent on the battlefield */
export const cardAt = (id: string): Spot | null => (in3d() ? (onField(id) ? at3d(id, 1, 1.4, false) : null) : rectSpot(cardEl(id)))

/** a player: their panel on the flat board, their life plate on the table */
const isPlayer = (id: string) => !!useStore.getState().game?.state?.players.some((p) => p.id === id)

export const playerAt = (id: string): Spot | null => (in3d() ? (isPlayer(id) ? at3d(id, 1.7, 1.05) : null) : rectSpot(q(`[data-player-id="${esc(id)}"] .pp-avatar`) ?? q(`[data-player-id="${esc(id)}"]`)))

/** the opponent whose picture or side of the board this point of the screen is on */
export function opponentUnder(x: number, y: number): string | null {
  const inside = (s: Spot | null, grow: number) => !!s && Math.abs(x - s.x) < (s.w / 2) * grow && Math.abs(y - s.y) < (s.h / 2) * grow
  const others = (useStore.getState().game?.state?.players ?? []).filter((p) => !p.you && !p.left)
  // the pictures stand in front of the boards behind them
  return (others.find((p) => inside(playerAt(p.id), 1.4)) ?? others.find((p) => inside(seatAt(p.id), 1.8)))?.id ?? null
}

/** where a word about a player goes: past the edge of their panel on the flat board, above their plate on the table */
export function besidePlayer(id: string, gap = 80): { x: number; y: number } | null {
  const d = playerAt(id)
  if (!d) return null
  if (in3d()) return { x: d.x, y: d.y - d.h / 2 - 26 }
  const side = d.x < innerWidth / 2 ? 1 : -1
  const panel = q(`[data-player-id="${esc(id)}"] .pp-avatar`)?.closest('[data-player-id]')?.getBoundingClientRect()
  return { x: panel ? (side > 0 ? panel.right : panel.left) + side * gap : d.x + side * (d.w / 2 + gap), y: d.y }
}

/** a player's seat: their side of the board, or their place at the table */
export const seatAt = (id: string): Spot | null =>
  in3d() ? (isPlayer(id) ? at3d(`seat:${id}`, 4, 3) : null) : rectSpot(q(`[data-player-id="${esc(id)}"] .pp-avatar`)?.closest('.seat') ?? null)

export type Zone = 'library' | 'graveyard' | 'hand' | 'exile' | 'command'

/** a player's pile: at the bottom of the board when it is yours, else the chip on their panel */
export function zoneAt(playerId: string, zone: Zone): Spot | null {
  if (in3d()) return at3d(`zone:${playerId}:${zone}`, 0.9, 1.26)
  const pid = esc(playerId)
  const el =
    q(`.zone-piles[data-player="${pid}"] [data-zone="${zone}"]`) ??
    q(`.zone-piles[data-player="${pid}"] [data-testid="pile-${zone}"]`) ??
    q(`[data-player-id="${pid}"] [data-zone="${zone}"]`) ??
    (zone === 'hand' ? q(`[data-player-id="${pid}"] [data-zone="hand"]`) : null)
  return rectSpot(el) ?? (zone === 'command' ? playerAt(playerId) : null)
}

/** your hand along the bottom */
export const handAt = (): Spot | null => rectSpot(q('.hand'))

/** the middle of the battlefields, or of the 3D table */
export function middle(): Spot {
  if (in3d()) {
    const p = at3d('table:middle', 1, 1)
    if (p) return p
  }
  const fields = [...document.querySelectorAll('.bf-canvas')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0)
  if (!fields.length) return { x: innerWidth / 2, y: innerHeight / 2, w: innerWidth, h: innerHeight }
  const l = Math.min(...fields.map((f) => f.left))
  const r = Math.max(...fields.map((f) => f.right))
  const t = Math.min(...fields.map((f) => f.top))
  const b = Math.max(...fields.map((f) => f.bottom))
  return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }
}

/** a stack item's picture */
export const stackAt = (id: string): Spot | null => {
  const row = q(`[data-stack-id="${esc(id)}"]`)
  return rectSpot(row?.querySelector('.stack-art, .card-tile, .card-image, img') ?? row)
}

/** how flat circles on the table are drawn: squashed on the 3D table, round on the flat board */
export const squash = () => (in3d() ? 0.42 : 1)

/** a card's loaded picture on the page, kept to draw after the card has gone */
export const pictureOf = (el: Element | null) => el?.querySelector<HTMLImageElement>('img.card-img.loaded') ?? null

const inOpening = (id: string) => document.querySelector<HTMLElement>(`.opening-cards [data-card-id="${CSS.escape(id)}"]`)
/** a card of your opening hand: in the "Keep this hand?" window while that is open, else in the hand */
export const handCard = (id: string) => inOpening(id) ?? document.querySelector<HTMLElement>(`.hand [data-card-id="${CSS.escape(id)}"]`)
export const openingShows = (ids: string[]) => ids.every(inOpening)

/** where the cards of that window were when it was answered, for the flight that starts there once it is gone */
export const openedAt = new Map<string, { spot: Spot; img: HTMLImageElement | null }>()
export function rememberOpening(ids: string[]) {
  openedAt.clear()
  for (const id of ids) {
    const el = inOpening(id)
    if (el) openedAt.set(id, { spot: spotOf(el.getBoundingClientRect()), img: pictureOf(el) })
  }
}
