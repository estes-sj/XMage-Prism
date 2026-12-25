import { sleeveUrl } from '../../../lib/seatArt'
import { lookOfId } from '../../../lib/seatLook'
import { TAU, drawRune, eOut, goldStroke, makeRunes, pr, seeded } from '../intro/kit'
import { calmOn } from '../../../lib/fx/useFx'
import { running, sparks } from './runner'
import type { Spot } from './where'
import { CARD_BACK } from '../../../images/resolver'

/** Canvas painters the table effects share. Every one is cheap enough to call for dozens of cards a frame. */

const RUNES = makeRunes(seeded(7), 24)

export const hash = (s: string) => {
  let h = 7
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 2147483646
  return h + 1
}

/** a gold circle of runes, turning; `squash` flattens it onto the 3D table */
export function runeCircle(g: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number, alpha: number, squash = 1) {
  if (alpha <= 0 || r <= 1) return
  g.save()
  g.translate(x, y)
  g.scale(1, squash)
  goldStroke(g, 0, 0, r, 2.4, 0, TAU, alpha)
  goldStroke(g, 0, 0, r * 0.76, 1.2, 0, TAU, alpha * 0.8)
  g.globalAlpha = alpha
  g.strokeStyle = 'rgba(255,226,150,.95)'
  g.lineWidth = 1.3
  const n = 12
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * TAU
    g.save()
    g.translate(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88)
    g.rotate(a + Math.PI / 2)
    drawRune(g, RUNES[i % RUNES.length], r * 0.13)
    g.restore()
  }
  g.restore()
}

/** sparks rising off a card from `start` s, orange to ash */
export function embers(g: CanvasRenderingContext2D, b: Spot, seed: number, start: number, t: number, count = 22, colors = EMBER) {
  const rnd = seeded(seed)
  const n = sparks(count)
  for (let i = 0; i < n; i++) {
    const s = rnd()
    const x0 = rnd() - 0.5
    const vx = rnd() - 0.5
    const life = 0.9 + rnd() * 0.6
    const a = t - (start + s * 0.8)
    if (a < 0 || a > life) continue
    const k = a / life
    const x = b.x + x0 * b.w + vx * a * 40 + Math.sin(a * 5 + i) * 5
    const y = b.y + b.h / 2 - s * b.h - a * 80 - a * a * 30
    g.globalAlpha = 1 - k
    g.fillStyle = k < 0.35 ? colors[0] : k < 0.6 ? colors[1] : colors[2]
    g.beginPath()
    g.arc(x, y, 2.4 * (1 - k) + 0.6, 0, TAU)
    g.fill()
  }
  g.globalAlpha = 1
}
const EMBER = ['#ffb347', '#c9682a', '#6b625a']
export const MOTES = ['#fff6d8', '#ffe08a', '#c9a24a']

/** a ring of light; drawn twice (wide and faint, then thin) instead of with a blur */
export function ring(g: CanvasRenderingContext2D, x: number, y: number, r: number, width: number, color: string, alpha: number, squash = 1) {
  if (alpha <= 0 || r <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(1, squash)
  g.strokeStyle = color
  g.globalAlpha = alpha * 0.25
  g.lineWidth = width * 3
  g.beginPath()
  g.arc(0, 0, r, 0, TAU)
  g.stroke()
  g.globalAlpha = alpha
  g.lineWidth = width
  g.stroke()
  g.restore()
}

/** a soft round light */
export function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  if (alpha <= 0 || r <= 0) return
  g.save()
  g.globalAlpha = calmOn() ? alpha * 0.4 : alpha
  const grd = g.createRadialGradient(x, y, 0, x, y, r)
  grd.addColorStop(0, color)
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
}

/** the smallest letters an effect writes: smaller ones cannot be read in the second they are there */
const SMALLEST = 21

/** a short line on a dark plate, above the light of the effects, with dark edges round its letters */
export function glowText(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, alpha: number) {
  if (alpha <= 0 || !text) return
  size = Math.max(size, SMALLEST)
  // the display face is thin: only large words have it
  const font = size < 30 ? `700 ${size}px "Xm Text", sans-serif` : `700 ${size}px "Xm Display", serif`
  g.save()
  g.font = font
  // whole on the screen, also over a card at its edge
  const m = g.getTransform()
  const wide = g.measureText(text).width
  const half = wide / 2 + size * 0.6
  if (!m.b && m.a > 0) x = Math.max(half - m.e / m.a, Math.min((g.canvas.width - m.e) / m.a - half, x))
  g.restore()
  const alphaNow = Math.min(1, alpha)
  overLight(g, {
    // a count or a question mark needs no plate, its edge is enough
    plate: text.length < 3 ? undefined : (w) => {
      w.globalAlpha = alphaNow * 0.84
      w.beginPath()
      w.roundRect(x - half, y - size * 0.82, half * 2, size * 1.6, size * 0.4)
      w.fillStyle = '#0b0806'
      w.fill()
      w.globalAlpha = alphaNow * 0.45
      w.strokeStyle = color
      w.lineWidth = 1.2
      w.stroke()
    },
    letters: (w) => {
      w.globalAlpha = alphaNow
      w.font = font
      w.textAlign = 'center'
      w.textBaseline = 'middle'
      edged(w, text, x, y, size, color)
    },
  })
}

/** letters with a dark edge, in their color made a little lighter */
export function edged(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) {
  g.lineJoin = 'round'
  g.lineWidth = Math.max(3, size * 0.16)
  g.strokeStyle = '#0b0806'
  g.strokeText(text, x, y)
  g.fillStyle = color
  g.fillText(text, x, y)
  g.save()
  g.globalAlpha *= 0.4
  g.fillStyle = '#fff'
  g.fillText(text, x, y)
  g.restore()
}

export interface Words { plate?: (g: CanvasRenderingContext2D) => void; letters: (g: CanvasRenderingContext2D) => void }

/** Draws words on their own canvas above the light layer, which would take light letters for a lamp and wash them out. */
export function overLight(g: CanvasRenderingContext2D, words: Words) {
  if (running.words) return void running.words.push({ ...words, at: g.getTransform() })
  for (const draw of [words.plate, words.letters]) if (draw) (g.save(), draw(g), g.restore())
}

/** the words of one frame: every plate first, so none lies over another line's letters */
export function drawWords(g: CanvasRenderingContext2D, all: (Words & { at: DOMMatrix })[]) {
  for (const part of ['plate', 'letters'] as const) for (const w of all) {
    const draw = w[part]
    if (!draw) continue
    g.save()
    g.setTransform(w.at)
    draw(g)
    g.restore()
  }
}

/** a pile takes cards: a ring swells round it and the count floats up */
export function pilePulse(g: CanvasRenderingContext2D, b: Spot | null, t: number, from: number, label: string) {
  if (!b) return
  const k = pr(t, from, from + 0.7)
  if (k <= 0) return
  ring(g, b.x, b.y, Math.max(b.w, b.h) / 2 + 4 + 16 * eOut(k), 3, '#ffcf6b', 1 - k)
  glowText(g, label, b.x, b.y - b.h / 2 - 10 - 26 * eOut(pr(t, from, from + 1)), 22, '#ffe4a3', 1 - pr(t, from + 0.6, from + 1.2))
}

/** a card's picture (or a plain card face) on its spot, turned if it was tapped, burnt away from the bottom by `cut` (0 to 1) */
export function cardPicture(g: CanvasRenderingContext2D, b: Spot, img: HTMLImageElement | null, cut = 0, alpha = 1, char = 0) {
  if (alpha <= 0 || cut >= 1) return
  const w = b.rot ? b.h : b.w
  const h = b.rot ? b.w : b.h
  g.save()
  g.globalAlpha = alpha
  g.translate(b.x, b.y)
  if (b.rot) g.rotate(Math.PI / 2)
  g.beginPath()
  g.rect(-w / 2, -h / 2, w, h * (1 - cut))
  g.clip()
  if (img?.complete && img.naturalWidth) {
    g.drawImage(img, -w / 2, -h / 2, w, h)
    // the page draws an old white border black with an element beside the picture
    if (img.parentElement?.querySelector(':scope > .black-border')) {
      const e = w * 0.047
      g.fillStyle = '#0d0c0a'
      for (const [x, y, ew, eh] of [[-w / 2, -h / 2, w, e], [-w / 2, h / 2 - e, w, e], [-w / 2, -h / 2, e, h], [w / 2 - e, -h / 2, e, h]]) g.fillRect(x, y, ew, eh)
    }
  } else {
    g.fillStyle = '#2a2219'
    g.fillRect(-w / 2, -h / 2, w, h)
    g.strokeStyle = '#8a6d3b'
    g.lineWidth = 2
    g.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4)
  }
  // scorched: darkened and browned as the fire reaches it
  if (char > 0) {
    g.globalAlpha = alpha * char
    g.fillStyle = 'rgb(34,18,8)'
    g.fillRect(-w / 2, -h / 2, w, h)
  }
  g.restore()
}

/** the back of a card: dark leather, a gold frame and an oval in the middle */
// started when the fx code loads, so the first deal already has it
const magicBack = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: CARD_BACK })
const sleeves = new Map<string, HTMLImageElement>()
/** the picture on the back of a player's cards: their sleeve, or the usual back */
function backOf(owner?: string): HTMLImageElement | null {
  const url = owner ? sleeveUrl(lookOfId(owner).sleeve) : ''
  if (!url) return magicBack
  let img = sleeves.get(url)
  if (!img) sleeves.set(url, (img = Object.assign(new Image(), { src: url })))
  return img
}

export function cardBack(g: CanvasRenderingContext2D, b: Spot, alpha = 1, owner?: string) {
  if (alpha <= 0) return
  const { x, y, w, h } = b
  g.save()
  g.globalAlpha = alpha
  const backImg = backOf(owner)
  if (backImg?.complete && backImg.naturalWidth) {
    // the real Magic card back, clipped to rounded corners; the drawn one below shows until it loads
    g.beginPath()
    g.roundRect(x - w / 2, y - h / 2, w, h, w * 0.045)
    g.clip()
    g.drawImage(backImg, x - w / 2, y - h / 2, w, h)
    g.restore()
    return
  }
  const grd = g.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2)
  grd.addColorStop(0, '#4a3020')
  grd.addColorStop(1, '#24160c')
  g.fillStyle = grd
  g.fillRect(x - w / 2, y - h / 2, w, h)
  g.strokeStyle = '#d8a63f'
  g.lineWidth = Math.max(1, w * 0.03)
  g.strokeRect(x - w / 2 + w * 0.06, y - h / 2 + w * 0.06, w * 0.88, h - w * 0.12)
  g.beginPath()
  g.ellipse(x, y, w * 0.28, h * 0.3, 0, 0, Math.PI * 2)
  g.fillStyle = 'rgba(216,166,63,.18)'
  g.fill()
  g.stroke()
  g.restore()
}
