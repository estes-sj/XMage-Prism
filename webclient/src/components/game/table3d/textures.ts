/**
 * Card textures for the 3D table. Cards with the same picture share one texture, which is freed a few seconds after
 * the last card using it leaves the table. A texture starts as the card drawn as text, the same fallback the 2D
 * client shows, and becomes the picture once one of the image addresses loads.
 */
import { loadedPictures } from '../../../lib/fx/pictures'
import { CanvasTexture, SRGBColorSpace, type Texture } from 'three'
import { whiteBorder } from '../../../lib/border'
import { useSettings } from '../../../lib/useSettings'
import type { Card } from '../../../protocol/messages'
import { CARD_BACK, imageCandidates } from '../../../images/resolver'
import { matUrl, sleeveUrl } from '../../../lib/seatArt'

const FACE_W = 250
const FACE_H = 350
const RELEASE_DELAY = 5000

interface Entry {
  texture: Texture
  refs: number
  /** called when the picture replaces the text face, so a canvas that only draws on demand draws again */
  listeners: Set<() => void>
  timer?: ReturnType<typeof setTimeout>
  /** an old white-bordered card, drawn with a black border */
  black?: boolean
}

/** the picture with its border painted black */
function blackened(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const g = c.getContext('2d')
  if (!g) return c
  g.drawImage(img, 0, 0)
  const b = c.width * 0.046
  g.fillStyle = '#0d0c0a'
  for (const [x, y, w, h] of [[0, 0, c.width, b], [0, c.height - b, c.width, b], [0, 0, b, c.height], [c.width - b, 0, b, c.height]]) g.fillRect(x, y, w, h)
  return c
}

const cache = new Map<string, Entry>()

/** `sleeve`: what the owner's card backs look like, see lib/seatArt */
export function cardTextureKey(card: Card, tablesReady: boolean, sleeve = ''): string {
  if (card.faceDown) return sleeveUrl(sleeve) ? `back|${sleeve}` : 'back'
  const candidates = tablesReady || !card.token ? imageCandidates(card) : []
  return candidates.length ? candidates.join('|') : `face|${card.name}|${card.manaCost}|${card.types.join(' ')}|${card.power}/${card.toughness}|${card.rules.join('\n')}`
}

const isBack = (key: string) => key === 'back' || key.startsWith('back|')

/** Takes a reference on the texture for this key, creating it on first use. Give it back with releaseCardTexture. */
export function acquireCardTexture(key: string, card: Card): Entry {
  let entry = cache.get(key)
  if (!entry) {
    entry = { texture: isBack(key) ? canvasTexture(drawBack) : canvasTexture((ctx) => drawFace(ctx, card)), refs: 0, listeners: new Set(), black: whiteBorder(card) }
    cache.set(key, entry)
    if (isBack(key)) load(entry, key, [sleeveUrl(key.slice(5)) || CARD_BACK])
    else if (!key.startsWith('face|')) load(entry, key, key.split('|'))
  }
  clearTimeout(entry.timer)
  entry.refs++
  return entry
}

export function releaseCardTexture(key: string) {
  const entry = cache.get(key)
  if (!entry || --entry.refs > 0) return
  entry.timer = setTimeout(() => {
    if (entry.refs > 0) return
    entry.texture.dispose()
    cache.delete(key)
  }, RELEASE_DELAY)
}

/** How many textures are held, for tests. */
export const cachedTextures = () => cache.size
/** the addresses behind each card texture, for the tests */
export const textureKeys = () => [...cache.keys()]

/** Tries each address in order, like CardImage does, and keeps the text face when none loads. */
function load(entry: Entry, key: string, candidates: string[], index = 0) {
  const src = candidates[index]
  if (!src) return
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.referrerPolicy = 'no-referrer'
  img.decoding = 'async'
  img.onload = () => {
    loadedPictures.set(src, img)
    if (!cache.has(key)) return
    const swap = () => {
      const shown = entry.black && useSettings.getState().ui.blackBorders ? blackened(img) : img
      // the picture has another size than the text face: free the old upload so it is created again at the new size
      entry.texture.dispose()
      entry.texture.image = shown
      entry.texture.needsUpdate = true
      entry.listeners.forEach((l) => l())
    }
    if (document.documentElement.dataset.motion === 'on' && entry.refs > 0) crossFade(entry, img, swap)
    else swap()
  }
  img.onerror = () => load(entry, key, candidates, index + 1)
  img.src = src
}

/** Draws the picture over the text face, more of it each frame, for 240 ms, then hands over to the full-size picture. */
function crossFade(entry: Entry, img: HTMLImageElement, done: () => void) {
  const canvas = entry.texture.image as HTMLCanvasElement
  const ctx = canvas.getContext?.('2d')
  if (!ctx) return done()
  const from = document.createElement('canvas')
  from.width = canvas.width
  from.height = canvas.height
  from.getContext('2d')?.drawImage(canvas, 0, 0)
  const start = performance.now()
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / 240)
    ctx.globalAlpha = 1
    ctx.drawImage(from, 0, 0)
    ctx.globalAlpha = 1 - (1 - t) ** 3
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    ctx.globalAlpha = 1
    entry.texture.needsUpdate = true
    entry.listeners.forEach((l) => l())
    if (t < 1) requestAnimationFrame(frame)
    else done()
  }
  requestAnimationFrame(frame)
}

export function canvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = FACE_W, h = FACE_H): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx, w, h)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** The zones' marks, the same shapes as the 2D ZoneIcons, in a box of 24: what is filled faintly and what is only drawn. */
const ZONE_MARKS: Record<string, { fill?: string; line: string }> = {
  Library: { fill: 'M5 4.5h12v16H5z', line: 'M5 4.5h12v16H5z M7.5 4.5V2.5h12v16H17 M11 8l3 4.5-3 4.5-3-4.5z' },
  Graveyard: { fill: 'M6 20.5V10a6 6 0 0 1 12 0v10.5z', line: 'M6 20.5V10a6 6 0 0 1 12 0v10.5z M3.5 21h17 M12 8.5v7 M9.5 11h5' },
  Exile: { line: 'M12 12.5a1.2 1.2 0 1 1 1.2-1.2 3.2 3.2 0 1 1-5.8 1.9 5.4 5.4 0 1 1 10.3 1.8 7.6 7.6 0 1 1-13.4-5.3' },
  Command: { fill: 'M3 17.5l1.4-10 4.6 4.2L12 5l3 6.7 4.6-4.2 1.4 10z', line: 'M3 17.5l1.4-10 4.6 4.2L12 5l3 6.7 4.6-4.2 1.4 10z M3.5 20.5h17' },
}
export function drawZoneMark(g: CanvasRenderingContext2D, zone: string, x: number, y: number, size: number, color: string) {
  const mark = ZONE_MARKS[zone]
  if (!mark) return
  g.save()
  g.translate(x - size / 2, y - size / 2)
  g.scale(size / 24, size / 24)
  g.lineWidth = 1.5
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = g.fillStyle = color
  if (mark.fill) {
    const was = g.globalAlpha
    g.globalAlpha = was * 0.22
    g.fill(new Path2D(mark.fill))
    g.globalAlpha = was
  }
  g.stroke(new Path2D(mark.line))
  g.restore()
}

const mats = new Map<string, CanvasTexture>()
/** A playmat's picture, drawn once and kept: there are only a few. `drawn` is called when it is ready to show. */
export function matTexture(id: string, drawn: () => void): CanvasTexture {
  let texture = mats.get(id)
  if (!texture) {
    const made = (texture = canvasTexture(() => undefined, 1200, 480))
    mats.set(id, made)
    const img = new Image()
    img.onload = () => {
      ;(made.image as HTMLCanvasElement).getContext('2d')?.drawImage(img, 0, 0)
      made.needsUpdate = true
      drawn()
    }
    img.src = matUrl(id)
  }
  return texture
}

/** Stands in for the card back until its picture loads, drawn like the 2D client's .card-back. */
function drawBack(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#0b0705'
  ctx.fillRect(0, 0, w, h)
  const field = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6)
  field.addColorStop(0, '#6a3417')
  field.addColorStop(1, '#2b150a')
  ctx.fillStyle = field
  ctx.fillRect(8, 8, w - 16, h - 16)
  ctx.beginPath()
  ctx.ellipse(w / 2, h / 2, w * 0.34, h * 0.26, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#3a1608'
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(w / 2, h / 2, w * 0.3, h * 0.22, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#e8742a'
  ctx.fill()
}

const TINT: Record<string, [string, string]> = {
  W: ['#e9e4cf', '#1d1a12'],
  U: ['#2a5d8f', '#f2f5f8'],
  B: ['#2e2a2b', '#f2f0f0'],
  R: ['#9a3324', '#fbf1ee'],
  G: ['#2f6b3b', '#f0f7f1'],
  M: ['#b08b3a', '#1d1608'],
  C: ['#8c8f94', '#16181b'],
}

const plain = (text: string) => text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim()

/** Splits text into lines that fit the width. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > width && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

/** The card as text, the same parts as CardFace: name, cost, type line, rules, power and toughness. */
export function drawFace(ctx: CanvasRenderingContext2D, card: Card) {
  const w = FACE_W
  const h = FACE_H
  const [bg, fg] = TINT[card.colors.length > 1 ? 'M' : (card.colors[0] ?? 'C')] ?? TINT.C
  ctx.fillStyle = '#0b0b0c'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = bg
  ctx.fillRect(8, 8, w - 16, h - 16)
  ctx.fillStyle = fg
  ctx.textBaseline = 'top'
  ctx.font = 'bold 19px "Xm Display", Georgia, serif'
  const name = card.name || 'Card'
  ctx.fillText(wrap(ctx, name, w - 32)[0] ?? name, 16, 16)
  ctx.font = '15px "Xm Text", sans-serif'
  ctx.fillText(card.manaCost, 16, 40)
  const types = [...card.supertypes, ...card.types].join(' ') + (card.subtypes.length ? ` — ${card.subtypes.join(' ')}` : '')
  ctx.font = 'italic 14px "Xm Display", Georgia, serif'
  ctx.fillText(wrap(ctx, types, w - 32)[0] ?? '', 16, 64)
  ctx.font = '13px "Xm Text", sans-serif'
  let y = 92
  for (const rule of card.rules) {
    for (const line of wrap(ctx, plain(rule.replace(/\{this\}/g, name)), w - 32)) {
      if (y > h - 52) break
      ctx.fillText(line, 16, y)
      y += 16
    }
    y += 4
  }
  if (card.types.includes('Creature') && card.power) {
    ctx.font = 'bold 20px "Xm Text", sans-serif'
    const pt = `${card.power}/${card.toughness}`
    ctx.fillText(pt, w - 20 - ctx.measureText(pt).width, h - 40)
  }
}

/** A small label: rounded box, one or two lines of text. */
export function drawLabel(lines: string[], bg: string, fg: string, border?: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = border ?? bg
    ctx.beginPath()
    ctx.roundRect(0, 0, w, h, h * 0.18)
    ctx.fill()
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, h * 0.15)
    ctx.fill()
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = Math.floor((h * 0.62) / lines.length)
    lines.forEach((line, i) => {
      ctx.font = `${i === 0 ? 'bold ' : ''}${size}px "Xm Text", sans-serif`
      ctx.fillText(line, w / 2, (h * (i + 0.5)) / lines.length, w - 12)
    })
  }
}

/** The summoning sickness hourglass, the same drawing as the 2D HourglassIcon. */
export function drawHourglass(ctx: CanvasRenderingContext2D, w: number) {
  ctx.scale(w / 24, w / 24)
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.4
  const glass = new Path2D('M3 2h18v3c0 4-4 7-7 9 3 2 7 5 7 9v7H3v-7c0-4 4-7 7-9-3-2-7-5-7-9z')
  ctx.fillStyle = '#0a0d10cc'
  ctx.fill(glass)
  ctx.strokeStyle = '#ffffffdd'
  ctx.stroke(glass)
  ctx.fillStyle = '#ffffffb0'
  ctx.fill(new Path2D('M6 5h12c0 2-3 4-6 6-3-2-6-4-6-6zM12 17c3 2 6 4 6 8H6c0-4 3-6 6-8z'))
}
