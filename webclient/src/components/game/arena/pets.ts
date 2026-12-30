import { playRoom } from '../../../lib/sound/answers'
import { touch } from '../../../lib/sound/touch'
import { AMBIENT, boltAt, type Creature, creaturesOf, lampsFor } from '../table3d/creature'
import type { V } from '../table3d/bones'
import { stirNow } from './stir'

/*
 * What lives in a room (table3d/creature.ts) on the flat board: drawn over the picture, from the place the picture was taken
 * (design/arenas/kit.py), and hidden by whatever stands nearer (design/arenas/far.py).
 */
const EYE: V = [0, 13.4, 13.2]
const LOOK: V = [0, 0, -0.75]
/** a 31 mm lens on a 36 mm film, 16 to 9 */
const LENS: [number, number] = [(2 * 31) / 36, ((2 * 31) / 36) * (16 / 9)]
const less = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const long = Math.hypot(...less(LOOK, EYE))
const ahead = less(LOOK, EYE).map((v) => v / long) as V
const side: V = [1, 0, 0]
const up: V = [0, -ahead[2], ahead[1]]
const VIEW = [side[0], up[0], -ahead[0], 0, side[1], up[1], -ahead[1], 0, side[2], up[2], -ahead[2], 0, -dot(side, EYE), -dot(up, EYE), dot(ahead, EYE), 1]
const SAME = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

/** Where a place in the room is in its picture: 0 to 1 from the left and from the top, and how large a meter is there. */
export function inPicture(p: V): [number, number, number] {
  const d = less(p, EYE)
  const far = dot(d, ahead)
  return [0.5 + (dot(d, side) / far) * LENS[0] * 0.5, 0.5 - (dot(d, up) / far) * LENS[1] * 0.5, (LENS[0] * 0.5) / far]
}
/** The part of the picture that shows when it covers a window of this shape. */
export const coverOf = (w: number, h: number): [number, number] => { const k = w / h / (16 / 9); return [Math.min(1, k), Math.min(1, 1 / k)] }

const program = (g: WebGL2RenderingContext, vertex: string, fragment: string) => {
  const p = g.createProgram()!
  for (const [kind, text] of [[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]] as const) {
    const s = g.createShader(kind)!
    g.shaderSource(s, `#version 300 es\n#define FLAT\n${text}`)
    g.compileShader(s)
    g.attachShader(p, s)
  }
  g.linkProgram(p)
  if (g.getProgramParameter(p, g.LINK_STATUS)) return p
  if (import.meta.env.DEV || '__catTest' in window) console.error(g.getProgramInfoLog(p), ...g.getAttachedShaders(p)!.map((s) => g.getShaderInfoLog(s)))
  return null
}

let lamps: Promise<Record<string, number[][]>> | null = null

/** Lets a room's animals live in `box`; returns how to end it. */
export function runPets(arena: string, file: string, box: HTMLElement, dim: number): () => void {
  const all = creaturesOf(arena)
  if (!all.length) return () => {}
  const canvas = document.createElement('canvas')
  canvas.className = 'room-pets'
  let frame = 0
  let gone = false
  let g: WebGL2RenderingContext | null = null
  const stop = () => {
    if (gone) return
    gone = true
    cancelAnimationFrame(frame)
    removeEventListener('click', poke)
    g?.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.remove()
  }
  /** the middle of an animal on the screen, and how far around it a click counts */
  const place = (one: Creature, foot: V): [number, number, number] => {
    const r = box.getBoundingClientRect()
    const [w, h] = coverOf(r.width, r.height)
    const [x, y, k] = inPicture([foot[0], foot[1] + 0.18 * one.size, foot[2]])
    return [r.left + ((x - 0.5) / w + 0.5) * r.width, r.top + ((y - 0.5) / h + 0.5) * r.height, Math.max(18, (Math.max(0.3, 0.24 * one.size) * k * r.width) / w)]
  }
  const feet = all.map((one) => one.life.joints(new Float32Array(one.joints * 3)).foot)
  const poke = (e: MouseEvent) => {
    // a card, a button or a window over it means itself
    if (!(e.target instanceof Element) || getComputedStyle(e.target).cursor === 'pointer' || e.target.closest('[role="dialog"], dialog, button, input, .pp, .pp-head')) return
    const hit = all.find((one, i) => { const [x, y, near] = place(one, feet[i]); return !one.life.away() && Math.hypot(e.clientX - x, e.clientY - y) < near })
    if (!hit) return
    hit.life.touch()
    playRoom(hit.sound, (rate) => touch(hit.sound, rate), (e.clientX / innerWidth) * 2 - 1)
  }
  const start = async () => {
    lamps ??= fetch(new URL('arenas/lamps.json', document.baseURI)).then((r) => r.json())
    lamps.catch(() => (lamps = null))
    const far = new Image()
    far.src = file.replace('.webp', '-far.webp')
    const [lit] = await Promise.all([lamps, far.decode()])
    if (gone) return
    g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!g) return
    const gl = g
    const { at, of } = lampsFor(lit[arena] ?? [])
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, far)
    // no blur: between two things there is nothing half as far
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.bindVertexArray(gl.createVertexArray())
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), gl.STATIC_DRAW)
    const drawn = all.map((one) => {
      const passes = [program(gl, one.vertex, one.shade), program(gl, one.vertex, one.look)].map((p, i) => {
        if (!p) return null
        gl.useProgram(p)
        const u = (n: string) => gl.getUniformLocation(p, n)
        const where = gl.getAttribLocation(p, 'position')
        gl.enableVertexAttribArray(where)
        gl.vertexAttribPointer(where, 3, gl.FLOAT, false, 0, 0)
        gl.uniformMatrix4fv(u('modelMatrix'), false, SAME)
        gl.uniformMatrix4fv(u('viewMatrix'), false, VIEW)
        gl.uniform3fv(u('cameraPosition'), EYE)
        gl.uniform1f(u('size'), one.size)
        gl.uniform1f(u('dim'), dim)
        gl.uniform1f(u('lies'), i ? 0 : 1)
        gl.uniform3fv(u('ambient'), AMBIENT)
        gl.uniform3fv(u('coat'), one.coat.flat())
        gl.uniform4fv(u('lampAt'), at)
        gl.uniform3fv(u('lampOf'), of)
        return { p, J: u('J'), foot: u('foot'), open: u('open'), t: u('t'), glow: u('glow'), fit: u('fit'), lens: u('projectionMatrix') }
      })
      return { one, passes, J: new Float32Array(one.joints * 3), glow: 0 }
    })
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    canvas.addEventListener('webglcontextlost', stop)
    box.append(canvas)
    if ('__catTest' in window) Object.assign(window, { __cat: all[0].life, __petAt: () => all.map((one, i) => ({ kind: one.kind, at: place(one, feet[i]), away: one.life.away() })) })
    addEventListener('click', poke)
    let last = 0
    let slow = 0
    let bright = false
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const took = now - last
      if (took < 30 || document.hidden) return
      last = now
      // too slow for this device: gone, like the moving room itself (LiveArena.tsx)
      slow = Math.max(0, slow + (took > 120 && took < 1000 ? took : -took))
      if (slow > 3000 && !('__catTest' in window)) return stop()
      const k = Math.min(devicePixelRatio || 1, 1920 / Math.max(1, box.clientWidth))
      const [w, h] = [Math.round(box.clientWidth * k), Math.round(box.clientHeight * k)]
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h]
      gl.viewport(0, 0, w, h)
      gl.clear(gl.COLOR_BUFFER_BIT)
      const fit = coverOf(w, h)
      const lens = [LENS[0] / fit[0], 0, 0, 0, 0, LENS[1] / fit[1], 0, 0, 0, 0, -1.004, -1, 0, 0, -0.2, 0]
      const flash = boltAt(now / 1000, stirNow().flare) > 0.5
      drawn.forEach((d, i) => {
        const { life } = d.one
        if (flash && !bright && d.one.starts) life.touch()
        life.tell(took / 1000)
        const { foot } = life.joints(d.J)
        feet[i] = foot
        d.glow += ((life.flees() ? 1 : 0) - d.glow) * Math.min(1, took / 330)
        if (life.away()) return
        for (const u of d.passes) {
          if (!u) continue
          gl.useProgram(u.p)
          gl.uniform3fv(u.J, d.J)
          gl.uniform3fv(u.foot, foot)
          gl.uniform1f(u.open, life.eyes())
          gl.uniform1f(u.t, now / 1000)
          gl.uniform1f(u.glow, d.glow)
          gl.uniform2fv(u.fit, fit)
          gl.uniformMatrix4fv(u.lens, false, lens)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        }
      })
      bright = flash
    }
    frame = requestAnimationFrame(draw)
  }
  start().catch(stop)
  return stop
}
