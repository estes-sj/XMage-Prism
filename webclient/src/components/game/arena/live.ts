import { playingNow } from '../../../lib/sound/bard'
import { FLAME } from '../fx/flames'
import { stirNow } from './stir'

/**
 * Draws a painted room that moves: its steady light and its flickering light are two pictures (design/arenas), added
 * here with the second one alive, so a fire lights the whole room as it burns. Flames, fans, arcs and lava are shaders
 * at the places the room lists.
 */
export type Mark = { kind: 'flame' | 'fire' | 'fan' | 'arc' | 'window' | 'pulse' | 'lava' | 'water' | 'shaft' | 'spout' | 'bubbles' | 'jelly' | 'ghost' | 'bats' | 'rumble' | 'sway' | 'bard' | 'smoke' | 'dragon' | 'hand'; at: [number, number][]; color?: [number, number, number]; speed?: number }

export const KINDS: Mark['kind'][] = ['flame', 'fire', 'fan', 'arc', 'window', 'pulse', 'lava', 'water', 'shaft', 'spout', 'bubbles', 'jelly', 'ghost', 'bats', 'rumble', 'smoke', 'hand']

/** how many places of the picture itself can move: air over a fire, plants in a current, ground that shakes */
const ZONES = 32

export const LIB = `#version 300 es
precision highp float; uniform float t; uniform sampler2D A, B; uniform float dim, flare, zap, low; uniform vec3 wash, omen;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 4; i++) { v += a * ns(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; a *= .5; } return v; }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)) * 4.; }
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
${FLAME}
// an arc strikes for a third of a second, now and then; its light and its line ask the same clock
float strike(float seed) { float k = t * .55 + seed * 7.; float f = fract(k); return step(.45, h1(vec2(floor(k), seed))) * step(f, .3) * (.45 + .55 * h1(vec2(floor(t * 24.), seed))) * ss(.3, .16, f); }
float arc(float seed) { return max(strike(seed), zap * (.6 + .4 * h1(vec2(floor(t * 30.), seed)))); }
// how bright the fires burn: more after a big hit, less once players are out
#define LIVE ((1. + 1.1 * flare) * low)
// the ground shakes for two seconds, now and then; the picture and the clods of earth ask the same clock
// omen: how far awake, seconds since the last death, deaths so far. Two of the five hands answer a death, in turn
bool called(float place) { float n = mod(omen.z, 5.); return (place == n || place == mod(n + 2., 5.)) && omen.y > 0. && omen.y < 6.; }
float quake(float seed) { float k = t * .1 + seed * 7., f = fract(k); return step(.3, h1(vec2(floor(k), seed))) * ss(0., .03, f) * ss(.24, .1, f); }
// what sleeps breathes slowly, and lifts its head when it wakes
float breath() { return .5 + .5 * sin(t * .9); }
// its lids: nearly shut asleep, a slow blink, wide open awake
float lids() { float b = fract(t * .11); return mix(.3 + .08 * breath(), 1., omen.x) * (1. - .95 * ss(.0, .012, b) * ss(.045, .02, b)); }
float flick(vec2 p) { return .8 + .28 * ns(p * 3.5 + vec2(t * 1.9, 3.)) + .16 * ns(p * 5. + vec2(9., t * 5.3)); }
`
const ROOM_V = `#version 300 es
uniform vec4 fit; out vec2 uv; void main() { vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = (v - .5) * fit.zw + .5 + fit.xy; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
const ROOM_F = `${LIB} in vec2 uv; out vec4 o; uniform float arcs;
uniform vec4 Z[${ZONES}]; uniform vec3 K[${ZONES}]; uniform int zones; uniform vec3 song;
// Z: the middle of its foot, half its width, its height; K: 0 air over a fire, 1 sways, 2 shakes, 3 the bard, 4 his hand, 5 a sleeper's head, 6 its eye; seed; speed
void main() { vec2 p = uv; float near = 0., shut = 0., eye = 0.;
  for (int i = 0; i < zones; i++) { vec2 d = (uv - Z[i].xy) / Z[i].zw; float up = -d.y, r = K[i].y; if (abs(d.x) > 3. || up < -1.5 || up > 3.) continue;
    if (K[i].x < .5) { near += exp(-dot(d * vec2(.9, .8), d * vec2(.9, .8))) * (ns(vec2(t * 6.5, r * 40.)) + .5 * ns(vec2(t * 15., r * 9.)) - .75); float w = exp(-d.x * d.x * 2.) * ss(.5, 1., up) * ss(3., 1.3, up); p.x += (ns(vec2(uv.x * 90., uv.y * 70. + t * 2.6)) - .5) * .0036 * w; }
    else if (K[i].x < 1.5) { float w = ss(1.1, .6, abs(d.x)) * ss(0., .1, up) * ss(1.25, .95, up); p.x -= sin(t * K[i].z + up * 2.2 + r * 6.3 + uv.x * 30.) * up * up * Z[i].z * .22 * w; }
    else if (K[i].x > 5.5) { if (length(d) < 1.) { eye = 1.; shut = ss(-.12, .12, up - 2. * lids() + 1.); } }
    else if (K[i].x > 4.5) { float w = ss(1.5, .7, abs(d.x)) * ss(-.25, .2, up) * ss(1.5, .8, up); p.y += Z[i].w * w * (.022 * breath() + .05 * omen.x); p.x -= d.x * Z[i].z * .012 * w * breath(); }
    else if (K[i].x > 3.5) p.y -= cos(song.z * 3.14159) * Z[i].w * .42 * exp(-dot(d, d) * 1.4) * song.x;
    else if (K[i].x > 2.5) { float w = ss(1.2, .7, abs(d.x)) * ss(0., .12, up) * ss(1.4, 1.1, up) * song.x, b = song.y * 3.14159; p.x -= sin(b) * up * up * Z[i].z * .1 * w; p.y += abs(sin(b)) * up * Z[i].w * .022 * w; }
    else { float w = ss(1.15, .5, length(d * vec2(1., 1.) + vec2(0, .5))) * quake(r); p += (vec2(h1(vec2(floor(t * 28.), r)), h1(vec2(r, floor(t * 28.)))) - .5) * vec2(.004, .006) * w; p.y += Z[i].w * .1 * w * (.6 + .4 * sin(t * 9.)); } }
  float k = arcs > .5 ? .55 + 1.5 * max(arc(1.), arc(2.)) + .5 * flare : (flick(uv) + .55 * near) * LIVE; vec3 a = lin(texture(A, p).rgb), b = lin(texture(B, p).rgb) * max(.2, k); b = mix(b * (1. + 1.2 * omen.x * eye), vec3(.1, .011, .008), shut * ss(.12, .4, b.r - 1.6 * b.b)); float w = max(wash.r, max(wash.g, wash.b)); vec3 c = a + b; c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  o = vec4(tone(c) * dim, 1); }`
const MARK_V = `#version 300 es
layout(location = 0) in vec3 p; layout(location = 1) in vec3 q; layout(location = 2) in vec4 a; layout(location = 3) in vec3 c;
uniform vec4 fit; out vec3 w; flat out vec4 s; flat out vec3 col; void main() { w = q; s = a; col = c; vec2 v = (p.xy - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
// s: kind, seed, width over height, speed
export const MARK_F = `${LIB} in vec3 w; flat in vec4 s; flat in vec3 col; out vec4 o;
// one bone, thicker at its ends: keeps the nearest of all in z, with the way it faces
void bone(vec2 p, vec2 a, vec2 b, float ra, float rb, float lift, inout float z, inout vec3 n, inout float knob) { vec2 q = b - a; float h = clamp(dot(p - a, q) / dot(q, q), 0., 1.), e = abs(h - .5) * 2., R = mix(ra, rb, h) * (.72 + .42 * e * e * e); vec2 d = (p - a - q * h) / R; float l = dot(d, d); if (l > 1.) return; float y = lift + R * sqrt(1. - l); if (y > z) { z = y; n = vec3(d, sqrt(1. - l)); knob = e; } }
// a hand of bones digs itself out of a grave, gropes about and is drawn back down
vec4 hand(vec2 p, float r, float T) { float up = ss(0., .9, T) * ss(5.2, 4., T), side = r < .5 ? -1. : 1.; if (up <= 0.) return vec4(0); p.x *= side; p.x -= .012 * sin(T * 13.) * ss(1.2, .2, T);
  float lean = .14 * sin(T * 1.5) * up + .1, z = -1., knob = 0.; vec3 n = vec3(0); vec2 el = vec2(-.03, -.52 + .56 * up), wr = el + .38 * vec2(sin(lean), cos(lean)); float turn = lean + .3 * sin(T * 1.5 + .9) - .05;
  bone(p, el + vec2(-.042, 0.), wr + vec2(-.03, 0.), .042, .034, .0, z, n, knob); bone(p, el + vec2(.045, 0.), wr + vec2(.032, 0.), .036, .032, .01, z, n, knob);
  mat2 M = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)); // the hand's own axes, up along it
  bone(p, wr + M * vec2(-.045, .012), wr + M * vec2(.045, .012), .034, .034, .015, z, n, knob); // the wrist
  for (float i = 0.; i < 5.; i++) { bool th = i > 3.5; float a = th ? 1. : (i - 1.5) * .17, L = th ? .095 : .118 - .013 * abs(i - 1.2), grab = .5 + .5 * sin(T * 3.1 - i * .55), curl = (th ? .4 : .12 + .55 * grab) * ss(.6, 1.5, T) + (th ? 0. : .9 * ss(3.6, 4.4, T));
    vec2 j0 = wr + M * vec2((i - 1.5) * .024, .025), j = j0 + M * (vec2(sin(a), cos(a)) * (th ? .09 : .15)); bone(p, j0, j, .026, .026, .02, z, n, knob);
    float b = a; for (float k = 0.; k < 3.; k++) { if (th && k > 1.5) break; float len = L * (1. - .2 * k) * (1. - .45 * curl * (th ? 0. : 1.)); b += th ? -.3 * curl : (i - 1.5) * .06 - curl * .16; vec2 e = j + M * (vec2(sin(b), cos(b)) * len); bone(p, j, e, .0255 - .003 * k, .0225 - .005 * k, .03 + .03 * k * curl, z, n, knob); j = e; } }
  if (z < -.5) return vec4(0); float old = fbm(p * 21. + r * 9.); vec3 N = normalize(n + vec3(old - .5, ns(p * 40.) - .5, 0.) * .35); float lit = max(0., dot(N, normalize(vec3(-.55 * side, .6, .6)))), back = pow(1. - N.z, 2.);
  vec3 c = mix(vec3(.34, .29, .19), vec3(.95, .88, .68), ss(.25, .7, old)) * (.16 + .95 * lit * lit) * (.62 + .38 * ss(.0, .6, knob)) + col * back * .5; c = mix(vec3(.05, .036, .025), c, ss(.03, .26, p.y + .16 * (old - .5))); float a = ss(.02, .06, p.y); return vec4(c * a, a); }
void main() { vec2 u = w.xy / w.z; float r = s.y; int k = int(s.x + .5); vec3 c = vec3(0); float al = 0.;
  vec3 hot = col.r == 1. ? vec3(3.2, 1.9, .7) : col * 1.3; // a flame's own color
  if (k == 0) { // a candle flame: a teardrop that leans, blue at its foot, in a soft halo
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y) * 2.6 - vec2(0, .7); p.x += (ns(vec2(t * 1.7, r * 9.)) - .5) * .5 * ss(0., 1., p.y); float h = 1. + .22 * (ns(vec2(t * 4.1, r * 5.)) - .5);
    float y = p.y / h, wd = .2 * sqrt(max(0., y)) * (1. - y) * 2.1; float body = ss(wd + .05, wd - .06, abs(p.x)) * step(0., y) * step(y, 1.); c = mix(vec3(.25, .4, 1.1), hot, ss(.02, .3, y)) * body; c += hot * vec3(.31, .26, .23) * .34 * exp(-dot(p - vec2(0, .45), p - vec2(0, .45)) * 1.9) * (.8 + .4 * ns(vec2(t * 3., r)));
    c *= ss(0., .25, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
  } else if (k == 1) { // a wood fire, or the fire in a bowl
    // drawn on a wider and taller quad than its place, which leaves room for its light
    vec2 p = vec2((u.x - .5) * 2. * 1.5, (1. - u.y) * 1.45 - .12); float wd = s.z / 1.5 * 1.45, f = heat(p, wd, r);
    vec2 q = vec2(p.x * wd * 3.2, p.y * 2.1 - t * 2.1) + r * 31.; float n = 1. - abs(2. * fbm(q + .8 * vec2(fbm(q * .8 + 3.), 0)) - 1.); f *= .42 + .8 * pow(n, 1.7);
    float foot = ss(-.02, .3, p.y); c = blazing(f, col.r == 1. ? vec3(-1) : col) * (.35 + .65 * foot); al = .72 * ss(.05, .5, f) * foot;
    float beat = .75 + .5 * ns(vec2(t * 6.5, r * 40.)); c += hot * vec3(.3, .2, .12) * .3 * exp(-dot(p * vec2(1.1, 1.7) - vec2(0, .5), p * vec2(1.1, 1.7) - vec2(0, .5)) * 1.8) * beat;
    c += hot * vec3(.34, .17, .08) * .5 * exp(-dot(p * vec2(1.25, 7.), p * vec2(1.25, 7.))) * beat; // the glow in its bed
    c *= ss(0., .2, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y + .12)));
  } else if (k == 2) { // a fan behind its grille: curved blades that catch the light
    vec2 p = u * 2. - 1.; float d = length(p), a = atan(p.y, p.x) + t * s.w + d * .9; if (d > 1.) discard; float b = fract(a / 6.28318 * 14.); float lit = .25 + .75 * pow(b, 1.6); vec3 m = mix(vec3(.015), col, lit * ss(.16, .3, d)) ;
    m *= .55 + .45 * dot(normalize(p + .001), vec2(-.5, -.8)); m = mix(m, col * 1.7, ss(.2, .17, d) * (.5 + .5 * (1. - d / .2))); m *= ss(0., .04, abs(b - .5) < .5 ? min(b, 1. - b) : 0.) ; c = m; al = ss(1., .97, d);
  } else if (k == 3) { // an arc between two points
    float on = arc(1. + step(.5, r)); vec2 p = vec2(u.x, (u.y - .5) * 2.); float e = sin(3.14159 * p.x), sd = floor(t * 24.); float off = ((fbm(vec2(p.x * 5., sd * 1.7 + r * 30.)) - .5) * 1.1 + (ns(vec2(p.x * 26., sd)) - .5) * .16) * e; float d = abs(p.y - off) + .002;
    c = (vec3(.5, .75, 1.6) * .012 / d + vec3(2.5, 3., 4.) * ss(.035, .0, d)) * on * ss(0., .02, p.x) * ss(1., .98, p.x) * ss(1., .6, abs(p.y));
  } else if (k == 4) { // clouds pass the moon behind the panes
    float n = fbm(vec2(u.x * 2.2 - t * .035, u.y * 2.6) + r * 9.); vec2 m = (u - vec2(.62, .27)) * vec2(1., 1.45); float moon = ss(.115, .1, length(m)); c = col * (moon * 2.4 * (1. - .75 * ss(.45, .7, n)) + .55 * exp(-length(m) * 4.) + .35 * ss(.4, .75, n) * exp(-length(m) * 2.5));
  } else if (k == 5) { // something that glows and breathes
    vec2 p = u * 2. - 1.; float b = .55 + .45 * sin(t * s.w + r * 6.28); c = col * exp(-dot(p, p) * 3.2) * b * ss(1., .7, max(abs(p.x), abs(p.y)));
  } else if (k == 6) { // lava. A fall: streaks that run down. A pool: plates of dark crust that drift, with the glow in the seams between them
    float e = ss(0., .05, min(u.y, 1. - u.y)) * ss(0., .05, min(u.x, 1. - u.x)), hot;
    if (abs(s.w) > .3) { vec2 q = vec2(u.x * 2.2 * s.z, u.y * 7.); q.x -= t * s.w; float n = fbm(q + 1.2 * vec2(fbm(q * .7 + t * .05), fbm(q * .7 + 5.))); hot = pow(1. - abs(n * 2. - 1.), 3.) * .95; }
    else { vec2 q = u * vec2(s.z, 1.) * 4.6 / min(s.z, 1.); q.y -= t * s.w * 2.; q += .55 * vec2(fbm(q * 1.3 + t * .03), fbm(q * 1.3 + 7.));
      vec2 g = floor(q), f = fract(q); float a = 9., b = 9.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 n = vec2(x, y), v = n + .5 + .4 * sin(t * .22 + 6.28 * vec2(h1(g + n), h1(g + n + 31.))) - f; float d = dot(v, v); if (d < a) { b = a; a = d; } else b = min(b, d); }
      float seam = sqrt(b) - sqrt(a), warm = ns(q * .45 + vec2(t * .07, 3.)), skin = fbm(q * 5.);
      hot = exp(-seam * mix(15., 5., warm)) * (.55 + .7 * warm) + .2 * ss(.45, .75, skin * (.6 + warm * .7)) * ss(.5, .1, seam); }
    c = mix(vec3(1.1, .1, .004), vec3(3.4, 1.25, .2), ss(.35, 1.1, hot)) * hot * e;
  } else if (k == 7) { // light on moving water
    vec2 q = vec2(u.x * s.z, u.y * 1.6) * 3.2; float a = ns(q + vec2(t * .3, t * .17)), b = ns(q * 1.6 - vec2(t * .24, -t * .2) + 5.); float g = pow(1. - abs(a + b - 1.), 5.); c = col * g * .4; c *= ss(0., .2, min(u.y, 1. - u.y)) * ss(0., .12, min(u.x, 1. - u.x));
  } else if (k == 9) { // lava that swells, throws up a pillar and falls back in heavy drops
    float w = t * .15 * s.w + r * 7., f = fract(w), e = f / .5; if (e > 1.) discard; float a = floor(w) + r * 13., F = 0.; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y), G = vec2(0);
    // heavy blobs that melt into one body where they touch: a swelling dome, a column behind it, a crown of splashes at its foot
    float dome = ss(0., .16, e) * ss(1., .72, e), lean = (h1(vec2(a, 5.)) - .5) * .34; vec2 d = (p - vec2(0, .012)) / vec2(2.1, 1.); float R = .045 * dome, q = R * R / (dot(d, d) + 1e-5); F += q; G += d * q / (dot(d, d) + 1e-5);
    float old = ss(.42, .9, e); vec2 torn = p + (vec2(fbm(p * vec2(13., 7.) - vec2(0., t * 1.5) + a), fbm(p * 9. - vec2(0., t * 1.2) + a + 9.)) - .5) * vec2(.13, .1) * ss(.0, .25, p.y);
    for (float i = 0.; i < 3.; i++) { float b = h1(vec2(a, i + 40.)), up = (i < 1. ? .62 + .2 * b : .3 + .24 * b) * ss(.03 + .05 * i, .34 + .04 * i, e) * (1. - .98 * ss(.42 + .05 * b, .92, e)); // three jets: one high, two that lean away
      float v = clamp(torn.y / max(up, .001), 0., 1.), out_ = lean + (i < 1. ? 0. : (i - 1.5) * (.9 + .5 * b)); vec2 c0 = vec2(out_ * v * v * up, up * v); d = torn - c0;
      float R_ = mix(i < 1. ? .07 : .045, .006, pow(v, .75)) * (.55 + .95 * ns(vec2(v * 4. * up / .6 - t * 2.4, a + i * 3.))) * ss(0., .12, up) * (1. - .4 * old); q = R_ * R_ / (dot(d, d) + 1e-5); F += q; G += d * q / (dot(d, d) + 1e-5); }
    for (float i = 0.; i < 15.; i++) { float b = h1(vec2(a, i)), b2 = h1(vec2(i, a)), T = (e - .2 - .026 * i) * 2.1; if (T < 0.) continue; // clots that tear loose and fall in their own arcs
      vec2 V = vec2(lean + (b - .5) * 1.1, 1.15 + .62 * b2 - .5 * abs(b - .5)), c0 = V * T - vec2(0., 1.72 * T * T); if (c0.y < -.03) continue; d = p - c0; vec2 g = normalize(V - vec2(0., 3.44 * T)); d = vec2(dot(d, vec2(-g.y, g.x)) * 1.25, dot(d, g) * .62);
      float R_ = .006 + .014 * b2 * b2; q = R_ * R_ / (dot(d, d) + 1e-5); q *= min(1., q / .12); F += q; G += d * q / (dot(d, d) + 1e-5); }
    float in_ = ss(.92, 1.12, F); vec2 n = normalize(G + 1e-5) * sqrt(clamp(1. / max(F, 1.), 0., 1.)); float nz = sqrt(max(0., 1. - dot(n, n))); vec2 on = p * vec2(17., 8.) - vec2(0., t * 1.5) + a;
    // white-hot where it is thick, a dark skin that tears as it cools
    float skin = fbm(on + 1.6 * fbm(on * .7 + 4.)), hot = clamp(.42 + .75 * nz - .5 * e + 1.5 * (skin - .46) - .35 * ss(.1, .75, p.y), 0., 1.3);
    vec3 body = mix(vec3(.05, .012, .008), vec3(1., .085, .006), ss(.12, .42, hot)); body = mix(body, vec3(3., .72, .06), ss(.38, .8, hot)); body = mix(body, vec3(4.2, 2., .5), ss(.82, 1.2, hot));
    body += vec3(1.5, .3, .03) * .35 * max(0., -n.y) * ss(.5, 0., p.y); c = body * in_; al = in_;
    // its light on the air, and the ring that runs over the pool
    c += vec3(1., .2, .025) * (1. - in_) * (.3 * ss(.25, 1., F) + .22 * dome * exp(-length(p * vec2(1.6, 1.)) * 5.)); float run = abs(length(p * vec2(1., 3.6)) - e * .5); c += vec3(2., .5, .06) * .5 * exp(-run * 60.) * ss(1., .3, e) * ss(.05, .2, e) * ss(.13, .02, p.y) * (1. - in_);
    float bx = p.x / .2, rim = ss(0., .03, p.y - .05 * min(1., bx * bx)) * ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .05, u.y); c *= rim; al *= rim;
  } else if (k == 10) { // bubbles that wobble up in a string
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y);
    for (float i = 0.; i < 18.; i++) { float a = h1(vec2(i, r * 50.)), b = h1(vec2(r * 70., i)), y = fract(t * (.045 + .05 * a) * s.w + b), R = (.006 + .017 * a * a) * (.7 + .5 * y); vec2 q = vec2(((b - .5) * .5 + .16 * sin(t * (1.1 + a) + i * 2.4) * y) * s.z, y), d = (p - q) * vec2(1. + .12 * sin(t * 5. + i), 1.); float l = length(d) / R;
      float in_ = ss(0., .06, y) * ss(1., .86, y); c += (col * (.5 * ss(1.12, .95, l) * ss(.55, 1., l) + .1 * ss(1., .9, l)) + vec3(1.3) * ss(.3, .1, length(d / R - vec2(-.35, .4)))) * in_; }
  } else if (k == 11) { // a jellyfish: its bell closes, it climbs, it sinks a little
    float w = t * 1.15 + r * 20., beat = pow(.5 + .5 * sin(w), 2.); vec2 p = vec2((u.x - .5) * s.z, .5 - u.y); vec2 at = vec2(sin(t * .061 * s.w + r * 9.) * .34 * s.z, .2 * sin(t * .083 * s.w + r * 5.) + .035 * sin(w - 1.1) + .09); float tilt = .3 * cos(t * .061 * s.w + r * 9.); p -= at; p = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * p; float S = .115; p /= S;
    float wide = 1.12 - .26 * beat, high = .82 + .2 * beat; vec2 b = vec2(p.x / wide, p.y / high); float d = length(b), rim = -.12 - .06 * cos(b.x * 16.) * (1. - .4 * beat); float bell = ss(1.02, .95, d) * ss(rim - .05, rim + .05, b.y);
    float rib = .5 + .5 * cos(asin(clamp(b.x / max(.2, sqrt(max(.01, 1. - b.y * b.y))), -1., 1.)) * 9.); c = col * bell * (.16 + .75 * pow(d, 5.) + .16 * rib * ss(.1, 1., d)) + col * bell * .8 * exp(-dot(b - vec2(0, .3), b - vec2(0, .3)) * 9.) + vec3(.5) * bell * ss(.22, .0, length(b - vec2(-.4, .55)));
    float dn = -p.y - .05; if (dn > 0.) { for (float i = 0.; i < 9.; i++) { float x = (i - 4.) * .23 * wide * (1. - .1 * dn) + .16 * sin(dn * 2.3 - t * 2.1 + i * 1.7) * min(1., dn), L = 2.5 + 1.1 * h1(vec2(i, r * 9.)); c += col * .5 * ss(.05, .0, abs(p.x - x)) * ss(L, L * .3, dn); }
      for (float i = 0.; i < 3.; i++) { float x = (i - 1.) * .2 + .2 * sin(dn * 3. - t * 1.7 + i * 2.) * dn * .5, g = .13 * ss(1.9, .2, dn) * (.7 + .3 * sin(dn * 14. + i - t * 2.)); c += col * .42 * ss(g + .04, g - .04, abs(p.x - x)) * ss(1.9, 1.2, dn); } }
    c += col * .16 * exp(-dot(p, p) * .28); al = .3 * bell; c *= ss(0., .06, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
  } else if (k == 12) { // a wraith climbs out of its grave: a hood with nothing in it, cloth that frays into mist
    float w = t * .055 * s.w + r * 7., f = fract(w), a = floor(w) + r * 11.; if (f > .62) discard; float e = f / .62, side = h1(vec2(a, 3.)) < .5 ? -1. : 1.; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); p -= vec2(side * .16 * e * s.z + .02 * sin(t * .8 + a), .3 + .28 * ss(0., .8, e) + .012 * sin(t * 1.3)); p /= .23; p.x *= side;
    float y = p.y, low_ = ss(.4, -1.3, y); p.x += .22 * low_ * sin(y * 2.6 + t * 1.2 + a) + (ns(vec2(y * 3. + t * .9, a)) - .5) * .3 * low_ + .1 * (y - .4) * (y - .4) * ss(.3, 1.2, y);
    float hood = .27 * sqrt(max(0., 1. - pow((y - .84) / .4, 2.))), cloak = (.37 - .1 * ss(.35, -.2, y)) * ss(.72, .42, y) * (1. - .75 * ss(-.1, -1.35, y)); float W = max(hood, cloak);
    float fray = (fbm(vec2(p.x * 7. + a, y * 1.6 + t * .3)) - .45) * .5 * ss(.3, -.9, y); float body = ss(W + .03, W - .05, abs(p.x) + fray) * ss(-1.3, -.35, y + .5 * fray) * ss(.0, .06, W);
    vec2 A = vec2(.24, .38), B = vec2(.66, .3 + .07 * sin(t * .9 + a)); float h = clamp(dot(p - A, B - A) / dot(B - A, B - A), 0., 1.); vec2 z = p - mix(A, B, h); float sleeve = ss(.05 + .05 * h, .0, abs(z.x) * .6 + max(z.y, -z.y * mix(.5, .22, h))) ; body = max(body, sleeve * ss(1.02, .9, h + .1 * fray));
    float edge = ss(.0, .16, W - abs(p.x)), folds = pow(1. - abs(2. * fbm(vec2(p.x * 7. + .7 * sin(y * 1.7 + a), y * .8 - t * .22 + a)) - 1.), 1.6); float b = body * (.2 + .75 * folds + .45 * (1. - edge));
    float hollow = ss(1., .72, length((p - vec2(.05, .82)) / vec2(.165, .25))); b *= 1. - .93 * hollow; vec2 E = vec2(abs(p.x - .055) - .062, y - .86); float eyes = exp(-dot(E, E) * 1500.) * hollow;
    float show = ss(0., .22, e) * ss(1., .62, e); c = (col * (b * 1.05 + .1 * exp(-dot(p - vec2(0, .1), p - vec2(0, .1)) * 1.1)) + vec3(1.2, 1.6, 1.4) * eyes) * show; al = (.32 * body + .5 * hollow * body) * show; float rim = ss(0., .12, min(u.x, 1. - u.x)) * ss(0., .1, 1. - u.y); c *= rim; al *= rim;
  } else if (k == 13) { // bats cross in a loose flight
    vec2 p = vec2(u.x * s.z, 1. - u.y); float w = t * .05 * s.w, f = fract(w), way = h1(vec2(floor(w), 1.)) < .5 ? -1. : 1.;
    for (float i = 0.; i < 7.; i++) { float a = h1(vec2(i, floor(w))), b = h1(vec2(floor(w) + 9., i)), x = (f * 2.6 - .25 - .55 * a) * s.z; if (way < 0.) x = s.z - x; vec2 q = vec2(x, .2 + .6 * b + .13 * sin(t * (1.6 + a) + i * 2.) + .05 * sin(t * 4.3 + i)), d = (p - q) / (.07 + .05 * a); if (dot(d, d) > 4.) continue;
      float fl = sin(t * (17. + 6. * b) + i * 3.), X = abs(d.x), top = .16 + fl * .75 * X * (1.35 - X * .55) - .1 * X, low_ = top - .5 * sqrt(max(0., 1. - X * .72)) + .13 * abs(sin(X * 6.8)); float wing = ss(1.4, 1.32, X) * ss(top + .05, top - .03, d.y) * ss(low_ - .05, low_ + .03, d.y); float bd = ss(.2, .13, length(d * vec2(1.25, .62) + vec2(0, .02))), ear = ss(.05, .0, abs(X - .09)) * step(.1, d.y) * ss(.42, .3, d.y); float m = max(wing, max(bd, ear)); c = mix(c, col * (.35 + .9 * ss(top - .16, top, d.y)), m); al = max(al, .95 * m); }
  } else if (k == 14) { // the earth of a grave jumps, dust and a cold light come out of it
    float q = quake(r), f = fract(t * .1 + r * 7.) / .24; if (q <= 0.) discard; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y);
    float dust = fbm(vec2(p.x * 5. + r * 9., p.y * 4. - t * .5)) * exp(-p.x * p.x * 6. / (s.z * s.z * .3)) * ss(.75, .05, p.y) * ss(0., .12, p.y); c = vec3(.3, .29, .26) * dust * dust * 1.5 * q; al = .5 * dust * q;
    float crack = abs(p.y - .1 - .07 * (fbm(vec2(p.x * 7., r * 20.)) - .5) - .05 * sin(p.x * 5.)); c += col * (.012 / (crack + .012) * exp(-p.x * p.x * 12. / (s.z * s.z)) + .35 * exp(-p.y * 5.) * exp(-p.x * p.x * 9. / (s.z * s.z))) * q * (.6 + .4 * h1(vec2(floor(t * 14.), r)));
    for (float i = 0.; i < 10.; i++) { float a = h1(vec2(i, r * 30.)), T = fract(f * 3.2 + a) * .9; vec2 z = vec2((h1(vec2(r * 40., i)) - .5) * .8 * s.z + (a - .5) * .3 * T, .08 + (.75 + .4 * a) * T - 1.15 * T * T), d = p - z; float R = .012 + .018 * a, m = ss(R, R * .7, length(d + .3 * R * (ns(p * 90.) - .5))) * q; c = mix(c, vec3(.075, .06, .045), m); al = max(al, m); }
    float rim = ss(0., .15, min(u.x, 1. - u.x)) * ss(0., .08, 1. - u.y); c *= rim; al *= rim;
  } else if (k == 15) { // breath of a sleeper: thin smoke that curls out of a nostril, thick and glowing when it is awake
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); float a = fract(t * .143), out_ = mix(ss(.0, .25, a) * ss(.75, .3, a), 1., omen.x); p.x += (fbm(vec2(p.y * 2.4 - t * .5, r * 9.)) - .5) * .5 * p.y + (r < .5 ? .16 : -.16) * p.y * p.y;
    float w = .035 + .2 * p.y, n = fbm(vec2(p.x * 7. / (.5 + p.y), p.y * 4. - t * 1.1) + 1.4 * fbm(vec2(p.x * 5., p.y * 3. - t * .7) + r * 9.)); float m = exp(-p.x * p.x / (w * w)) * ss(0., .05, p.y) * ss(1., .25, p.y) * ss(.3, .75, n) * out_;
    c = mix(vec3(.2, .17, .16), vec3(1.4, .42, .06), omen.x * ss(.45, .0, p.y)) * m; al = m * mix(.35, .55, omen.x);
  } else if (k == 16) { // the ground breaks open, and what lies in it reaches out; speed says which hand it is
    if (!called(s.w)) discard; float T = omen.y - .3 - .5 * r, on = ss(-.3, .1, T) * ss(5.7, 5., T); vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); vec2 g = (p - vec2(0., .075)) / vec2(.25, .062); float hole = length(g) + .5 * (fbm(p * 14. + r * 9.) - .5);
    c = mix(col * .3 * exp(-abs(hole - .75) * 5.) * step(hole, 1.6), vec3(.004, .003, .003), ss(.8, .6, hole)) * on; al = ss(1., .7, hole) * on;
    vec4 h = hand(p - vec2(0., .06), r, T); c = c * (1. - h.a) + h.rgb; al = max(al, h.a);
    for (float i = 0.; i < 26.; i++) { float a = h1(vec2(i, r * 30.)), b = h1(vec2(r * 17., i)), an = 6.283 * (i / 26.), back_ = sin(an); if (back_ > .25) continue; float fly = clamp(T * 1.6 - .25 * a, 0., 1.); // clods thrown up that come to rest around the hole, before the arm
      vec2 q = vec2(cos(an) * (.24 + .1 * a), .075 + back_ * (.06 + .03 * b)) * vec2(mix(.3, 1., fly), 1.) + vec2(0., (.3 + .35 * b) * 4. * fly * (1. - fly)), d = p - q; float R = (.02 + .026 * a) * on, e = length(d * vec2(1., 1.25)) + .45 * R * (ns(p * 60. + i) - .5); float m = ss(R, R * .8, e);
      c = mix(c, vec3(.1, .075, .05) * (.35 + .9 * ss(-R, R, d.y - d.x * .5)) * (.7 + .6 * ns(p * 80.)), m); al = max(al, m); }
    float dust = fbm(vec2(p.x * 5. + r * 9., p.y * 4. - T * .8)) * exp(-p.x * p.x * 9.) * ss(.6, .05, p.y) * ss(0., .1, p.y) * ss(0., .25, T) * ss(2., .5, T); c += vec3(.2, .19, .16) * dust * dust; al = max(al, .4 * dust);
    float rim = ss(0., .08, min(u.x, 1. - u.x)) * ss(0., .04, 1. - u.y); c *= rim; al *= rim;
  } else { // shafts of light that slowly turn
    float n = ns(vec2(u.x * 7. + t * .05, t * .04 + r * 9.)) * ns(vec2(u.x * 17. - t * .04, 4. + r)); c = col * pow(n * 1.8, 2.) * ss(1., .1, u.y) * ss(0., .22, min(u.x, 1. - u.x));
  }
  if (k < 2 || k == 5 || k == 9) c *= LIVE;
  o = vec4((1. - exp(-c)) * dim, al); }`

/** how tall a candle's flame can be, in parts of the picture */
const BOWL = 0.03

/** the corners of each mark's quad, clockwise from the top left, in parts of the picture */
function quadOf(m: Mark, ratio: number): { q: [number, number][]; wide: number; fire?: boolean } {
  const [a, b, c] = m.at
  // a tall flame burns in a bowl, not on a candle
  const bowl = m.kind === 'flame' && a[1] - b[1] > BOWL
  if (m.kind === 'fire' || bowl) {
    const [x, y, w, h] = bowl ? [a[0], a[1], ((a[1] - b[1]) * 0.95) / ratio, a[1] - b[1]] : [(a[0] + b[0]) / 2, a[1], b[0] - a[0], a[1] - c[1]]
    const [l, top, foot] = [(w * 1.5) / 2, y - h * 1.33, y + h * 0.12]
    return { q: [[x - l, top], [x + l, top], [x + l, foot], [x - l, foot]], wide: (l * 2 * ratio) / (foot - top), fire: true }
  }
  if (m.kind === 'flame') {
    // the quad reaches past the flame, for its halo
    const h = Math.max(0.004, a[1] - b[1]) * 2.6
    const w = (h / ratio) * 1.3
    const y = a[1] + (0.7 / 2.6) * h
    return { q: [[a[0] - w / 2, y - h], [a[0] + w / 2, y - h], [a[0] + w / 2, y], [a[0] - w / 2, y]], wide: 1.3 }
  }
  if (m.kind === 'arc') {
    const [dx, dy] = [(b[0] - a[0]) * ratio, b[1] - a[1]]
    const [nx, ny] = [(dy * 0.4) / ratio, -dx * 0.4]
    return { q: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], wide: 1 }
  }
  const [p, q, r, s] = m.at
  return { q: [s, r, q, p], wide: Math.hypot((q[0] - p[0]) * ratio, q[1] - p[1]) / Math.max(0.001, Math.hypot((s[0] - p[0]) * ratio, s[1] - p[1])) }
}

/** how much nearer each corner is, so a round fan stays round when seen from the side */
export function nearness([a, b, c, d]: [number, number][]): number[] {
  // from where the diagonals cross, how far each corner is against the one across
  const [ux, uy, vx, vy] = [c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]]
  const det = ux * vy - uy * vx
  if (Math.abs(det) < 1e-9) return [1, 1, 1, 1]
  const k = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / det
  const m = ((b[0] - a[0]) * uy - (b[1] - a[1]) * ux) / det
  if (k <= 0 || k >= 1 || m <= 0 || m >= 1) return [1, 1, 1, 1]
  return [1 / (1 - k), 1 / (1 - m), 1 / k, 1 / m]
}

export interface Room { draw: (seconds: number, dim: number, /** what is left of the candles' light */ low?: number) => void; size: (w: number, h: number) => void; free: () => void }

export function makeRoom(canvas: HTMLCanvasElement, steady: HTMLImageElement, moving: HTMLImageElement, marks: Mark[]): Room | null {
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!g) return null
  const program = (v: string, f: string) => {
    const p = g.createProgram()
    for (const [kind, text] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) {
      const s = g.createShader(kind)!
      g.shaderSource(s, text)
      g.compileShader(s)
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? 'shader')
      g.attachShader(p, s)
    }
    g.linkProgram(p)
    return p
  }
  const room = program(ROOM_V, ROOM_F)
  const mark = program(MARK_V, MARK_F)
  ;[steady, moving].forEach((img, i) => {
    g.activeTexture(g.TEXTURE0 + i)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
  })
  const ratio = steady.naturalWidth / steady.naturalHeight
  const out: number[] = []
  const zones: number[][] = []
  marks.forEach((m, i) => {
    const seed = (i * 0.618) % 1
    if (m.kind === 'bard') {
      // his seat, his head, the hand that plucks
      const [seat, head, hand] = m.at
      const tall = seat[1] - head[1]
      zones.push([seat[0], seat[1], (tall * 0.75) / ratio, tall, 3, seed, 1], [hand[0], hand[1], (tall * 0.16) / ratio, tall * 0.16, 4, seed, 1])
      return
    }
    if (m.kind === 'dragon') {
      // the foot and the top of its head, a cheek, both eyes and how big one is
      const [foot, top, cheek, left, right, lid] = m.at
      const half = Math.abs(lid[1] - left[1])
      zones.push([foot[0], foot[1], Math.abs(cheek[0] - foot[0]), foot[1] - top[1], 5, seed, 1], ...[left, right].map((e) => [e[0], e[1], half / ratio, half, 6, seed, 1]))
      return
    }
    if (m.kind === 'sway' || m.kind === 'rumble') {
      const [a, b, , d] = m.at
      // a cloth hangs: its foot is at the top and it moves below
      const rise = a[1] - d[1], tall = (rise < 0 ? -1 : 1) * Math.max(0.01, Math.abs(rise))
      zones.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, tall * (m.kind === 'rumble' ? 0.5 : 1), m.kind === 'sway' ? 1 : 2, seed, m.speed ?? 1])
      if (m.kind === 'sway') return
    }
    const { q, wide, fire } = quadOf(m, ratio)
    if (fire) zones.push([(q[2][0] + q[3][0]) / 2, q[2][1], ((q[2][0] - q[3][0]) / 2) * 1.2, q[2][1] - q[0][1], 0, seed, 1])
    const near = nearness(q)
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    for (const j of [0, 1, 2, 0, 2, 3]) out.push(q[j][0], q[j][1], 0, uv[j][0] * near[j], uv[j][1] * near[j], near[j], KINDS.indexOf(fire ? 'fire' : m.kind), seed, wide, m.speed ?? 1, ...(m.color ?? [1, 1, 1]))
  })
  const vao = g.createVertexArray()
  g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW)
  for (const [i, n, at] of [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 3, 10]]) {
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i, n, g.FLOAT, false, 52, at * 4)
  }
  zones.length = Math.min(zones.length, ZONES)
  g.useProgram(room)
  g.uniform1i(g.getUniformLocation(room, 'zones'), zones.length)
  if (zones.length) {
    g.uniform4fv(g.getUniformLocation(room, 'Z'), zones.flatMap((z) => z.slice(0, 4)))
    g.uniform3fv(g.getUniformLocation(room, 'K'), zones.flatMap((z) => z.slice(4)))
  }
  const none = g.createVertexArray()
  const arcs = marks.some((m) => m.kind === 'arc') ? 1 : 0
  const fit = [0, 0, 1, 1]
  let last: [number, number, number] | null = null
  const made: Room = {
    size(w, h) {
      if (w === canvas.width && h === canvas.height && last) return
      canvas.width = w
      canvas.height = h
      g.viewport(0, 0, w, h)
      // like background-size: cover
      const k = w / h / ratio
      fit.splice(2, 2, Math.min(1, k), Math.min(1, 1 / k))
      // a new size empties the canvas: drawn again at once, or it would blink black
      if (last) made.draw(...last)
    },
    draw(seconds, dim, low = 1) {
      last = [seconds, dim, low]
      const { flare, zap, wash, omen } = stirNow()
      for (const p of [room, mark]) {
        g.useProgram(p)
        g.uniform1f(g.getUniformLocation(p, 't'), seconds)
        g.uniform1f(g.getUniformLocation(p, 'dim'), dim)
        g.uniform1f(g.getUniformLocation(p, 'arcs'), arcs)
        g.uniform1f(g.getUniformLocation(p, 'flare'), flare)
        g.uniform1f(g.getUniformLocation(p, 'zap'), zap)
        g.uniform1f(g.getUniformLocation(p, 'low'), low)
        g.uniform3fv(g.getUniformLocation(p, 'wash'), wash)
        g.uniform3fv(g.getUniformLocation(p, 'omen'), omen)
        g.uniform3fv(g.getUniformLocation(p, 'song'), playingNow(seconds))
        g.uniform4fv(g.getUniformLocation(p, 'fit'), fit)
        g.uniform1i(g.getUniformLocation(p, 'A'), 0)
        g.uniform1i(g.getUniformLocation(p, 'B'), 1)
        if (p === room) {
          g.disable(g.BLEND)
          g.bindVertexArray(none)
          g.drawArrays(g.TRIANGLES, 0, 3)
        } else {
          g.enable(g.BLEND)
          g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
          g.bindVertexArray(vao)
          g.drawArrays(g.TRIANGLES, 0, out.length / 13)
        }
      }
    },
    free: () => g.getExtension('WEBGL_lose_context')?.loseContext(),
  }
  return made
}
