import { useEffect, useState } from 'react'
import { SOFTWARE } from './webgl'

/** Which look suits this device, High detail or Regular, and why, in words for the player. */
export interface Advice { high: boolean; why: string }

/** what was found out: `ms` is how long the test picture took; undefined when it was not drawn */
export interface Found { reduced: boolean; webgl: boolean; renderer: string; ms?: number }

// shortcut: one line for all devices, set where a frame still has room for the game itself; measure more devices to refine it
export const SLOW_MS = 8

export function advise({ reduced, webgl, renderer, ms }: Found): Advice {
  if (reduced) return { high: false, why: 'Your system asks for less motion, and High detail is all about motion.' }
  if (!webgl) return { high: false, why: 'This browser cannot draw High detail.' }
  if (SOFTWARE.test(renderer)) return { high: false, why: 'This browser draws without the graphics card. Turn on hardware acceleration in its settings to use High detail.' }
  if (ms === undefined || ms > SLOW_MS) return { high: false, why: 'High detail could make games stutter on this device.' }
  return { high: true, why: 'This device drew our test picture fast enough for High detail.' }
}

const VS = '#version 300 es\nvoid main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0, 1); }'
// about the work of the light, the smoke and a moving room in one frame
const FS = `#version 300 es
precision highp float; uniform float t; out vec4 o;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() { vec2 p = gl_FragCoord.xy * .01 + t; float v = 0.; for (int i = 0; i < 20; i++) { p = mat2(.8, .6, -.6, .8) * p * 1.1 + v; v += n(p) * .05; } o = vec4(v); }`

async function find(): Promise<Found> {
  const found: Found = { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, webgl: false, renderer: '' }
  const canvas = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 })
  const g = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!g) return found
  try {
    const info = g.getExtension('WEBGL_debug_renderer_info')
    found.renderer = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
    // the light layer needs it
    found.webgl = !!g.getExtension('EXT_color_buffer_float')
    if (!found.webgl || found.reduced || SOFTWARE.test(found.renderer)) return found
    const program = g.createProgram()
    for (const [kind, text] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
      const s = g.createShader(kind)!
      g.shaderSource(s, text)
      g.compileShader(s)
      g.attachShader(program, s)
    }
    g.linkProgram(program)
    if (!g.getProgramParameter(program, g.LINK_STATUS)) return found
    g.useProgram(program)
    const at = g.getUniformLocation(program, 't')
    const pixel = new Uint8Array(4)
    const times: number[] = []
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 16))
      const from = performance.now()
      g.uniform1f(at, i)
      g.drawArrays(g.TRIANGLES, 0, 3)
      // reading a pixel back waits until the picture is drawn
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, pixel)
      const took = performance.now() - from
      // the first ones also wake the card up
      if (i > 2) times.push(took)
      if (took > 150 && i) break
    }
    // the best of them: other work on the computer only ever adds time
    if (times.length) found.ms = Math.min(...times)
    return found
  } finally {
    g.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

let asked: Promise<Advice> | null = null

let took: number | undefined
/** how long the test picture took, once askAdvice is through; undefined where the graphics card cannot be used */
export const foundMs = () => took
/** The advice for this device, tested once per visit. */
export const askAdvice = () => (asked ??= find().then((f) => ((took = SOFTWARE.test(f.renderer) ? undefined : f.ms), advise(f)), () => advise({ reduced: false, webgl: false, renderer: '' })))

/** The same for a component; null while the test runs. */
export function useAdvice(): Advice | null {
  const [advice, setAdvice] = useState<Advice | null>(null)
  useEffect(() => {
    let gone = false
    void askAdvice().then((a) => !gone && setAdvice(a))
    return () => void (gone = true)
  }, [])
  return advice
}
