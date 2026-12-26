// @ts-nocheck: ported as it is from design/high-detail, see README.md there; layer.tsx is its typed front
// The high-detail renderer: every effect is a set of shaders drawn by the graphics card over a picture of the table.
// Positions are in table pixels (944 x 750, y down), colours are linear and may go far above 1: the bloom makes them glow.
// The table is 750 high, 470 is its middle, and it is as wide as the screen makes it: VW holds the width and the left edge.
const W = 944, H = 750
const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform float t; uniform vec4 R[12]; uniform int N; uniform vec2 P0, P1, P2; uniform vec4 U; uniform float S; uniform vec2 VW; uniform float K[8];
uniform sampler2D A, B, C, D;
vec2 tuv(vec2 p) { return clamp(vec2((p.x - VW.y) / VW.x, p.y / ${H}.), 0., 1.); }
const float PI = 3.14159265;
float sat(float x) { return clamp(x, 0., 1.); }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a * ns(p); p = rot(.63) * p * 2.03 + 7.1; a *= .5; } return v; }
float fb3(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 3; i++) { v += a * ns(p); p = rot(.63) * p * 2.03 + 7.1; a *= .5; } return v / .875; }
float ridge(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 4; i++) { v += a * (1. - abs(ns(p) * 2. - 1.)); p = rot(.7) * p * 2.1 + 3.7; a *= .5; } return v; }
/** distance to the edges of a cell pattern: cracks */
float cell(vec2 p) { vec2 n = floor(p), f = fract(p), mg, mr; float md = 8.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + h2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } } md = 8.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + h2(n + g) - f; if (dot(mr - r, mr - r) > .0001) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); } return md; }
/** a direction as a place in the noise, so that nothing jumps where the angle starts over */
vec2 ang(float a, float k) { return vec2(cos(a), sin(a)) * k + 20.; }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 bA(vec2 p) { return lin(texture(A, tuv(p)).rgb); }
vec3 bB(vec2 p) { return lin(texture(B, tuv(p)).rgb); }
vec3 heat(float x) { x = max(x, 0.); return vec3(2.7 * x, 1.25 * pow(x, 2.1), .3 * pow(min(x, 2.2), 3.2)); }
float box(vec2 p, vec4 r, float round) { vec2 q = abs(p - r.xy) - r.zw * .5 + round; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - round; }
/** the empty cloth where a card lay */
vec3 felt(vec2 p) { return lin(texture(D, tuv(p)).rgb); }
vec3 without(vec2 p, vec3 c, vec4 r) { return mix(felt(p), c, ss(-1., 5., box(p, vec4(r.xy, r.zw + 6.), 6.))); }
/** a crooked line of lightning from a to b: light at p */
float bolt(vec2 p, vec2 a, vec2 b, float seed, float amp, float w) { vec2 d = b - a; float L = length(d); d /= L; vec2 q = p - a; float u = dot(q, d), v = dot(q, vec2(-d.y, d.x)), k = sat(u / L), e = sin(PI * k); float off = (ns(vec2(u * .013, seed)) - .5) * 2.2 + (ns(vec2(u * .045, seed + 9.)) - .5) * 1.1 + (ns(vec2(u * .16, seed + 4.)) - .5) * .45; float x = abs(v - off * amp * e); float end = u < 0. ? -u : u > L ? u - L : 0.; x = length(vec2(x, end)); return w / (x + .6) * exp(-x * .012) ; }
/** a turning ring of signs */
float sigil(vec2 q, float r, float a) { float l = length(q), th = atan(q.y, q.x), w = 1.1; float v = 0.;
  v += w / (abs(l - r) + .7) + .7 * w / (abs(l - r * .93) + .7) + .8 * w / (abs(l - r * .62) + .7) + .5 * w / (abs(l - r * .58) + .7);
  float th2 = th + a, n = 24., s = floor(th2 / (2. * PI) * n), f = fract(th2 / (2. * PI) * n) - .5; vec2 g = vec2(f * 2. * PI * r * .775 / n, l - r * .775);
  vec2 k = h2(vec2(s, 3.)); float gl = min(abs(length(g - vec2(0, (k.x - .5) * 8.)) - 4. - 3. * k.y), min(length(vec2(g.x - (k.y - .5) * 8., max(abs(g.y) - 9., 0.))), length(vec2(max(abs(g.x) - 6., 0.), g.y - (k.x - .5) * 12.)))); v += .8 * w / (gl + .7) * ss(r * .15, r * .1, abs(l - r * .775));
  float pt = th - a * .6; v += .7 * w / (abs(l - r * (.36 + .17 * abs(cos(pt * 6.)))) + .7) + .5 * w / (abs(l - r * .3) + .7) + .6 * w / (abs(l - r * (.17 + .07 * cos(pt * 12.))) + .7);
  v += .6 * w / (abs(l - r * (1.03 + .015 * step(.5, fract(th2 * 72. / (2. * PI))))) + .7);
  return max(v - .06, 0.) * ss(r * 1.6, r * .9, l); }
`
const FS = (body) => `${HEAD}
in vec2 v; out vec4 o; ${body}`
const VS_FULL = `#version 300 es
out vec2 v; void main() { v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0, 1); }`
const POS = `vec2 v2p() { return vec2(v.x * VW.x + VW.y, (1. - v.y) * ${H}.); }`

// ---- particles: where each one is follows from its seeds and the time alone, so thousands cost the processor nothing ----
const VS_PART = `${HEAD}
layout(location = 0) in vec4 s; layout(location = 1) in vec4 s2;
uniform vec4 E0, E1, E2, E3, E4, AT, SW; uniform vec4 C0, C1, C2; uniform int src;
out vec2 v; out vec4 col; out float sd; out float ag;
vec2 at(float a, vec2 p0, float life) {
  float dir = E2.z + (s.x - .5) * E2.w, sp = mix(E2.x, E2.y, s2.x * s2.x); vec2 v0 = vec2(cos(dir), sin(dir)) * sp;
  float dr = max(E3.y, .001); vec2 p = p0 + v0 * (1. - exp(-dr * a)) / dr + vec2(0, .5 * E3.x * a * a);
  p += E3.z * a * vec2(sin(a * 3.1 + s2.y * 40. + p0.y * .02) + .5 * sin(a * 7.3 + s2.z * 40.), cos(a * 2.7 + s2.w * 40. + p0.x * .02) + .5 * cos(a * 6.1 + s2.x * 40.));
  if (AT.z > 0.) { float k = pow(sat(a / life), 1.7) * AT.z; vec2 q = p - AT.xy; p = AT.xy + rot(AT.w * k * (.7 + .6 * s2.y)) * q * (1. - k); }
  return p; }
void main() {
  float life = mix(E1.z, E1.w, s2.w), a = t - E1.x - s.z * E1.y; vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; v = k; sd = s2.y; ag = a / life;
  if (a < 0. || a > life) { gl_Position = vec4(3, 3, 0, 1); col = vec4(0); return; }
  vec2 p0;
  if (src == 1) { float th = s.x * 2. * PI; p0 = E0.xy + vec2(cos(th), sin(th)) * E0.zw * (.86 + .28 * s.y); }
  else if (src == 2) { vec4 r = R[int(s2.z * float(N)) % N]; p0 = r.xy + (s.xy - .5) * r.zw; }
  else if (src == 3) { p0 = mix(E0.xy, E0.zw, s.y); }
  else p0 = E0.xy + (vec2(s2.z, s.y) - .5) * E0.zw;
  if (SW.w > 0.) p0.x = mix(SW.x, SW.y, s.z) + (s2.z - .5) * SW.z;
  vec2 p = at(a, p0, life), q = at(a - .018, p0, life), d = p - q; float len = length(d);
  float size = mix(E4.x, E4.y, s2.z * s2.z) * (E4.z < 0. ? (1. + 2.2 * ag) : 1.); vec2 u = vec2(1, 0);
  if (E4.z > 0. && len > .01) u = d / len; else { float th = s2.y * 6.28 + E4.w * a * (s2.x - .5) * 2.; u = vec2(cos(th), sin(th)); }
  float st = E4.z > 0. ? 1. + E4.z * len / size : 1.; float flip = E4.z == 0. && E4.w > 0. ? .25 + .75 * abs(cos(a * E4.w * 1.3 + s2.x * 9.)) : 1.;
  p += (u * k.x * st + vec2(-u.y, u.x) * k.y * flip) * size;
  gl_Position = vec4((p.x - VW.y) / VW.x * 2. - 1., 1. - p.y / ${H}. * 2., 0, 1);
  col = ag < .35 ? mix(C0, C1, ag / .35) : mix(C1, C2, (ag - .35) / .65); col.a *= ss(0., .06, ag) * ss(1., .7, ag); }`
const FS_PART = `${HEAD}
in vec2 v; in vec4 col; in float sd; in float ag; out vec4 o; uniform int mode;
void main() { float r = length(v), m = 0., al = 0.;
  if (mode == 0) { m = exp(-r * r * 5.5) * ss(1., .7, r); }
  else if (mode == 1) { float n = fb3(v * 1.7 + sd * 50. + ag); m = ss(1., .15, r + (n - .5) * .9) * (.55 + .7 * n); al = 1.; }
  else if (mode == 2) { m = step(r + .5 * ns(v * 2.5 + sd * 90.), .85); al = .75; }
  else if (mode == 3) { vec2 q = v; q.y += .22 * q.x * q.x - .08; float w = .3 * sqrt(sat(1. - q.x * q.x)) * (1. - .35 * q.x); float bar = .72 + .28 * sin((q.x * 26. + abs(q.y) * 44.)); m = ss(.03, -.03, abs(q.y) - w) * bar * (1. - .5 * sat(abs(q.y) / max(w, .01))) + .7 * ss(.035, .0, abs(q.y)) * step(abs(q.x), .98); al = .8 * step(.02, m); }
  else if (mode == 4) { vec2 q = abs(v); m = exp(-r * 6.) * 1.2 + .05 / (q.x * 14. + .05) * exp(-q.y * 4.) * ss(1., .3, q.y) * .6 + .05 / (q.y * 14. + .05) * exp(-q.x * 4.) * ss(1., .3, q.x) * .6; m *= .5 + .5 * sin(ag * 40. + sd * 60.); }
  float a = col.a * m; o = vec4(col.rgb * a, a * al); }`

// ---- cards in space: whole, or broken into pieces that each fly and turn ----
const VS_MESH = `${HEAD}
layout(location = 0) in vec2 q; layout(location = 1) in vec2 c; layout(location = 2) in float sd;
uniform vec4 Q; uniform vec3 TR; uniform vec4 B0, B1; uniform vec4 UVR; uniform float Z;
out vec2 uv; out vec2 f; out float li; out float ed; out float sdv; out float zz;
mat3 ax(vec3 n, float a) { float s = sin(a), c = cos(a), k = 1. - c; return mat3(k*n.x*n.x+c, k*n.x*n.y+n.z*s, k*n.x*n.z-n.y*s, k*n.x*n.y-n.z*s, k*n.y*n.y+c, k*n.y*n.z+n.x*s, k*n.x*n.z+n.y*s, k*n.y*n.z-n.x*s, k*n.z*n.z+c); }
void main() {
  uv = UVR.xy + q * UVR.zw; f = q; vec2 rnd = h2(vec2(sd * 91.7, 4.1)), rn2 = h2(vec2(sd * 37.3, 8.8)); ed = 0.; sdv = sd;
  // B0: when it breaks, speed, fall, spin. B1: where the blow came from (0 to 1), how long the break runs, air
  float dl = length(c - B1.xy) * B1.z, a = max(0., t - B0.x - dl); vec3 p = vec3((q - .5) * Q.zw, 0.), cc = vec3((c - .5) * Q.zw, 0.), n = vec3(0, 0, 1);
  if (B0.y > 0. && a > 0.) { mat3 m = ax(normalize(vec3(rnd - .5, .4 * rn2.x + .01)), a * B0.w * (.4 + rn2.y)); p = m * (p - cc); n = m * n; vec2 d = c - B1.xy + (rnd - .5) * .35; float w = max(B1.w, .01), go = (1. - exp(-w * a)) / w; cc.xy += normalize(d + .0001) * B0.y * (.35 + rn2.x) * go; cc.z += B0.y * (.2 + 1.1 * rn2.y) * go; cc.y += .5 * B0.z * a * a; p += cc; }
  mat3 r = ax(vec3(1, 0, 0), TR.x) * ax(vec3(0, 1, 0), TR.y) * ax(vec3(0, 0, 1), TR.z); p = r * p; n = r * n; p.z += Z;
  float k = 900. / max(900. - p.z, 60.); vec2 s = Q.xy + p.xy * k; zz = p.z; li = n.z; ed = pow(1. - abs(n.z), 1.5);
  gl_Position = vec4((s.x - VW.y) / VW.x * 2. - 1., 1. - s.y / ${H}. * 2., 0, 1); }`
const FS_MESH = `${HEAD}
in vec2 uv; in vec2 f; in float li; in float ed; in float sdv; in float zz; out vec4 o;
uniform sampler2D T; uniform vec4 GL; uniform vec4 FX; uniform vec2 SZ; uniform vec4 CK;
void main() { float d = box(f * SZ, vec4(SZ * .5, SZ), SZ.x * .045); float al = ss(.8, -.8, d) * FX.x; if (al <= .001) discard;
  vec4 tx = texture(T, uv); al *= tx.a; vec3 c = lin(tx.rgb) * (.35 + .65 * abs(li)) ;
  // FX: how solid, how white-hot, how charred, the shine that runs over it
  float n = fbm(f * vec2(5., 7.) + 3.); c *= mix(1., .04 + .1 * n, FX.z);
  c += GL.rgb * FX.y * (.4 + 1.2 * n); c += GL.rgb * ed * GL.a; c += GL.rgb * GL.a * .5 * exp(d * .35) ;
  float sh = exp(-pow((f.x + f.y * .55 - FX.w) * 5., 2.)); c += sh * (.35 + .5 * vec3(sin(f.y * 14.), sin(f.y * 14. + 2.), sin(f.y * 14. + 4.))) * step(-.4, FX.w) * .13;
  if (CK.a > 0.) { float e = cell(f * vec2(6., 8.4) + 11.), k = ss(CK.a * 1.7, CK.a * 1.7 - .35, length(f - .5) + .25 * n); c = mix(c, CK.rgb * 1.6, k * ss(.05, .0, e)); c += CK.rgb * k * .012 / (e + .012); }
  o = vec4(c * al, al); }`

const FS_DOWN = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec2 d; uniform float th;
void main() { vec3 c = vec3(0); for (int i = 0; i < 4; i++) { vec3 s = texture(T, v + (vec2(i & 1, i >> 1) - .5) * d * 2.).rgb; float l = max(s.r, max(s.g, s.b)); s *= th > 0. ? max(l - th, 0.) / max(l, .001) : 1.; c += min(s, 24.) / (th > 0. ? 1. + .15 * l : 1.); } o = vec4(c * .25, 1); }`
const FS_UP = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T, L; uniform vec2 d; uniform float k;
void main() { vec3 c = vec3(0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) c += texture(T, v + vec2(i, j) * d).rgb * float((2 - abs(i)) * (2 - abs(j))); o = vec4(c / 16. * k + texture(L, v).rgb, 1); }`
const FS_POST = `${HEAD}
in vec2 v; out vec4 o; uniform sampler2D T, G; uniform vec4 SH[3]; uniform vec4 PF; uniform vec2 SK; uniform vec4 HZ; uniform float FD, SO;
void main() { vec2 p = vec2(v.x * VW.x + VW.y, (1. - v.y) * ${H}.) + SK; float ca = PF.y;
  for (int i = 0; i < 3; i++) { vec2 d = p - SH[i].xy; float l = length(d) + .001, x = (l - SH[i].z) / 42.; float w = exp(-x * x) * SH[i].w; p -= d / l * w * x * 1.6; ca += abs(w * x) * .05; }
  if (HZ.w > 0.) { float m = exp(-pow((p.x - HZ.x) / HZ.y, 2.)); p += HZ.w * m * (vec2(ns(p * .045 + vec2(0, t * 6.)), ns(p * .05 + vec2(9, t * 7.))) - .5); }
  vec2 u = vec2((p.x - VW.y) / VW.x, 1. - p.y / ${H}.), q = (u - .5) * ca * .012; vec3 c = vec3(texture(T, u + q).r, texture(T, u).g, texture(T, u - q).b);
  c += texture(G, u).rgb * PF.x; c *= 1. + PF.z * 1.6; c *= 1. - PF.w * dot(v - .5, v - .5) * 1.6;
  c = clamp(c, 0., 60.); float L = max(c.r, max(c.g, c.b)); if (L > .7) { float k = .7 + .3 * (1. - exp(-(L - .7) / 1.9)); c = mix(c * (k / L), vec3(k), .8 * ss(2.5, 16., L)); } c = pow(max(c, 0.), vec3(1. / 2.2)); c += (h1(gl_FragCoord.xy + t) - .5) / 255.; float a = max(texture(B, vec2(u.x, 1. - u.y)).a, min(1., max(c.r, max(c.g, c.b)) * 1.5)); a = max(a, SO); o = vec4(min(c, vec3(a)), a) * FD; }`

export class Fx {
  constructor(canvas) {
    const g = (this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }))
    if (!g) throw new Error('no webgl2')
    this.ks = []; this.canvas = canvas; this.progs = new Map(); this.tex = new Map()
    this.hdr = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float'); g.getExtension('OES_texture_float_linear')
    this.vw = [W, 0]; this.size(canvas.width, canvas.height)
    let s = 1234567; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647)
    const seeds = new Float32Array(9000 * 8).map(rnd); this.vaoP = g.createVertexArray(); g.bindVertexArray(this.vaoP); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, seeds, g.STATIC_DRAW)
    for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1) }
    this.vao0 = g.createVertexArray(); this.whole = this.mesh(1, 1, 0, rnd); this.bits = this.mesh(9, 12, 0.42, rnd); this.halves = [0, 1].map((k) => this.mesh(13, 9, 0.42, rnd, ([x, y]) => { const cut = 0.68 - 0.36 * x; return [x, k ? cut + (1 - cut) * y : cut * (1 - y)] })); this.prog(VS_PART, FS_PART); this.prog(VS_MESH, FS_MESH)
  }
  size(w, h) {
    const g = this.g; this.w = w; this.h = h; this.vw = [(H * w) / h, 470 - (H * w) / h / 2]; for (const f of this.fbos ?? []) (g.deleteTexture(f.t), g.deleteFramebuffer(f.f))
    const make = (w, h) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (this.hdr) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, x] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, x); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h } }
    this.scene = make(w, h); this.down = []; this.up = []; for (let i = 1; i <= 6; i++) { const a = Math.max(2, w >> i), b = Math.max(2, h >> i); this.down.push(make(a, b)); this.up.push(make(a, b)) } this.fbos = [this.scene, ...this.down, ...this.up]
  }
  mesh(nx, ny, jit, rnd, shape = (p) => p) {
    const g = this.g, P = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) P.push(shape([(x + (x % nx ? (rnd() - 0.5) * 2 * jit : 0)) / nx, (y + (y % ny ? (rnd() - 0.5) * 2 * jit : 0)) / ny]))
    const out = [], tri = (a, b, c) => { const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], s = rnd(); for (const p of [a, b, c]) out.push(...p, ...m, s) }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x, [a, b, c, d] = [P[i], P[i + 1], P[i + nx + 1], P[i + nx + 2]]; if (rnd() < 0.5) (tri(a, b, c), tri(b, d, c)); else (tri(a, b, d), tri(a, d, c)) }
    const v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW)
    for (const [i, n, o] of [[0, 2, 0], [1, 2, 8], [2, 1, 16]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 20, o) } return { v, n: out.length / 5 }
  }
  prog(vs, fs) {
    const key = vs + fs; let p = this.progs.get(key); if (p) return p; const g = this.g; const id = g.createProgram()
    for (const [k, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) + '\n' + src.split('\n').slice(-30).join('\n').slice(0, 1500)); g.attachShader(id, s) }
    g.linkProgram(id); if (!g.getProgramParameter(id, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(id)); p = { id, u: {} }
    const n = g.getProgramParameter(id, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(id, i); p.u[a.name.replace('[0]', '')] = { l: g.getUniformLocation(id, a.name), k: a.type } } this.progs.set(key, p); return p
  }
  set(p, o) { const g = this.g; for (const [k, x] of Object.entries(o)) { const u = p.u[k]; if (!u || x === undefined) continue; if (k === 'K') continue; else if (u.k === g.FLOAT) g.uniform1f(u.l, x); else if (u.k === g.INT) g.uniform1i(u.l, x); else if (u.k === g.FLOAT_VEC2) g.uniform2fv(u.l, x); else if (u.k === g.FLOAT_VEC3) g.uniform3fv(u.l, x); else if (u.k === g.FLOAT_VEC4) g.uniform4fv(u.l, x) } }
  bind(p, o) { const g = this.g; let i = 0; for (const [k, x] of Object.entries(o)) { if (!p.u[k]) continue; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); g.uniform1i(p.u[k].l, i++) } }
  /** a picture of the table as it is on its canvas now, kept under a name */
  grab(name, canvas) { const g = this.g; let t = this.shots?.[name]; if (!t) { t = g.createTexture(); (this.shots ??= {})[name] = t; g.bindTexture(g.TEXTURE_2D, t); for (const [k, x] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, x) } g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas) }
  /** forgets the card pictures of the last effect */
  forget() { for (const t of this.tex.values()) this.g.deleteTexture(t); this.tex.clear() }
  load(img) { if (typeof img === 'string') return this.shots[img]; let t = this.tex.get(img); if (t) return t; const g = this.g; t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); this.tex.set(img, t); return t }
  base() { const e = this.env; return { t: this.t, R: e.rects, N: e.n, P0: e.P0, P1: e.P1, P2: e.P2, U: e.U ?? [0, 0, 0, 0], S: this.h / H, VW: this.vw } }
  start(p) { const g = this.g, e = this.env; g.useProgram(p.id); this.set(p, this.base()); const t = { A: this.load(e.A), B: this.load(e.B), C: this.load(e.C ?? e.A), D: this.load('D') }; return t }
  /** a number that changes every frame, for the text of the next pass: a uniform, so the shader is built once */
  k(x) { this.ks.push(x); return `K[${this.ks.length - 1}]` }
  /** a pass over the whole table; `over` lays it on what is there, else it is the ground */
  full(body, over = false, extra = {}) { const g = this.g, p = this.prog(VS_FULL, FS(`${POS}\n${body}`)); const t = this.start(p); this.bind(p, t); this.set(p, extra); if (p.u.K) g.uniform1fv(p.u.K.l, [...this.ks, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 8)); this.ks = []; g.bindVertexArray(this.vao0); if (over) g.enable(g.BLEND); else g.disable(g.BLEND); g.drawArrays(g.TRIANGLES, 0, 3) }
  parts(o) {
    if ((o.mode ?? 0) === 0 || o.mode === 4) return // no showers of sparks: smoke, a few feathers and splinters only
    const at = o.t0 ?? 0, end = at + (o.over ?? 0.1) + (o.life?.[1] ?? 1); if (this.t < at || this.t > end) return
    const g = this.g, p = this.prog(VS_PART, FS_PART); const t = this.start(p); this.bind(p, t)
    this.set(p, { E0: o.at ?? [0, 0, 0, 0], E1: [at, o.over ?? 0.1, ...(o.life ?? [0.5, 1])], E2: [...(o.v ?? [0, 0]), o.dir ?? 0, o.arc ?? 6.2832], E3: [o.g ?? 0, o.drag ?? 0, o.turb ?? 0, 0], E4: [...(o.size ?? [1, 3]), o.stretch ?? 0, o.spin ?? 0], AT: o.pull ?? [0, 0, 0, 0], SW: o.sweep ? [...o.sweep, 1] : [0, 0, 0, 0], C0: o.c[0], C1: o.c[1], C2: o.c[2], mode: o.mode ?? 0, src: o.src ?? 0 })
    g.bindVertexArray(this.vaoP); g.enable(g.BLEND); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, o.mode === 1 ? o.n : Math.min(14, o.n))
  }
  /** a card in space. `from`: a place on the table picture ('A' or 'B') to cut it from, else the art `C` */
  card(o) {
    if ((o.alpha ?? 1) <= 0) return; const g = this.g, p = this.prog(VS_MESH, FS_MESH); const t = this.start(p); const e = this.env, r = o.cut
    const src = o.img ? this.load(o.img) : r ? (o.from === 'B' ? t.B : t.A) : t.C; this.bind(p, { ...t, T: src })
    const uv = r ? [(r[0] - r[2] / 2 - this.vw[1]) / this.vw[0], (r[1] - r[3] / 2) / H, r[2] / this.vw[0], r[3] / H] : [0, 0, 1, 1], m = o.mesh ?? this.whole
    this.set(p, { Q: [o.x, o.y, o.w, o.h], TR: o.turn ?? [0, 0, 0], Z: o.z ?? 0, UVR: uv, B0: o.blow ?? [0, 0, 0, 0], B1: o.hit ?? [0.5, 0.5, 0, 0], GL: o.glow ?? [0, 0, 0, 0], FX: [o.alpha ?? 1, o.hot ?? 0, o.char ?? 0, o.shine ?? -9], SZ: [o.w, o.h], CK: o.crack ?? [0, 0, 0, 0] })
    g.bindVertexArray(m.v); g.enable(g.BLEND); g.drawArrays(g.TRIANGLES, 0, m.n)
  }
  frame(scene, env, t, fade = 1) {
    const g = this.g; this.env = env; this.t = t; g.bindFramebuffer(g.FRAMEBUFFER, this.scene.f); g.viewport(0, 0, this.w, this.h); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT)
    const post = scene.draw(this, t, env) ?? {}; g.disable(g.BLEND); g.bindVertexArray(this.vao0)
    const pass = (vs, fs, to, tex, u) => { const p = this.prog(vs, fs); g.useProgram(p.id); g.bindFramebuffer(g.FRAMEBUFFER, to?.f ?? null); g.viewport(0, 0, to?.w ?? this.w, to?.h ?? this.h); this.bind(p, tex); this.set(p, u); g.drawArrays(g.TRIANGLES, 0, 3) }
    let from = this.scene; this.down.forEach((d, i) => { pass(VS_FULL, FS_DOWN, d, { T: from.t }, { d: [0.5 / d.w, 0.5 / d.h], th: i ? 0 : 1.0 }); from = d })
    for (let i = 4; i >= 0; i--) { const u = this.up[i]; pass(VS_FULL, FS_UP, u, { T: from.t, L: this.down[i].t }, { d: [1 / from.w, 1 / from.h], k: 0.9 }); from = u }
    const sh = (post.shock ?? []).filter(Boolean).slice(0, 3); while (sh.length < 3) sh.push([0, 0, -999, 0])
    pass(VS_FULL, FS_POST, null, { T: this.scene.t, G: from.t, B: this.load('B') }, { ...this.base(), SH: sh.flat(), PF: [post.bloom ?? 0.1, post.chroma ?? 0, post.flash ?? 0, post.dark ?? 0], SK: post.shake ?? [0, 0], HZ: post.haze ?? [0, 1, 0, 0], FD: fade, SO: post.solid ?? 0 })
  }
}
