/**
 * Whether this browser can show the 3D table well. A phone screen, a browser without WebGL 2, or a software renderer
 * (no graphics card in use) gets the flat board, with the reason shown on the 3D button.
 */
export type NoThreeD = 'phone' | 'no-webgl' | 'software' | null

export const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i
const FORCE = 'xmage.force3d'

let cached: NoThreeD | undefined

export function why3dUnavailable(): NoThreeD {
  if (cached !== undefined) return cached
  cached = detect()
  return cached
}

function detect(): NoThreeD {
  try {
    // for tests, whose headless browser draws in software
    if (localStorage.getItem(FORCE) === '1') return null
  } catch {
    // storage blocked: no override
  }
  if (typeof window === 'undefined') return 'no-webgl'
  if (window.matchMedia?.('(max-width: 960px)').matches) return 'phone'
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2')
  if (!gl) return 'no-webgl'
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return SOFTWARE.test(renderer) ? 'software' : null
}

export const NO_3D_TEXT: Record<Exclude<NoThreeD, null>, string> = {
  phone: 'The 3D table needs a larger screen than a phone',
  'no-webgl': 'This browser cannot draw 3D (no WebGL 2)',
  software: 'This browser draws 3D without the graphics card, which would be too slow. Turn on hardware acceleration in the browser settings to use the 3D table',
}
