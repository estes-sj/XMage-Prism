// The glow layer: takes the light of any effect the game already draws, and turns it into real light. It glows, leaves
// trails, lights the cards around it, shimmers when hot, and throws sparks. It knows nothing of the effect itself.
// env.A: the page (left half) and the light of its effects alone on black (right half), in one picture.
const GN = 72, GM = 48
const LIGHT = `vec3 pg(vec2 p) { return lin(texture(A, vec2(clamp(p.x / ${W}., .001, .999) * .5, clamp(p.y / ${H}., 0., 1.))).rgb); }
uniform vec4 K[4], KC[4];
/** a light of our own, for moments that draw none: a ring that opens where it happens */
vec3 own(vec2 p) { vec3 c = vec3(0); for (int i = 0; i < 4; i++) if (K[i].z > 0.) { float d = length(p - K[i].xy), x = (d - K[i].w) / 2.6; c += KC[i].rgb * K[i].z * (exp(-x * x) + .8 * exp(-d * d / 160.)); } return c; }
vec3 em(vec2 p) { if (p.x < 0. || p.y < 0. || p.x > ${W}. || p.y > ${H}.) return vec3(0); vec3 c = texture(A, vec2(.5 + clamp(p.x / ${W}., .002, .998) * .5, p.y / ${H}.)).rgb; return lin(max(c - .045, 0.) / .955) + own(p); }
float lum(vec3 c) { return max(c.r, max(c.g, c.b)); }`
const VS_SPK = `${HEAD}
uniform sampler2D SP, SQ; uniform float size; out vec2 v; out vec3 col;
void main() { ivec2 i = ivec2(gl_InstanceID % ${GN}, gl_InstanceID / ${GN}); vec4 p = texelFetch(SP, i, 0), q = texelFetch(SQ, i, 0); vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; v = k;
  if (q.a <= 0.) { gl_Position = vec4(3, 3, 0, 1); col = vec3(0); return; }
  vec2 r = h2(vec2(i)); float sz = size * mix(.8, 2.6, r.x * r.x), len = length(p.zw); vec2 u = len > 1. ? p.zw / len : vec2(1, 0); vec2 o = (u * k.x * (1. + len * .03 / sz) + vec2(-u.y, u.x) * k.y) * sz; vec2 s = p.xy * vec2(${W}., ${H}.) + o;
  gl_Position = vec4(s.x / ${W}. * 2. - 1., 1. - s.y / ${H}. * 2., 0, 1); col = q.rgb * ss(0., .35, q.a) * (.6 + .4 * sin(q.a * 40. * r.y)); }`
const FS_SPK = `${HEAD}
in vec2 v; in vec3 col; out vec4 o; void main() { float r = length(v); o = vec4(col * exp(-r * r * 5.) * ss(1., .7, r), 0); }`

/** what the light does: how it moves its sparks and how long it lingers */
const TONES = {
  fire: { g: -150, turb: 60, v: 90, life: [0.4, 1.3], trail: 0.3, rise: 46, heat: 7 },
  magic: { g: -22, turb: 46, v: 46, life: [0.6, 1.7], trail: 0.34, rise: 12, heat: 0 },
  holy: { g: -70, turb: 20, v: 34, life: [0.7, 1.9], trail: 0.4, rise: 26, heat: 0 },
  ice: { g: 70, turb: 24, v: 56, life: [0.6, 1.6], trail: 0.26, rise: -10, heat: 0 },
  dark: { g: -36, turb: 80, v: 30, life: [0.7, 1.8], trail: 0.5, rise: 20, heat: 4 },
  metal: { g: 520, turb: 6, v: 260, life: [0.3, 0.9], trail: 0.14, rise: 0, heat: 0 },
  wild: { g: 34, turb: 70, v: 60, life: [0.7, 1.8], trail: 0.3, rise: 6, heat: 0 },
  calm: { g: -10, turb: 20, v: 20, life: [0.5, 1.2], trail: 0.28, rise: 6, heat: 0 },
}

/** a scene for Fx.frame that upgrades a recording: o.tone, o.boost, o.sparks (0 to 1), o.hits [[seconds, x, y, force]], o.dim */
function glowScene(o = {}) {
  const T = TONES[o.tone ?? 'magic'], boost = o.boost ?? 1, st = {}
  const A = { page: 1 }, B = { wide: 1 }, C = { trail: 1 }
  const setup = (f) => {
    const g = f.g; if (st.f === f && st.w === f.w) return
    const mk = (w, h, fl) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (fl) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, w, h, 0, g.RGBA, g.FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, f.hdr ? g.RGBA16F : g.RGBA8, w, h, 0, g.RGBA, f.hdr ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); const k = fl ? g.NEAREST : g.LINEAR; for (const [a, b] of [[g.TEXTURE_MIN_FILTER, k], [g.TEXTURE_MAG_FILTER, k], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); return t }
    const fb = (...ts) => { const b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, b); ts.forEach((t, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0)); g.drawBuffers(ts.map((_, i) => g.COLOR_ATTACHMENT0 + i)); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return b }
    for (const k of st.old ?? []) k()
    const w = f.w >> 1, h = f.h >> 1; st.hist = [0, 1].map(() => { const t = mk(w, h); return { t, f: fb(t), w, h } })
    st.sim = g.getExtension('EXT_color_buffer_float') ? [0, 1].map(() => { const p = mk(GN, GM, true), q = mk(GN, GM, true); return { p, q, f: fb(p, q) } }) : null
    const mine = [...st.hist, ...(st.sim ?? [])]; st.old = [() => mine.forEach((x) => { for (const t of [x.t, x.p, x.q]) if (t) g.deleteTexture(t); g.deleteFramebuffer(x.f) })]
    st.f = f; st.w = f.w; st.last = null
  }
  const run = (f, body, to, w, h, tex, u) => { const g = f.g, p = f.prog(VS_FULL, `${HEAD}\n${body}`); g.useProgram(p.id); g.bindFramebuffer(g.FRAMEBUFFER, to); g.viewport(0, 0, w, h); g.disable(g.BLEND); g.bindVertexArray(f.vao0); f.bind(p, tex); f.set(p, u); g.drawArrays(g.TRIANGLES, 0, 3) }
  return {
    len: o.len ?? 3.6, glow: true,
    free() { for (const k of st.old ?? []) k(); st.old = null; st.f = null; if (st.vid) st.g.deleteTexture(st.vid); st.vid = null },
    reset() { st.last = null },
    env: () => ({ A, B, C, rects: new Float32Array(48), n: 0, P0: [0, 0], P1: [0, 0], P2: [0, 0] }),
    /** the picture of this moment: a video, or a still for the tests */
    feed(f, src) { const g = f.g; st.g = g; st.vid ??= g.createTexture(); g.bindTexture(g.TEXTURE_2D, st.vid); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b) },
    draw(f, t) {
      const g = f.g; setup(f); const fresh = st.last === null || t < st.last, dt = fresh ? 0 : Math.min(0.05, t - st.last); st.last = t
      const K = new Float32Array(16), KC = new Float32Array(16); (o.seeds ?? []).slice(0, 4).forEach(([a, x, y, ...c], i) => { const u = pr(t, a, a + 0.8); if (u > 0 && u < 1) { K.set([x, y, (1 - u) ** 2, 6 + 50 * eo(u)], i * 4); KC.set(c, i * 4) } })
      if (fresh) for (const x of [...st.hist, ...(st.sim ?? [])]) { g.bindFramebuffer(g.FRAMEBUFFER, x.f); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT) }
      const [h0, h1] = st.hist, base = { t, dt, S: f.w / W, K, KC }
      // the trail: what was lit stays for a moment, drifts and curls
      run(f, `in vec2 v; out vec4 o; uniform float dt, tau, rise, turb; ${LIGHT} void main() { vec2 p = vec2(v.x * ${W}., (1. - v.y) * ${H}.); vec2 w = vec2(ns(p * .021 + vec2(0, t * .9)) - .5, ns(p * .021 + vec2(7, t * .8)) - .5) * turb * 1.6; vec2 q = p - (w + vec2(0, -rise)) * dt; vec3 old = texture(C, vec2(q.x / ${W}., 1. - q.y / ${H}.)).rgb * exp(-dt / tau); o = vec4(max(old, em(p)), 1); }`, h1.f, h1.w, h1.h, { A: st.vid, C: h0.t }, { ...base, tau: T.trail, rise: T.rise, turb: T.turb })
      st.hist = [h1, h0]; g.bindTexture(g.TEXTURE_2D, h1.t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.generateMipmap(g.TEXTURE_2D)
      if (st.sim) {
        const [s0, s1] = st.sim
        run(f, `in vec2 v; layout(location = 0) out vec4 o; layout(location = 1) out vec4 o2; uniform sampler2D SP, SQ; uniform float dt, rate, turb, gv, sp, l0, l1; ${LIGHT}
        void main() { ivec2 i = ivec2(gl_FragCoord.xy); vec4 p = texelFetch(SP, i, 0), q = texelFetch(SQ, i, 0); vec2 WH = vec2(${W}., ${H}.);
          if (q.a <= 0.) { vec2 at = vec2(0); float best = 0.; for (int k = 0; k < 14; k++) { vec2 z = h2(vec2(i) * 1.37 + float(k) * 17.3 + fract(t * 7.77) * 91.) * WH; float e = lum(em(z)); if (e > best) { best = e; at = z; } }
            vec2 r = h2(vec2(i) + fract(t * 3.1) * 57.), r2 = h2(vec2(i.yx) + fract(t * 5.3) * 33.); if (best > .05 && r.x < rate * dt * 60. * sqrt(best)) { vec3 c = em(at); c /= max(lum(c), .01); float a = r.y * 6.2832; vec2 vel = vec2(cos(a), sin(a)) * sp * (.25 + r2.x * r2.x * 1.6); o = vec4(at / WH, vel); o2 = vec4(mix(c * c, c, .35) * (3. + 6. * r2.x), mix(l0, l1, r2.y)); } else { o = vec4(0); o2 = vec4(0); } return; }
          vec2 x = p.xy * WH; vec2 w = vec2(ns(x * .017 + vec2(t * .7, 3.)) - .5, ns(x * .017 + vec2(9., t * .7)) - .5) * turb * 14.; vec2 u = (p.zw + (w + vec2(0, gv)) * dt) * exp(-dt * 1.3); o = vec4((x + u * dt) / WH, u); o2 = vec4(q.rgb, q.a - dt); }`, s1.f, GN, GM, { A: st.vid, SP: s0.p, SQ: s0.q }, { ...base, rate: 0.7 * (o.sparks ?? 0.5), turb: T.turb, gv: T.g, sp: T.v, l0: T.life[0], l1: T.life[1] })
        st.sim = [s1, s0]
      }
      const e = f.env; f.tex.set(A, st.vid); f.tex.set(B, h1.t); f.tex.set(C, h1.t)
      g.bindFramebuffer(g.FRAMEBUFFER, f.scene.f); g.viewport(0, 0, f.w, f.h)
      let dim = 0; if (o.dim) dim = o.dim * pr(t, 0.15, 0.6) * (1 - pr(t, (o.len ?? 3.6) - 1.3, (o.len ?? 3.6) - 0.5))
      // the page, lit by the light around it, and the light itself far brighter than a screen can say
      f.full(`uniform float boost, heatk, dim; ${LIGHT} void main() { vec2 p = v2p(); vec2 u = vec2(p.x / ${W}., 1. - p.y / ${H}.); vec3 wide = textureLod(C, u, 5.).rgb * .3; for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = .035 + .0125 * float(i); wide += textureLod(C, u + vec2(cos(a), sin(a) * 1.25) * r, 5.).rgb * .09 * (1.2 - float(i) * .08); } // the light alone, never the lit page: that would light itself
         float hw = min(lum(wide), 1.5); vec2 q = p + heatk * hw * (vec2(ns(p * .05 + vec2(0, t * 5.)), ns(p * .05 + vec2(9, t * 6.))) - .5);
        vec3 c = pg(q), e = em(q), tr = texture(C, u).rgb; float l = lum(e); c *= mix(1. - dim, 1., sat(l * 3.)); c *= 1. + min(wide * 11., vec3(1.8)) * (1. - .9 * ss(.03, .14, lum(textureLod(C, u, 4.).rgb))); vec3 pure = e / max(l, .001); pure = mix(pure * pure, pure, .4);
        float mean = lum(textureLod(C, u, 4.).rgb), solid = ss(.4, .75, mean / max(l, .03)) * ss(.015, .06, mean); // a broad bright area is a picture of a card or already glows: keep it readable
        c += pure * (1.3 * l + 7. * l * l) * boost * mix(1., .05, solid); vec3 left = max(tr - e, 0.); float n = fbm(p * .022 + vec2(0, t * .8)); c += left * (.25 + 1.5 * n * n) * 1.5 * boost * mix(1., .25, solid); o = vec4(c, 1); }`, false, { boost, heatk: T.heat, dim, K, KC })
      if (st.sim) { const p = f.prog(VS_SPK, FS_SPK); g.useProgram(p.id); f.bind(p, { SP: st.sim[0].p, SQ: st.sim[0].q }); f.set(p, { t, size: 0.95 }); g.bindVertexArray(f.vao0); g.enable(g.BLEND); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, GN * GM) }
      const hits = (o.hits ?? []).filter(([a]) => t > a && t < a + 0.8)
      return { bloom: 0.17 * Math.min(boost, 1.3), dark: dim * 0.6, shock: hits.map(([a, x, y, k]) => [x, y, (160 + 330 * k) * eo(pr(t, a, a + 0.8)), 9 * k * (1 - pr(t, a, a + 0.8))]), shake: add2(...(o.hits ?? []).map(([a, , , k]) => jolt(t, a, 8 * k, 0.4))), chroma: hits.reduce((m, [a, , , k]) => Math.max(m, 0.35 * k * (1 - pr(t, a, a + 0.4))), 0) }
    },
  }
}
