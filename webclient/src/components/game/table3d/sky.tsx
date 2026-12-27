import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { BackSide, GLSL3, RawShaderMaterial, Vector3 } from 'three'
import { LIB } from '../arena/looks'
import { useLive } from '../arena/LiveArena'
import { stirNow } from '../arena/stir'

type C = [number, number, number]
/** What lies beyond an open-air room, in screen colors. `below`: clouds seen from above, the sea, ground in mist, or only more stars, a city at night. */
type Beyond = { high: C; edge: C; below: 'clouds' | 'sea' | 'mist' | 'space' | 'city'; deep: C; tops: C; stars?: number; moon?: C; veil?: number; /** the color of far lightning, which also follows a great hit */ storm?: C; /** northern lights: how strong */ aurora?: number }

const BEYOND: Record<string, Beyond> = {
  skytemple: { high: [0.44, 0.34, 0.6], edge: [0.96, 0.74, 0.66], below: 'clouds', deep: [0.4, 0.28, 0.55], tops: [1, 0.88, 0.86], veil: 0.5 },
  sanctum: { high: [0.02, 0.015, 0.08], edge: [0.12, 0.06, 0.26], below: 'space', deep: [0.015, 0.012, 0.06], tops: [0.42, 0.2, 0.62], stars: 1, veil: 0.35 },
  shrine: { high: [0.03, 0.05, 0.13], edge: [0.17, 0.18, 0.31], below: 'mist', deep: [0.06, 0.07, 0.13], tops: [0.15, 0.16, 0.26], stars: 0.8, moon: [-0.3, 0.3, -1], veil: 0.3 },
  galleon: { high: [0.02, 0.04, 0.1], edge: [0.13, 0.19, 0.3], below: 'sea', deep: [0.012, 0.03, 0.07], tops: [0.2, 0.29, 0.42], stars: 0.8, moon: [-0.45, 0.28, -1], veil: 0.4, storm: [0.3, 0.38, 0.55] },
  colosseum: { high: [0.3, 0.3, 0.52], edge: [0.93, 0.62, 0.42], below: 'mist', deep: [0.26, 0.17, 0.15], tops: [0.5, 0.33, 0.26], veil: 0.6 },
  stardeck: { high: [0.006, 0.012, 0.03], edge: [0.015, 0.045, 0.075], below: 'space', deep: [0.004, 0.008, 0.02], tops: [0.05, 0.3, 0.36], stars: 1, veil: 0.12 },
  skyline: { high: [0.03, 0.03, 0.08], edge: [0.24, 0.11, 0.17], below: 'city', deep: [0.05, 0.03, 0.07], tops: [0.3, 0.14, 0.18], veil: 0.5 },
  desert: { high: [0.2, 0.17, 0.34], edge: [0.85, 0.48, 0.3], below: 'mist', deep: [0.24, 0.14, 0.1], tops: [0.45, 0.27, 0.18], veil: 0.4 },
  graveyard: { high: [0.02, 0.035, 0.09], edge: [0.12, 0.17, 0.27], below: 'mist', deep: [0.03, 0.05, 0.08], tops: [0.12, 0.17, 0.24], stars: 0.5, moon: [0.35, 0.32, -1], veil: 0.7 },
  blackspire: { high: [0.05, 0.02, 0.03], edge: [0.42, 0.12, 0.06], below: 'mist', deep: [0.06, 0.02, 0.02], tops: [0.3, 0.09, 0.04], veil: 1, storm: [0.9, 0.34, 0.16] },
  grove: { high: [0.01, 0.03, 0.03], edge: [0.05, 0.13, 0.1], below: 'mist', deep: [0.015, 0.04, 0.03], tops: [0.05, 0.12, 0.08], veil: 0.3 },
  icehall: { high: [0.01, 0.02, 0.07], edge: [0.03, 0.1, 0.15], below: 'mist', deep: [0.015, 0.03, 0.06], tops: [0.05, 0.1, 0.16], stars: 0.8, veil: 0.12, aurora: 1 },
}
/** whether a room is open to the sky */
export const roofless = (arena: string) => arena in BEYOND

const V = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; in vec3 position; out vec3 way;
void main() { way = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; gl_Position.z *= .99999; }`
const F = `${LIB.replace('#version 300 es', '')} in vec3 way; out vec4 o; uniform vec3 high, edge, deep, tops, moon, storm; uniform float stars, veil, below, aurora;
float heap(vec2 p) { float a = .55, v = 0.; for (int i = 0; i < 4; i++) { v += a * (1. - pow(abs(2. * ns(p) - 1.), 1.4)); p = mat2(.8, .6, -.6, .8) * p * 2.1 + 5.3; a *= .45; } return v; }
float star(vec3 d) { vec2 q = vec2(atan(d.x, -d.z) * (d.y > -.6 ? 38. : 24.), d.y * 46.), i = floor(q); float h = h1(i);
  return step(.86, h) * ss(.13, .0, length(fract(q) - .5 - (vec2(h1(i + 3.), h1(i + 8.)) - .5) * .6)) * (.35 + .65 * h1(i + 5.)) * (.8 + .2 * sin(t * (1. + h * 2.) + h * 40.)); }
// four rows of stepped towers around the roof, the far ones in the haze; they go on down to the lit streets
vec3 city(vec3 d, vec3 c) {
  float h = d.y / max(.05, length(d.xz)), a = atan(d.x, -d.z) / 6.28318;
  c = mix(c, tops * .9, ss(-.25, -1.6, h));
  for (int i = 0; i < 4; i++) {
    float k = float(i), n = 104. - 24. * k, x = a * n, id = mod(floor(x), n) + 200. * k, r = h1(vec2(id, 3.)), f = fract(x) - .5;
    float top = .3 - .055 * k + .2 * r * r, v = top - h, wide = v < .035 ? .14 : v < .1 ? .27 : .36 + .12 * h1(vec2(id, 9.));
    if (v < 0. || abs(f) > wide) { if (r > .72 && v > -.07 && abs(f) < .012) c = mix(edge, vec3(.03, .03, .06), .5 + .15 * k); continue; }
    vec3 wall = mix(vec3(.014, .016, .04), edge * .62, .72 - .2 * k) * (f > wide * .3 ? .72 : 1.);
    vec2 w = vec2(f * (9. + 3. * k), h * (62. - 9. * k)), q = fract(w) - .5; float on = h1(floor(w) + id * 7.);
    float pane = ss(.32, .24, abs(q.x)) * ss(.34, .24, abs(q.y)) * step(.58, on) * ss(.012, .02, v) * step(abs(f), wide - .03);
    vec3 glow = h1(vec2(id, 5.)) > .75 ? vec3(.5, .72, .95) : vec3(1., .7, .38);
    c = mix(wall + glow * pane * (.25 + .5 * fract(on * 37.)) * (.45 + .18 * k), tops * .7, ss(-.3, -1.8, h));
  }
  return c;
}
void main() { vec3 d = normalize(way), m = normalize(moon); float has = step(.01, dot(moon, moon)), up = d.y, disc = dot(d, m) * has; vec3 c;
  if (up > 0.) {
    c = mix(edge, high, pow(ss(0., .75, up), .6));
    c += stars * star(d) * ss(.02, .2, up);
    vec2 p = d.xz / (up + .22) * 1.5 + vec2(t * .006, 0.); float n = ss(.42, .85, fbm(p) + .1 * fbm(p * 3.)); c = mix(c, mix(tops, edge, .35), n * veil * ss(0., .12, up));
    if (aurora > .0) { // curtains of light high up, folded by the wind: each a thin line on a far ceiling, with rays that reach up from it
      vec3 lit = vec3(0); for (int i = 0; i < 24; i++) { float h = float(i) / 24.; vec2 q = d.xz / (up + .16) * (1. + h * .5) * .7 + vec2(t * .008, 3.); q += .5 * vec2(ns(q * 1.1 + t * .02), ns(q * 1.1 + 7.));
        float fold = pow(max(0., 1. - abs(2. * ns(q * vec2(.9, 1.3)) - 1.)), 14.), rays = .25 + 1.1 * pow(ns(vec2(q.x * 16. - q.y * 11., t * .15)), 1.6); lit += fold * rays * mix(vec3(.1, .9, .5), vec3(.35, .22, .9), ss(.15, .8, h)) * exp(-h * 2.4); }
      c += aurora * lit * .3 * ss(.0, .16, up); }
    c = mix(c, vec3(.93, .94, .9) * (.86 + .14 * fbm(d.xy * 60.)), ss(.9984, .9988, disc)); c += vec3(.35, .4, .5) * has * (.5 * pow(max(0., disc), 260.) + .22 * pow(max(0., disc), 24.));
  } else {
    float far = 1. / max(.03, -up); vec2 p = d.xz * far * 1.1; float fade = exp(-far * .13);
    if (below > 2.5) { // space: ribbons of a far nebula between the stars
      vec2 w = d.xz * 2.2 / (.35 - up) + t * .003; w += .8 * vec2(fbm(w * 1.6), fbm(w * 1.6 + 7.)); float n = pow(1. - abs(2. * fbm(w) - .95), 5.); c = mix(high, edge, fbm(w * .7 + 3.)) + tops * n * .75 * fbm(w * 2.6 + 2.);
      c += star(d); fade = exp(-far * .05);
    } else if (below > 1.5) { // the sea: long swells, small waves on them, and the moon broken up in both
      vec2 w = p * 3.; float a = fbm(w + vec2(t * .12, t * .2)), b = fbm(w * 3.1 + vec2(-t * .3, t * .24)), slope = fbm(w + vec2(.12, .2) + vec2(t * .12, t * .2)) - a;
      c = mix(deep, tops, clamp(.12 + slope * 3.2 + .34 * (b - .45), 0., .75));
      float glint = pow(max(0., 1. - abs(atan(d.x, -d.z) - atan(m.x, -m.z)) * 2.6), 2.) * has; c += vec3(.7, .76, .8) * glint * ss(.56, .74, b + .35 * slope + .08 * a) * .75;
    } else if (below > .5) { // clouds from above: heaps on heaps, the light on one side of each
      vec2 w = p * .8 + vec2(t * .012, 0.); w += .7 * vec2(fbm(w * .9 + 4.), fbm(w * .9 + 9.)); float a = heap(w), b = heap(w + vec2(.09, -.13)), hill = fbm(w * .55 + 20.);
      c = mix(deep, tops, clamp(.1 + .62 * ss(.3, .75, a * .6 + hill * .62) + (a - b) * 1.7, 0., 1.)); fade = exp(-far * .09);
    } else { vec2 w = p * .5 + vec2(t * .015, t * .006); c = mix(deep, tops, ss(.35, .75, fbm(w + .6 * fbm(w * 2.)))); }
    c = mix(edge, c, fade);
  }
  if (below < -.5) c = city(d, c);
  // lightning only behind one part of the clouds: a whole sky that flashes hurts the eyes
  float glare = bolt(); if (glare > .01) { float a = atan(d.x, -d.z) - (h1(vec2(floor(t * .09), 5.)) - .5) * 1.7; glare *= .6 * exp(-a * a * 9.) * exp(-abs(up - .12) * 3.5); c += storm * glare * (.2 + 1.3 * ss(.35, .75, fbm(d.xz / (abs(up) + .3) * 3.))); }
  c += (h1(gl_FragCoord.xy) - .5) / 200.; o = vec4(c * min(1., dim * 1.1), 1.); }`

/** The sky around an open-air room, and what lies under it; nothing for a room with walls. */
export function Sky({ arena }: { arena: string }) {
  const live = useLive()
  const look = BEYOND[arena]
  const made = useMemo(() => look && new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: V, fragmentShader: F, side: BackSide, depthWrite: false,
    uniforms: {
      t: { value: 3 }, flare: { value: 0 }, dim: { value: 0.86 }, stars: { value: look.stars ?? 0 }, veil: { value: look.veil ?? 0 }, aurora: { value: look.aurora ?? 0 }, below: { value: { mist: 0, clouds: 1, sea: 2, space: 3, city: -1 }[look.below] },
      ...Object.fromEntries((['high', 'edge', 'deep', 'tops', 'moon', 'storm'] as const).map((k) => [k, { value: new Vector3(...(look[k] ?? [0, 0, 0])) }])),
    },
  }), [look])
  useEffect(() => () => made?.dispose(), [made])
  useFrame(() => {
    if (!made || !live) return
    made.uniforms.t.value = performance.now() / 1000
    made.uniforms.flare.value = stirNow().flare
  })
  // after the room, so only what shows past it is worked out
  return made ? (
    <mesh material={made} frustumCulled={false} renderOrder={-2} raycast={() => null}>
      <sphereGeometry args={[1, 24, 16]} />
    </mesh>
  ) : null
}
