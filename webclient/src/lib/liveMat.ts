import type { SeatLook } from '../protocol/messages'

/**
 * What moves on a playmat: a few slow, dim marks for each design. Drawn from the time alone, so the flat board and the
 * 3D table show the same, and a frame left out does not show.
 */
type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void

const TAU = Math.PI * 2
/** steady numbers from 0 to 1 for mark `i` */
const n = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return v - Math.floor(v)
}

/** marks that travel up (or down) and sway, fading at both ends */
const drift =
  (count: number, seconds: number, up: boolean, mark: (g: CanvasRenderingContext2D, i: number, size: number, t: number) => void): Draw =>
  (g, w, h, t) => {
    for (let i = 0; i < count; i++) {
      const u = (t / (seconds * (0.7 + 0.6 * n(i, 1))) + n(i, 2)) % 1
      g.save()
      g.translate((n(i, 3) + 0.03 * Math.sin(t * 0.5 + i * 2)) * w, (up ? 1 - u : u) * h)
      g.globalAlpha = Math.sin(u * Math.PI) * (0.35 + 0.4 * n(i, 4))
      mark(g, i, (0.6 + 0.8 * n(i, 5)) * (h / 260), t)
      g.restore()
    }
  }

const dot = (color: string, r: number) => (g: CanvasRenderingContext2D, _: number, size: number) => {
  const R = r * size * 3
  const l = g.createRadialGradient(0, 0, 0, 0, 0, R)
  l.addColorStop(0, color)
  l.addColorStop(0.3, color)
  l.addColorStop(1, 'transparent')
  g.fillStyle = l
  g.fillRect(-R, -R, R * 2, R * 2)
}

const twinkle =
  (color: string, count: number): Draw =>
  (g, w, h, t) => {
    for (let i = 0; i < count; i++) {
      g.save()
      g.translate(n(i, 1) * w, n(i, 2) * h)
      g.globalAlpha = 0.55 * Math.max(0, Math.sin(t * (0.25 + 0.35 * n(i, 3)) + i * 1.7)) ** 2
      dot(color, 1.6)(g, i, (0.7 + n(i, 4)) * (h / 260))
      g.restore()
    }
  }

const DRAW: Record<string, Draw> = {
  prism: (g, w, h, t) => {
    ;['#ff9a8f', '#ffe08a', '#a7e3a0', '#8fc7ec', '#c9b0f2'].forEach((color, k) => drift(4, 26, k % 2 === 0, dot(color, 1.7))(g, w, h, t + k * 31))
  },
  ember: drift(24, 15, true, dot('#ff9a5c', 1.8)),
  tide: (g, w, h, t) => {
    g.strokeStyle = '#a9dcff'
    g.lineWidth = Math.max(1, h / 180)
    for (let i = 0; i < 9; i++) {
      const y = ((i + 0.5) / 9) * h
      g.globalAlpha = 0.1 + 0.1 * Math.sin(t * 0.3 + i)
      g.beginPath()
      for (let x = 0; x <= w; x += w / 48) g.lineTo(x, y + Math.sin(x / (h * 0.16) + t * 0.5 + i * 1.9) * h * 0.012 + Math.sin(x / (h * 0.07) - t * 0.35 + i) * h * 0.006)
      g.stroke()
    }
  },
  grove: drift(13, 24, false, (g, i, size, t) => {
    g.rotate(Math.sin(t * 0.6 + i) * 1.1 + i)
    g.fillStyle = i % 3 ? '#8fc46f' : '#c9b45c'
    g.beginPath()
    g.moveTo(0, -6 * size)
    g.quadraticCurveTo(5 * size, 0, 0, 6 * size)
    g.quadraticCurveTo(-5 * size, 0, 0, -6 * size)
    g.fill()
  }),
  dusk: twinkle('#e6dbff', 34),
  dawn: drift(20, 30, true, dot('#ffe6ae', 1.5)),
  forge: drift(18, 7, true, (g, i, size) => {
    g.fillStyle = i % 4 ? '#ffb765' : '#fff0c8'
    g.fillRect(-0.7 * size, -3 * size, 1.4 * size, 5 * size)
  }),
  frost: drift(22, 22, false, dot('#f2fbff', 1.5)),
}

export const matLives = (mat: SeatLook['mat']) => mat in DRAW

export function paintMat(g: CanvasRenderingContext2D, mat: string, w: number, h: number, seconds: number) {
  g.clearRect(0, 0, w, h)
  g.save()
  DRAW[mat]?.(g, w, h, seconds % (TAU * 1000))
  g.restore()
}

/** frames a second: enough for something this slow */
export const MAT_FPS = 14
