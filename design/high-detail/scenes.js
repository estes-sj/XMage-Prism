// The twelve high-detail effects. Each draws the table as it was (A) and as it is afterwards (B), and what happens between.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const pr = (t, a, b) => cl((t - a) / (b - a))
const io = (k) => k * k * (3 - 2 * k), eo = (k) => 1 - (1 - k) ** 3, ei = (k) => k * k * k
const mx = (a, b, k) => a + (b - a) * k
const jolt = (t, at, amp, len = 0.5) => { const k = t - at; if (k < 0 || k > len) return [0, 0]; const a = amp * (1 - k / len) ** 2; return [Math.sin(k * 71) * a, Math.cos(k * 59) * a] }
const add2 = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0])
const rr = (c) => [c.at.x, c.at.y, c.at.w, c.at.h]
const EMB = [[6, 3.2, 1, 1], [4, 1, 0.14, 0.9], [0.9, 0.09, 0.02, 0]], SMK = [[0.05, 0.03, 0.02, 0], [0.014, 0.011, 0.01, 0.3], [0.006, 0.006, 0.007, 0]]
const GOLD = [[5, 4, 2, 1], [3.4, 2.1, 0.6, 0.9], [1.2, 0.6, 0.1, 0]], VIO = [[4, 2, 7, 1], [1.7, 0.5, 4.5, 0.9], [0.5, 0.05, 1.4, 0]], CYAN = [[4, 6, 8, 1], [0.7, 2.6, 6, 0.9], [0.05, 0.4, 1.6, 0]]

const SCENES = {
  fire: {
    len: 4.6,
    env: (r) => ({ list: [...r.a.me.cards, ...r.a.them.cards].filter((c) => c.creature).map(rr) }),
    draw(f, t) {
      const X = mx(-170, 1180, io(pr(t, 0.45, 2.35))), F = `float X() { return mix(-170., 1180., ss(.45, 2.35, t)); } float dd(vec2 p) { return X() - p.x - (fbm(p * .011 + vec2(0, t * .25)) - .5) * 190.; }`
      f.full(`${F} void main() { vec2 p = v2p(); float d = dd(p); vec3 a = bA(p), b = bB(p), c;
        float inC = 0.; for (int i = 0; i < N; i++) inC = max(inC, ss(1., -1., box(p, R[i], 4.)));
        float bt = d - inC * (60. + 130. * fbm(p * .05)); vec3 ch = a * mix(1., .03, ss(-50., 25., d)); c = mix(ch, b, ss(0., 14., bt));
        c += heat(1.5 * exp(-abs(bt - 4.) / 9.) * (.4 + ns(p * .09 + t))) * inC;
        float cr = ridge(p * .022 + 3.); float after = exp(-max(d, 0.) / 330.) * step(0., d) * ss(4.4, 3., t); c = mix(c, c * .25, after * .85); c += heat(pow(cr, 9.) * 2.6 * after * (.6 + .6 * ns(p * .02 - t * 1.4)));
        float gl = exp(-abs(d + 20.) / 210.); c *= 1. + heat(gl) * 2.2; c *= mix(1., .45, ss(.1, .6, t) * ss(3.6, 2.4, t) * (1. - gl)); o = vec4(c, 1); }`)
      f.parts({ t0: 0.45, over: 1.8, life: [0.9, 2.3], n: 150, mode: 1, sweep: [-170, 1180, 160], at: [470, 330, 0, 640], v: [20, 90], dir: -1.6, arc: 1.2, g: -60, turb: 14, size: [40, 95], stretch: -1, c: SMK })
      f.full(`${F} void main() { vec2 p = v2p(); float d = dd(p); float env = ss(-120., 10., d) * exp(-max(d, 0.) / 150.) * step(t, 3.4); if (env < .004) { o = vec4(0); return; }
        vec2 q = vec2(p.x * .0105, p.y * .0068 + t * 1.9); vec2 w = vec2(fbm(q * 1.4 + vec2(0, t * .7)), fbm(q * 1.4 + 5.2)); float n = fbm(q + w * 1.5 + vec2(0, t * .5)); float tong = ridge(vec2(p.x * .019 + w.x * 1.8, p.y * .0055 + t * 1.55) + w);
        float k = env * 1.75 * (.35 + n * .95 + .55 * pow(tong, 2.)) - .52; k = max(k, 0.); vec3 c = heat(k * 1.15) * 1.25; float core = pow(max(k - .6, 0.), 1.5) * 1.6; c += vec3(3., 2., .7) * core;
        o = vec4(c, sat(k * 1.35)); }`, true)
      f.parts({ t0: 0.4, over: 1.9, life: [0.7, 2.4], n: 5200, sweep: [-170, 1180, 130], at: [470, 330, 0, 700], v: [30, 330], dir: -1.45, arc: 2.2, g: -130, drag: 0.9, turb: 22, size: [0.8, 3.1], stretch: 0.9, c: EMB })
      f.parts({ t0: 0.7, over: 1.6, life: [1.2, 2.6], n: 900, mode: 2, src: 2, v: [20, 150], dir: -1.5, arc: 2, g: -40, drag: 0.8, turb: 20, size: [1.5, 4.2], spin: 7, c: [[4, 1.4, 0.2, 1], [0.35, 0.1, 0.05, 1], [0.03, 0.03, 0.03, 0]] })
      return { bloom: 0.121, dark: 0.7 * pr(t, 0, 0.5) * (1 - pr(t, 3, 4)), haze: [X - 60, 260, 0, t < 3 ? 15 : 0], shake: add2(jolt(t, 0.55, 5, 1.7)), chroma: 0.25 * (1 - pr(t, 2.4, 3)) }
    },
  },

  judge: {
    len: 4.6,
    env: (r) => ({ list: [...r.a.them.cards, ...r.a.me.cards].filter((c) => c.creature).map(rr), P0: [470, 290] }),
    draw(f, t, e) {
      const on = pr(t, 0.05, 0.7) * (1 - pr(t, 3, 3.8))
      f.full(`float T(int i) { return .95 + .15 * float(i); } void main() { vec2 p = v2p(); vec3 a = bA(p), b = bB(p); float sw = ss(1.6, 2.3, t); vec3 c = mix(a, b, sw);
        for (int i = 0; i < N; i++) { float s = box(p, R[i], 4.); float in1 = ss(1., -1., s), k = t - T(i); if (k > .25) { float gone = ss(.25, .9, k + .35 * fbm(p * .06)); vec3 u = mix(felt(p), b, sw); c = mix(c, mix(a, u, gone), in1); c += vec3(6., 4.6, 2.2) * in1 * pow(4. * gone * (1. - gone), 2.); } c += vec3(7., 5.6, 3.) * in1 * ss(0., .2, k) * exp(-max(k - .2, 0.) * 4.5) * step(0., k); }
        float dk = ${on.toFixed(4)}; c *= mix(1., .24, dk); vec2 q = p - P0; q.y *= 1.12; float z = 1.35 - .35 * ss(.05, 1.3, t); float s1 = sigil(q / z, 262., t * .32); float rv = ss(0., 1., ss(.1, 1.1, t) * 1.3 - fract(atan(q.y, q.x) / 6.2832 + .25) * .3);
        c += vec3(2.7, 1.75, .6) * s1 * dk * rv * .5 * (.75 + .5 * ns(q * .03 + t)); c += vec3(1., .7, .3) * .14 * dk * exp(-length(q) / 190.); o = vec4(c, 1); }`)
      f.full(`float T(int i) { return .95 + .15 * float(i); } void main() { vec2 p = v2p(); vec3 c = vec3(0); for (int i = 0; i < N; i++) { float k = t - T(i); if (k < -.12 || k > 1.5) continue; vec4 r = R[i]; float foot = r.y + r.w * .5; float w = r.z * mix(.16, .56, ss(-.1, .16, k)) * (1. + .22 * (foot - p.y) / 700.); float x = (p.x - r.x) / w; float en = ss(-.12, .02, k) * exp(-max(k - .3, 0.) * 3.6);
          float st = .45 + .9 * fb3(vec2(x * 5. + float(i) * 9., t * 1.4)) * (.7 + .6 * ns(vec2(x * 17., p.y * .004 - t * 5.))); float bd = ss(foot + 12. * sqrt(max(0., 1. - x * x)), foot - 14., p.y); c += (vec3(1.9, 1.3, .55) * exp(-x * x * 2.6) * st * st + vec3(3.4, 2.9, 2.) * exp(-x * x * 40.)) * en * bd; float pl = length((p - vec2(r.x, foot)) * vec2(1., 3.2)); c += vec3(4., 2.8, 1.2) * en * (exp(-pl / 34.) + .8 * exp(-abs(pl - 160. * ss(0., .8, k)) / 5.) * (1. - ss(.2, .8, k))); }
        float a = atan(p.x - 470., p.y + 260.); float ray = fb3(vec2(a * 16., t * .25)) * fb3(vec2(a * 41., -t * .4 + 7.)); c += vec3(1.7, 1.25, .62) * pow(ray, 2.6) * 1.5 * ${on.toFixed(4)} * exp(-p.y / 620.); o = vec4(c, 0); }`, true)
      f.parts({ t0: 0.95, over: 1.3, life: [0.8, 2.3], n: 4600, src: 2, v: [10, 170], dir: -1.57, arc: 1.3, g: -130, drag: 0.8, turb: 13, size: [0.8, 2.7], stretch: 0.5, c: GOLD })
      f.parts({ t0: 0.95, over: 1.5, life: [0.7, 1.6], n: 190, mode: 4, src: 2, v: [5, 90], dir: -1.57, arc: 3, turb: 6, size: [7, 19], c: [[4, 3.4, 2, 1], [3, 2.2, 1, 1], [1.5, 0.9, 0.2, 0]] })
      f.parts({ t0: 0.9, over: 1.5, life: [1.8, 2.7], n: 95, mode: 3, at: [470, 130, 560, 340], v: [6, 46], dir: 1.57, arc: 2, g: 26, turb: 16, size: [9, 19], spin: 2.2, c: [[2, 1.8, 1.4, 0.9], [1.3, 1.15, 0.9, 0.9], [0.9, 0.7, 0.4, 0]] })
      const hits = e.list.map((r, i) => [0.95 + 0.15 * i, r]).filter(([a]) => t > a && t < a + 0.8).slice(-3)
      return { bloom: 0.132, dark: 0.6 * on, shock: hits.map(([a, r]) => [r[0], r[1] + 40, 340 * eo(pr(t, a, a + 0.8)), 9 * (1 - pr(t, a, a + 0.8))]), shake: add2(...e.list.map((_, i) => jolt(t, 0.97 + 0.15 * i, 4, 0.3))), chroma: 0.12 * on }
    },
  },

  void: {
    len: 4.8,
    env: (r) => ({ list: [...r.a.me.cards, ...r.a.them.cards].filter((c) => c.creature).map(rr), P0: [470, 300] }),
    draw(f, t, e) {
      const s = eo(pr(t, 0.15, 1.2)) * (1 - ei(pr(t, 2.75, 3.12))), dk = pr(t, 0.05, 0.8) * (1 - pr(t, 3.1, 3.9)), D = `float RS() { return 62. * ${s.toFixed(4)} + .001; } `
      f.full(`${D} void main() { vec2 p = v2p(), d = p - P0; float r = length(d) + .01, rs = RS(), k = rs / 62.; float bend = rs * rs * 1.5 / (r * r) + .1 * k * exp(-r / 210.); vec2 q = P0 + rot(-k * 2.6 * exp(-r / 150.)) * d * (1. - bend);
        float sw = ss(.55, 1.05, t); vec3 a = bA(q), b = bB(q); vec3 c = mix(a, b, sw); for (int i = 0; i < N; i++) if (t > .55) c = mix(c, felt(q), ss(1., -1., box(q, R[i], 4.)) * (1. - sw)); c *= mix(1., .16, ${dk.toFixed(4)}); c *= 1. + vec3(.5, .15, 1.1) * k * exp(-r / 180.);
        float th = atan(d.y, d.x); float neb = fbm(ang(th + 55. / (r * .02 + 1.) + t * .8, 2.4) + r * .012 - t * .3) * fbm(ang(th + r * .004, 1.7) + r * .008 + t * .2); c += vec3(.5, .1, 1.3) * neb * neb * 3.4 * k * exp(-r / 260.) * ss(rs, rs * 2., r);
        c *= ss(rs * .96, rs * 1.05, r); c += vec3(2.4, 1.9, 4.5) * 7. / (pow(abs(r - rs * 1.09), 1.5) + 1.2) * step(.06, k); o = vec4(c, 1); }`)
      e.list.forEach((r, i) => {
        const a = 0.75 + i * 0.13, k = pr(t, a, a + 1.55); if (t < 0.55 || k >= 1) return; const dx = r[0] - 470, dy = r[1] - 300, th = Math.atan2(dy, dx) + ei(k) * 7.5 + k * 1.6, R = Math.hypot(dx, dy) * (1 - k ** 2.2) , sq = 1 - k ** 1.6
        for (let j = 5; j >= 0; j--) { const kk = Math.max(0, k - j * 0.022), h = Math.atan2(dy, dx) + ei(kk) * 7.5 + kk * 1.6, q = Math.hypot(dx, dy) * (1 - kk ** 2.2); f.card({ x: 470 + Math.cos(h) * q, y: 300 + Math.sin(h) * q, w: r[2] * mx(0.12, 1, 1 - kk ** 1.6), h: r[3] * mx(0.2, 1, 1 - kk ** 1.6) * (1 + 1.5 * Math.sin(Math.PI * kk) * kk), turn: [Math.sin(k * 5 + i) * 0.6 * k, k * 2.2, (h - Math.atan2(dy, dx)) * 1 + kk * 0.6], cut: r, alpha: (j ? 0.16 : 1) * cl(sq * 5), hot: ei(k) * 1.8, glow: [1.4, 0.5, 3.6, 0.35 + k] }) }
      })
      f.full(`${D} void main() { vec2 p = v2p(), d = p - P0; float rs = RS(), k = rs / 62.; if (k < .03) { o = vec4(0); return; } vec2 e = rot(.32) * d; float front = step(0., e.y); vec2 z = vec2(e.x, e.y * 3.5); float R1 = length(z) / rs, r = length(d); float band = ss(1.35, 1.9, R1) * ss(4.9, 2.1, R1); float th = atan(z.y, z.x);
        float n = fbm(ang(th + 9. / R1 + t * 4.2 / R1, 1.7) + R1 * 3.) , n2 = ridge(ang(th + 7. / R1 + t * 3. / R1, 2.2) + R1 * 7.); float br = band * (.25 + 1.5 * n * n + 1.3 * pow(n2, 5.)); float dop = pow(1. + .34 * cos(th - 2.8), 2.); vec3 col = mix(vec3(1.1, .25, 3.2), vec3(3.6, 2.4, 2.8), exp(-(R1 - 1.6) * 1.5)); vec3 c = col * br * dop * 1.05; float hide = front > .5 ? 1. : ss(rs * .97, rs * 1.04, r);
        c *= hide; float R2 = r / rs; float halo = ss(1.04, 1.14, R2) * exp(-(R2 - 1.1) * 7.); c += vec3(2.6, 1.5, 3.6) * halo * (.5 + n) * 1.4; o = vec4(c, max(sat(br * .65 * hide), ss(rs, rs * .95, r) * (1. - sat(br) * front))); }`, true)
      f.parts({ t0: 0.3, over: 2, life: [0.7, 1.5], n: 5200, src: 1, at: [470, 300, 420, 300], v: [0, 30], size: [0.7, 2.3], stretch: 1.3, pull: [470, 300, 0.86, 5.2], c: [[0.3, 0.1, 1, 0], [1, 0.4, 3, 0.8], [2.4, 1.2, 3.6, 0]] })
      f.parts({ t0: 3.1, over: 0.05, life: [0.5, 1.7], n: 4200, at: [470, 300, 6, 6], v: [60, 1250], drag: 2.4, turb: 7, size: [0.8, 2.8], stretch: 1.2, c: VIO })
      const b = pr(t, 3.1, 4.1); return { bloom: 0.143, dark: 0.9 * dk, flash: t > 3.06 ? 1.6 * Math.exp(-(t - 3.06) * 13) : 0, shock: [t > 3.1 && [470, 300, 900 * eo(b), 26 * (1 - b)], t > 3.2 && [470, 300, 520 * eo(b), 12 * (1 - b)]], shake: add2(jolt(t, 3.08, 11, 0.7), [Math.sin(t * 50) * 1.6 * s * pr(t, 1, 2.7), 0]), chroma: 0.7 * s }
    },
  },

  bolt: {
    len: 3.6,
    env: (r) => { const c = r.a.them.cards.find((c) => c.name === 'Colossal Dreadmaw'); return { list: [rr(c)], P0: [c.at.x, c.at.y], P1: [960, 40], C: 'maw' } },
    draw(f, t, e) {
      const r = e.list[0], [x, y] = r, hit = 0.78, fl = (a, d) => (t > a ? Math.exp(-(t - a) * d) : 0), lit = Math.max(fl(hit, 7), fl(1.0, 9), 0.8 * fl(1.22, 8))
      f.full(`void main() { vec2 p = v2p(); float sw = ss(1.9, 2.4, t); vec3 a = bA(p); if (t > ${hit}) a = without(p, a, R[0]); vec3 c = mix(a, bB(p), sw); float r = length(p - P0); float dk = ss(.05, .5, t) * ss(2.6, 1.7, t); c *= mix(1., .28, dk); c *= 1. + vec3(1.6, 2.3, 4.6) * ${(0.6*lit).toFixed(4)} * exp(-r / 200.) * 1.1;
        float k = max(t - ${hit}, 0.); float sc = ss(150., 20., r + 60. * (fbm(p * .03) - .5)) * step(${hit}, t) * ss(3.4, 2., t); c = mix(c, c * .12, sc * .85); float e = cell(p * .035 + 5.); c += (vec3(.4, 1.5, 5.) * exp(-k * 2.4) + heat(1.1) * exp(-k * 1.3)) * sc * .02 / (e + .02) * (.5 + ns(p * .05 + t * 3.)); o = vec4(c, 1); }`)
      if (t > hit) f.card({ x, y, w: r[2], h: r[3], mesh: f.bits, blow: [hit + 0.02, 330, 620, 9], hit: [0.6, 0.3, 0.1, 1.3], glow: [0.6, 2, 6, 2.6 * Math.exp(-(t - hit) * 1.7)], hot: 2.4 * Math.exp(-(t - hit) * 6), char: pr(t, hit, hit + 0.5), alpha: 1 - pr(t, 1.7, 2.3) })
      f.full(`float st(float a) { return t > a ? exp(-(t - a) * 9.)  : 0.; } void main() { vec2 p = v2p(); vec3 c = vec3(0); vec2 a = P1, b = P0; float s = floor(t * 26.);
        float pre = ss(.15, .7, t) * step(t, ${hit}); if (pre > 0.) { float g = 1. - ss(0., 1., length(p - a) / (600. * pre)); c += vec3(.5, 1.1, 3.) * bolt(p, a, mix(a, b, pre * .92), s, 40., 1.1) * .8 + vec3(1., 2., 5.) * exp(-length(p - a) / 60.) * pre; }
        float m = max(st(${hit}), max(st(1.), .8 * st(1.22))); if (m > .004) { float sd = t < 1. ? 3. : t < 1.22 ? 31. : 57.; float j = s * .13; c += vec3(1.6, 2.7, 6.) * bolt(p, a, b, sd + j, 74., 7.5) * m; for (int i = 0; i < 6; i++) { vec2 k = h2(vec2(float(i), sd)); float u = .16 + .13 * float(i); vec2 d = b - a, q = a + d * u + vec2(-d.y, d.x) / length(d) * (ns(vec2(length(d) * u * .013, sd + j)) - .5) * 2.2 * 74. * sin(PI * u); vec2 z = q + rot((k.x - .5) * 2.4) * normalize(d) * (90. + 190. * k.y); c += vec3(.7, 1.4, 4.4) * bolt(p, q, z, sd + float(i) * 7. + j, 34., 2.6) * m; } }
        float k = t - ${hit}; if (k > 0. && k < 1.15) { float v = (1. - k / 1.15); for (int i = 0; i < 7; i++) { vec2 z = h2(vec2(float(i), s * .5)); float an = (float(i) + z.x) / 7. * 6.2832; c += vec3(.6, 1.5, 5.) * bolt(p, b + vec2(cos(an), sin(an)) * 14., b + vec2(cos(an), sin(an) * .9) * (50. + 90. * z.y), s + float(i) * 3., 26., 1.7) * v * v * step(.35, z.y); } c += vec3(1.6, 2.6, 5.) * exp(-length(p - b) / (46. * v + 1.)) * exp(-k * 8.); } o = vec4(c, 0); }`, true)
      f.parts({ t0: hit, over: 0.5, life: [0.35, 1.3], n: 3600, at: [x, y, 40, 60], v: [80, 1050], g: 780, drag: 1.5, size: [0.7, 2.4], stretch: 1.4, c: [[7, 8, 9, 1], [1.6, 3.2, 7, 1], [2.2, 0.5, 0.05, 0]] })
      f.parts({ t0: hit + 0.05, over: 0.8, life: [1, 2], n: 70, mode: 1, at: [x, y, 70, 90], v: [10, 70], dir: -1.57, arc: 2.4, g: -50, turb: 10, size: [16, 42], stretch: -1, c: SMK })
      f.parts({ t0: hit + 0.1, over: 0.9, life: [0.9, 2], n: 700, src: 2, v: [10, 120], dir: -1.57, arc: 2, g: -60, turb: 16, size: [0.8, 2.2], stretch: 0.5, c: EMB })
      const k = pr(t, hit, hit + 0.8); return { bloom: 0.143, dark: 0.7 * pr(t, 0, 0.5) * (1 - pr(t, 1.8, 2.6)), flash: 0.5 * fl(hit, 9), shock: [t > hit && [x, y, 520 * eo(k), 13 * (1 - k)]], shake: add2(jolt(t, hit, 12, 0.5), jolt(t, 1, 6, 0.3), jolt(t, 1.22, 4, 0.3)), chroma: 1.3 * lit }
    },
  },

  counter: {
    len: 3.8,
    env: () => ({ list: [[470, 330, 236, 329]], P0: [470, 330], C: 'tutor' }),
    draw(f, t, e) {
      const up = io(pr(t, 0.05, 0.6)), brk = 1.45, on = pr(t, 0.1, 0.5) * (1 - pr(t, 2.7, 3.4)), x = mx(810, 470, up), y = mx(150, 330, up), w = mx(150, 236, up), h = w * 1.394
      f.full(`void main() { vec2 p = v2p(); vec3 c = mix(bA(p), bB(p), ss(.05, .4, t)); c *= mix(1., .2, ${on.toFixed(4)}); float r = length(p - P0); c += vec3(.006, .03, .12) * ${on.toFixed(4)} * exp(-r / 270.) * (.6 + .8 * fbm(p * .008 + t * .3)); c += vec3(.35, 1.2, 3.) * sigil((p - P0) * vec2(1., 1.), 250., -t * .5) * .32 * ss(.45, 1., t) * ss(2.3, 1.7, t); o = vec4(c, 1); }`)
      f.card({ x, y, w, h, z: 30, turn: [0.12 * Math.sin(t * 2.4) * up, (1 - up) * -1.4 + 0.16 * Math.sin(t * 1.8), 0], mesh: t > brk ? f.bits : f.whole, blow: [brk, 620, 720, 8.5], hit: [0.5, 0.45, 0.13, 1.5], glow: [0.35, 1.7, 5.2, t > brk ? 2.4 * Math.exp(-(t - brk) * 0.9) : 0.35 + pr(t, 0.9, 1.4)], hot: t > brk ? 0.9 * Math.exp(-(t - brk) * 5) : 0, crack: t < brk ? [0.7, 2.6, 7, pr(t, 1.02, 1.42)] : [0.7, 2.6, 7, 1], shine: mx(-0.4, 1.9, pr(t, 0.3, 1.1)), alpha: 1 - pr(t, 2.7, 3.4) })
      f.full(`void main() { vec2 p = v2p(), q = p - P0; float cl = ss(.55, 1.02, t); float R1 = mix(520., 226., cl * cl), r = length(q); float al = ss(.5, .75, t) * ss(1.75, 1.45, t); vec3 c = vec3(0); if (al > .003) { float z = sqrt(max(0., 1. - r * r / (R1 * R1))); vec2 s = q / (R1 * (.55 + .45 * z)) * 6.; const vec2 k = vec2(1., 1.7320508); vec2 a = mod(s, k) - k * .5, b = mod(s + k * .5, k) - k * .5; vec2 g = dot(a, a) < dot(b, b) ? a : b; vec2 id = s - g; g = abs(g); float hx = .5 - max(dot(g, normalize(k)), g.x); float inn = step(r, R1); float fr = pow(1. - z, 2.6); float tw = h1(floor(id * 7.)); float on = ss(0., .25, cl * 1.6 - tw);
          c += vec3(.35, 1.5, 4.2) * inn * on * (.016 / (hx + .016)) * (.22 + .9 * fr); c += vec3(.2, .8, 2.6) * inn * fr * .7; c += vec3(.4, 1.6, 4.) * inn * step(.86, ns(id * 3. + floor(t * 9.))) * .28; c += vec3(1., 2.8, 6.) * 3.4 / (abs(r - R1) + 1.6); c += vec3(.3, .9, 2.4) * exp(-abs(t - 1.03) * 12.) * inn * .5; c *= al; }
        float k = t - ${brk}; if (k > 0.) { float w = exp(-k * 2.6); float an = atan(q.y, q.x); float ray = pow(fb3(ang(an, 3.4)), 4.) * 5.; c += vec3(.8, 2.2, 6.) * ray * w * exp(-r / 260.) * ss(0., .05, k); c += vec3(.5, 1.6, 4.4) * exp(-abs(r - 760. * (1. - exp(-k * 3.))) / 10.) * w; } o = vec4(c, 0); }`, true)
      f.parts({ t0: brk, over: 0.06, life: [0.6, 1.9], n: 4600, at: [470, 330, 200, 280], v: [40, 1000], g: 420, drag: 1.7, turb: 6, size: [0.8, 2.6], stretch: 1.1, c: CYAN })
      f.parts({ t0: brk, over: 0.4, life: [0.8, 1.9], n: 160, mode: 4, at: [470, 330, 240, 320], v: [20, 360], drag: 1.6, g: 120, size: [6, 18], c: [[4, 6, 8, 1], [1.6, 3.4, 6, 1], [0.3, 1, 2.6, 0]] })
      f.parts({ t0: brk + 0.02, over: 0.3, life: [1, 2.1], n: 60, mode: 1, at: [470, 330, 220, 280], v: [20, 220], drag: 1.6, size: [36, 90], stretch: -1, c: [[0.2, 0.5, 1.1, 0.3], [0.05, 0.16, 0.4, 0.28], [0.01, 0.04, 0.12, 0]] })
      const k = pr(t, brk, brk + 0.9); return { bloom: 0.095, dark: 0.8 * on, flash: t > brk ? 0.7 * Math.exp(-(t - brk) * 14) : 0, shock: [t > brk && [470, 330, 700 * eo(k), 24 * (1 - k)], t > 1.02 && t < 1.5 && [470, 330, 240 + 200 * pr(t, 1.02, 1.5), 7 * (1 - pr(t, 1.02, 1.5))]], shake: add2(jolt(t, 1.02, 5, 0.3), jolt(t, brk, 10, 0.5)), chroma: t > brk ? 1.4 * Math.exp(-(t - brk) * 4) : 0.1 }
    },
  },

  death: {
    len: 4.2,
    env: (r) => { const c = r.a.them.cards.find((c) => c.name === 'Colossal Dreadmaw'), g = r.a.them.graveyard; return { list: [rr(c)], P0: [c.at.x, c.at.y], P1: [g.x, g.y], C: 'maw' } },
    draw(f, t, e) {
      const r = e.list[0], [x, y, w, h] = r, cut = 0.62, br = 1.25, on = pr(t, 0.05, 0.5) * (1 - pr(t, 2.6, 3.5)), k = Math.max(0, t - cut), fl = (a, d) => (t > a ? Math.exp(-(t - a) * d) : 0)
      // the line of the cut: from low on the left to high on the right
      const L = [x - w * 0.5, y + h * 0.18, x + w * 0.5, y - h * 0.18], len = Math.hypot(L[2] - L[0], L[3] - L[1]), dx = (L[2] - L[0]) / len, dy = (L[3] - L[1]) / len
      f.full(`void main() { vec2 p = v2p(), d = p - P0; float r = length(d); vec3 a = without(p, bA(p), R[0]); vec3 c = mix(a, bB(p), ss(2.7, 3.4, t)); c *= mix(1., .34, ${on.toFixed(4)});
        c *= 1. + vec3(3.4, 2.7, 1.7) * ${fl(cut, 7).toFixed(4)} * exp(-r / 170.) + heat(.7) * ${(pr(t, br, br + 0.4) * (1 - pr(t, 2.2, 3.2))).toFixed(4)} * exp(-r / 130.) + vec3(.5, 1.1, 1.3) * ${(pr(t, 1.8, 2.3) * (1 - pr(t, 3, 3.6))).toFixed(4)} * exp(-length(p - mix(P0, P1, ss(2.1, 3.3, t))) / 120.) * 1.6;
        float ash = ss(105., 10., length(d * vec2(1., .8)) + 50. * (fbm(p * .04) - .5)) * ss(1.3, 2., t) * ss(3.7, 2.8, t); c = mix(c, vec3(.012, .011, .012), ash * .75); c += heat(pow(ridge(p * .05), 9.) * 3.) * ash * ss(3.2, 1.8, t); o = vec4(c, 1); }`)
      // a shadow under the two halves, then the halves themselves: they slide apart and turn, and crumble from the cut
      const s = eo(pr(t, cut + 0.1, cut + 1.3)), hang = pr(t, 0.05, cut), lift = 1 + 0.05 * io(hang)
      for (const side of [0, 1]) {
        const z = side ? 1 : -1, ox = -z * dx * 26 * s, oy = -z * dy * 26 * s + z * 15 * s
        if (t < cut + 0.02) { if (!side) f.card({ x, y, w: w * lift, h: h * lift, cut: r, turn: [0, 0, 0.012 * Math.sin(t * 42) * hang], hot: 0, glow: [1.6, 1.3, 0.9, 0.5 * hang] }); continue }
        f.card({ x: x + ox, y: y + oy, w: w * lift, h: h * lift, mesh: f.halves[side], cut: r, turn: [z * 0.34 * s, 0.22 * s, z * 0.13 * s], blow: [br, 150, -70, 5], hit: [0.5, 0.5, 1.15, 1.7], glow: [2.6, 1.1, 0.3, 0.12 + 1.1 * pr(t, br - 0.2, br + 0.5)], hot: 0.22 * fl(cut, 9), char: pr(t, br, br + 1.1), alpha: 1 - pr(t, 2.35, 3) })
      }
      f.full(`void main() { vec2 p = v2p(); vec3 c = vec3(0); vec2 A0 = vec2(${L[0].toFixed(1)}, ${L[1].toFixed(1)}), B0 = vec2(${L[2].toFixed(1)}, ${L[3].toFixed(1)}), d = normalize(B0 - A0), q = p - P0; float u = dot(q, d), v = dot(q, vec2(-d.y, d.x));
        // the stroke: a thin moving blade of light, far longer than the card
        float g = (t - ${(cut - 0.1).toFixed(3)}) / .17, head = mix(-330., 330., sat(g)), age = max(t - ${cut.toFixed(3)}, 0.); if (g > 0.) { float tail = ss(-430., 0., u - head) * step(u, head) + .0; float wd = 1.2 + 3.2 * exp(-abs(u) / 120.) * exp(-age * 5.); float fade = exp(-age * 7.); c += vec3(5.5, 4.9, 4.) * exp(-pow(v / wd, 2.)) * tail * fade + vec3(2.4, 1.6, .7) * exp(-abs(v) / 9.) * tail * fade * .5; c += vec3(7., 6., 4.6) * exp(-length(vec2((u - head) * .25, v)) / 5.) * step(g, 1.); }
        // the life that leaves: a pale ribbon that rises, bends and finds the graveyard
        float so = ss(1.7, 2.2, t) * ss(3.75, 3.2, t); if (so > 0.) { float hd = ss(1.9, 3.35, t); for (int i = 0; i < 48; i++) { float a = float(i) / 47., z = hd - a * .55; if (z < 0.) continue; vec2 m = mix(P0, P1, z) + vec2(0, -120.) * sin(z * PI) + vec2(sin(z * 13. - t * 2.), cos(z * 11. + t * 1.6)) * 17. * (1. - z) * a; vec2 dd = p - m; float R1 = mix(6., 2.2, a) * (.7 + .6 * ns(vec2(a * 9., t * 3.))); c += vec3(.5, 1.25, 1.5) * exp(-dot(dd, dd) / (R1 * R1)) * (1. - a) * so * .5; } float ar = exp(-max(t - 3.3, 0.) * 5.) * step(3.3, t); c += vec3(.6, 1.6, 2.) * ar * exp(-length(p - P1) / 13.) * 1.1; }
        o = vec4(c, 0); }`, true)
      f.parts({ t0: cut, over: 0.09, life: [0.25, 0.95], n: 1500, src: 3, at: L, v: [60, 900], dir: Math.atan2(dy, dx), arc: 1.1, g: 620, drag: 1.6, size: [0.7, 2.1], stretch: 1.5, c: [[7, 6.4, 5, 1], [5, 3, 1, 1], [1.6, 0.4, 0.05, 0]] })
      f.parts({ t0: br, over: 1.0, life: [0.8, 2], n: 2600, src: 2, v: [10, 120], dir: -1.45, arc: 2.6, g: -80, drag: 0.8, turb: 20, size: [0.7, 2.3], stretch: 0.5, c: EMB })
      f.parts({ t0: br + 0.1, over: 1.1, life: [1, 2.2], n: 650, mode: 2, src: 2, v: [10, 90], dir: -1.3, arc: 3, g: -34, drag: 0.7, turb: 18, size: [1.2, 3.4], spin: 6, c: [[2.4, 0.8, 0.1, 1], [0.12, 0.09, 0.08, 1], [0.03, 0.03, 0.03, 0]] })
      f.parts({ t0: br + 0.1, over: 0.9, life: [1.1, 2.1], n: 42, mode: 1, at: [x, y, 60, 90], v: [8, 46], dir: -1.57, arc: 2, g: -40, turb: 9, size: [15, 36], stretch: -1, c: SMK })
      f.parts({ t0: 1.8, over: 1.3, life: [0.6, 1.3], n: 420, at: [x, y, 60, 80], v: [5, 50], dir: -1.57, arc: 2, turb: 16, size: [0.8, 2], pull: [e.P1[0], e.P1[1], 0.98, 1.1], c: [[1.6, 3.4, 4, 1], [0.8, 2, 2.4, 0.9], [0.3, 1, 1.4, 0]] })
      const b = pr(t, cut, cut + 0.7); return { bloom: 0.115, dark: 0.7 * on, flash: 0.28 * fl(cut, 10), shock: [t > cut && [x, y, 330 * eo(b), 9 * (1 - b)]], shake: jolt(t, cut, 7, 0.35), chroma: 0.8 * fl(cut, 5) }
    },
  },

  exile: {
    len: 3.9,
    env: (r) => { const c = r.a.them.cards.find((c) => c.name === 'Colossal Dreadmaw'); return { list: [rr(c)], P0: [470, 300], P1: [c.at.x, c.at.y], C: 'maw' } },
    draw(f, t, e) {
      const r = e.list[0], up = io(pr(t, 0.1, 0.75)), on = pr(t, 0.1, 0.6) * (1 - pr(t, 2.7, 3.4)), k = pr(t, 1, 2.05), x = mx(r[0], 470, up), y = mx(r[1], 300, up), w = mx(r[2], 190, up), thin = 1 - ei(k)
      f.full(`void main() { vec2 p = v2p(); vec3 a = bA(p); if (t > .1) a = without(p, a, R[0]); vec3 c = mix(a, bB(p), ss(.7, 1.2, t)); float g = ${on.toFixed(4)}; c *= mix(1., .2, g); vec2 q = p - P0; float r = length(q), op = ss(.35, 1.05, t) * ss(2.7, 2.2, t); float R1 = 236. * op + .01;
        float an = atan(q.y, q.x); float ins = ss(R1, R1 - 8., r); vec3 sky = vec3(.05, .035, .14) + vec3(1.3, .7, .3) * 2.2 * pow(fbm(rot(r * .006 - t * .7) * q * .011 + t * .1), 5.) * 2.6 + vec3(.35, .5, 1.5) * pow(fbm(rot(-r * .004 + t * .4) * q * .016 + 9.), 5.) * 5.; float st = step(.985, h1(floor((rot(t * .15) * q + 700.) / 3.))); sky += st * 1.8; sky += vec3(1.6, 1.1, .5) * exp(-r / 34.); c = mix(c, sky, ins * op);
        float edge = 1. / (abs(r - R1 - 7. * (fbm(ang(an, 1.6) + t * 1.4) - .5)) * .28 + .5); c += vec3(2.4, 1.45, .45) * edge * op * (.6 + .9 * fb3(ang(an - t * .7, 3.) + r * .02)); c += vec3(2.2, 1.3, .4) * sigil(q, R1 * 1.24 + 1., t * .55) * .26 * op; float ray = pow(fb3(ang(an, 4.) + t * .4), 3.) * exp(-(r - R1) / 120.) * step(R1, r); c += vec3(2., 1.2, .4) * ray * op * .8; o = vec4(c, 1); }`)
      if (t > 0.1 && k < 1) for (let j = 3; j >= 0; j--) f.card({ x, y, w: w * mx(0.02, 1, thin), h: w * 1.394 * (1 + 1.5 * ei(k)), z: 40 * up, turn: [0.1 * up, Math.max(0, ei(pr(t, 0.75, 2.05)) - j * 0.012) * 21, 0], glow: [3.2, 2.2, 0.9, 0.25 + 2.6 * k], hot: 4 * k ** 2.5, alpha: j ? 0.18 * k : 1, shine: mx(-0.4, 1.9, pr(t, 0.4, 1)) })
      f.full(`void main() { vec2 p = v2p(), q = p - P0; float k = ss(1.5, 2.05, t) * exp(-max(t - 2.05, 0.) * 5.); vec3 c = vec3(4., 3., 1.6) * (3.2 / (abs(q.x) + 1.2) * exp(-abs(q.y) / (260. * k + 1.)) + 1.8 / (abs(q.y) + 1.) * exp(-abs(q.x) / (330. * k + 1.)) + 2. * exp(-length(q) / 46.)) * k; o = vec4(c, 0); }`, true)
      f.parts({ t0: 0.6, over: 1.3, life: [0.5, 1.1], n: 3400, src: 1, at: [470, 300, 330, 300], v: [0, 20], size: [0.8, 2.4], stretch: 1.2, pull: [470, 300, 1, 3.4], c: [[0.8, 0.5, 0.1, 0], [3.4, 2.2, 0.8, 1], [6, 5, 3, 1]] })
      f.parts({ t0: 2.05, over: 0.06, life: [0.6, 1.7], n: 2800, at: [470, 300, 8, 200], v: [40, 760], drag: 2.1, turb: 10, g: -20, size: [0.8, 2.6], stretch: 1, c: GOLD })
      f.parts({ t0: 2.05, over: 0.5, life: [0.6, 1.4], n: 90, mode: 4, at: [470, 300, 260, 260], v: [10, 140], drag: 1, size: [6, 20], c: [[5, 4, 2.4, 1], [3, 2.2, 1, 1], [1, 0.6, 0.2, 0]] })
      const z = pr(t, 2.05, 2.9); return { bloom: 0.07, dark: 0.7 * on, flash: t > 2.03 ? 0.6 * Math.exp(-(t - 2.03) * 12) : 0, shock: [t > 2.05 && [470, 300, 620 * eo(z), 17 * (1 - z)]], shake: jolt(t, 2.05, 6, 0.4), chroma: 0.3 * k }
    },
  },

  dragon: {
    len: 4.6,
    env: (r) => { const c = r.b.me.cards.find((c) => c.name === 'Glorybringer'); return { list: [rr(c)], P0: [c.at.x, c.at.y], P1: [c.at.x, c.at.y + c.at.h / 2], C: 'dragon', wing: true } },
    draw(f, t, e) {
      const r = e.list[0], [x, y] = r, hit = 1.95, on = pr(t, 0, 0.6) * (1 - pr(t, 3.1, 4)), fall = ei(pr(t, 1.62, hit)), k = pr(t, hit, hit + 1)
      f.full(`void main() { vec2 p = v2p(); vec3 c = bA(p); vec3 b = bB(p); if (t > ${hit}) { c = b; } float g = ${on.toFixed(4)}; c *= mix(vec3(1), vec3(.34, .13, .09), g); float h = t - ${hit}; float r = length((p - P1) * vec2(1., 1.25)); float n = fbm(p * .012);
        c += vec3(.5, .07, .01) * pow(fbm(vec2(p.x * .004 + t * .25, p.y * .006 - t * .35)), 2.) * 1.3 * g * ss(620., 0., p.y);
        if (h > 0.) { float reach = 330. * (1. - exp(-h * 5.)) ; float m = ss(reach, reach * .25, r + 90. * (n - .5)) * ss(2.3, 1., h); float e = cell(p * .024 + 2.); float lava = .018 / (e + .012); float land = ss(-2., 6., box(p, R[0], 4.)); c = mix(c, c * .22, m * .8 * land); c += heat(.62) * min(lava, 1.6) * 1.3 * m * land * (.4 + .9 * ns(p * .03 - t * 1.2)) * exp(-h * .8) * 1.5; c *= 1. + heat(.8) * exp(-h * 2.) * exp(-r / 220.); } o = vec4(c, 1); }`)
      const p = pr(t, 0.15, 1.35); if (p > 0 && p < 1) { const fl = 0.78 + 0.22 * Math.sin(t * 9); f.card({ img: e.wing, x: mx(-460, 1420, p), y: 270 - 60 * Math.sin(p * 3), w: 1050, h: 800 * fl, turn: [0, 0, 0.2], alpha: 0.93 }) }
      f.full(`void main() { vec2 p = v2p(); vec3 c = vec3(0); float al = 0.; float k = ss(1.05, 1.4, t) * ss(2.35, 2., t); if (k > 0.) { vec2 a = P1 + vec2(-330., -640.), d = P1 - a; float L = length(d); d /= L; vec2 q = p - a; float u = dot(q, d) / L, v = dot(q, vec2(-d.y, d.x)); float w = mix(16., 118., sat(u)) ; float hd = ss(1.05, 1.5, t) * 1.25; float n = fbm(vec2(u * 5.5 - t * 7.5, v * .018)), n2 = ridge(vec2(u * 9. - t * 11., v * .03 + n)); float x = abs(v) / (w * (.6 + .9 * n)); float en = ss(1.15, .1, x) * step(0., u) * ss(hd, hd - .22, u) * ss(1.17, .98, u); float f = en * (.5 + n * .8 + .7 * n2 * n2) * k; c = heat(f * 1.1) * 1.2 + vec3(3., 2., .7) * pow(max(f - 1., 0.), 1.3) * 1.5; al = sat(f); }
        float h = t - ${hit}; if (h > 0. && h < 1.5) { vec2 q = (p - P1) * vec2(1., 2.1); float r = length(q), an = atan(q.y, q.x); float R1 = 560. * (1. - exp(-h * 3.2)); float n = fbm(ang(an, 1.9) + r * .012 - h * 3.); float w = 22. + 70. * h; float f = exp(-pow((r - R1 + 60. * (n - .5)) / w, 2.)) * (.4 + 1.3 * n) * ss(1.4, .15, h); c += heat(f * 1.05) * 1.2; al = max(al, sat(f * .8)); } o = vec4(c, al); }`, true)
      if (t > 1.6 && t < hit) { const z = mx(520, 0, fall); f.card({ x: mx(x - 110, x, fall), y: mx(y - 210, y, fall), w: r[2], h: r[3], z, turn: [-0.55 * (1 - fall), 0.5 * (1 - fall), -0.3 * (1 - fall)], glow: [5, 1.8, 0.4, 1.2], hot: 0.25 }) }
      if (t >= hit) f.card({ x, y, w: r[2], h: r[3], glow: [5, 1.6, 0.3, 1.5 * Math.exp(-(t - hit) * 1.5)], hot: 0.7 * Math.exp(-(t - hit) * 4), cut: r, from: 'B', alpha: Math.max(0, 1 - pr(t, 3.7, 4.4)), shine: mx(-0.4, 1.9, pr(t, 2.5, 3.3)) })
      f.parts({ t0: 0.1, over: 2.8, life: [1.1, 2.4], n: 1900, at: [470, 640, 1000, 260], v: [10, 90], dir: -1.57, arc: 1.4, g: -70, turb: 24, size: [0.7, 2.2], stretch: 0.6, c: EMB })
      f.parts({ t0: hit, over: 0.12, life: [0.6, 2.2], n: 5200, at: [x, y + r[3] * 0.45, r[2], 10], v: [80, 1050], dir: -1.57, arc: 3.1, g: 520, drag: 1.3, turb: 12, size: [0.8, 3], stretch: 1.1, c: EMB })
      f.parts({ t0: hit, over: 0.6, life: [1, 2.2], n: 100, mode: 1, at: [x, y + 50, 240, 30], v: [30, 170], dir: -1.57, arc: 3, drag: 1, g: -20, size: [30, 80], stretch: -1, c: SMK })
      f.parts({ t0: hit, over: 0.03, life: [0.7, 1.4], n: 160, mode: 2, at: [x, y + 55, 120, 10], v: [200, 760], dir: -1.57, arc: 2.6, g: 1300, drag: 0.6, size: [2, 7], spin: 9, c: [[3, 0.7, 0.1, 1], [0.25, 0.08, 0.04, 1], [0.05, 0.04, 0.04, 0]] })
      return { bloom: 0.132, dark: 0.9 * on, flash: t > hit ? 0.55 * Math.exp(-(t - hit) * 12) : 0, haze: [x - 40, 230, 0, t > 1.1 && t < 3 ? 11 : 0], shock: [t > hit && [x, y + 40, 760 * eo(k), 26 * (1 - k)]], shake: add2(jolt(t, hit, 15, 0.7), jolt(t, 1.1, 3, 0.9)), chroma: t > hit ? 1.1 * Math.exp(-(t - hit) * 4) : 0.1 }
    },
  },

  angel: {
    len: 4.8,
    env: (r) => { const c = r.b.me.cards.find((c) => c.name === 'Serra Angel'); return { list: [rr(c)], P0: [c.at.x, c.at.y], C: 'angel' } },
    draw(f, t, e) {
      const r = e.list[0], [x, y] = r, land = 2.35, on = pr(t, 0, 0.7) * (1 - pr(t, 3.5, 4.5)), dn = io(pr(t, 0.35, 1.75)), set = io(pr(t, 1.85, land)), cx = mx(470, x, set), cy = mx(mx(-190, 285, dn), y, set), w = mx(178, r[2], set), op = eo(pr(t, 0.95, 1.7)) * (1 - pr(t, 2.7, 3.5)), beat = 0.09 * Math.sin(t * 3.2)
      e.P1 = [cx, cy]; e.U = [w, op, beat, on]
      f.full(`void main() { vec2 p = v2p(); vec3 c = mix(bA(p), bB(p), ss(1.7, 2.2, t)); if (t < 2.75) c = mix(c, felt(p), ss(1., -4., box(p, R[0], 4.)) * step(1.7, t) * step(t, ${land})); c *= mix(1., .3, U.w); vec2 a = p - vec2(470., -190.); float an = atan(a.x, a.y), r = length(a); float ray = fb3(vec2(an * 13. + 2., t * .16)) * .7 + .5 * fb3(vec2(an * 37., -t * .3)); ray = pow(sat(ray * 1.25 - .28), 2.2); c += vec3(1.5, 1., .42) * ray * ray * U.w * exp(-r / 700.) * .9; c += vec3(.3, .2, .08) * U.w * exp(-length(p - P1) / 210.); float fl = length((p - vec2(P0.x, P0.y + R[0].w * .5)) * vec2(1., 3.)); float h = t - ${land}; if (h > 0.) c += vec3(3., 2.2, 1.) * (exp(-abs(fl - 460. * (1. - exp(-h * 2.6))) / 7.) * exp(-h * 2.2) + .5 * exp(-fl / 90.) * exp(-h * 1.2)); o = vec4(c, 1); }`)
      f.full(`float feather(vec2 q, float L, float w) { float u = q.x / L; if (u < -.02 || u > 1.04) return 0.; float bend = q.y - L * .13 * u * u; float ww = w * pow(sat(u * 6.), .5) * sqrt(sat(1.03 - u)) ; float d = abs(bend) / max(ww, .3); float body = ss(1., .7, d); return body * (.35 + .5 * (.5 + .5 * sin(u * L * .55 + abs(bend) * 1.3)) + .8 * ss(.14, 0., d)) * (.55 + .7 * u) + .35 * ss(1.25, .95, d) * ss(.75, 1., d); }
        void main() { vec2 p = v2p(); vec3 c = vec3(0); float al = 0.; float k = U.x / 178.; if (U.y > .003) { vec2 q = (p - P1) / k; float sd = sign(q.x); q.x = abs(q.x); q -= vec2(58., -52.); for (int ly = 0; ly < 3; ly++) for (int i = 0; i < 11; i++) { float u = float(i) / 10., l = float(ly); float an = mix(-1.18, .98, pow(u, .85)); an = mix(1.25, an, U.y) + U.z * (1.2 - u) + l * .05; float L = (mix(296., 118., pow(u, .75)) + 24. * sin(u * 9.)) * (1. - .28 * l) * (.35 + .65 * U.y); vec2 z = rot(-an) * (q - vec2(8., 34.) * u); float m = feather(z, L, 27. - 5. * l); float sh = .3 + .2 * l + .25 * ns(vec2(float(i) * 3., l + t)); c = mix(c, vec3(1.25, 1.12, .95) * m * sh + vec3(1.2, .6, .15) * .12 * m, sat(m * 1.2)); al = max(al, sat(m)); } c *= U.y; al *= U.y * .92; c += vec3(1.2, .85, .4) * .3 * exp(-length(q - vec2(110., 0.)) / 130.) * U.y; }
          vec2 h = (p - P1) / k - vec2(0., -152.); h.y *= 3.3; float r = length(h), an2 = atan(h.y, h.x); float hv = ss(.9, 1.5, t) * ss(3.3, 2.7, t); c += vec3(3.6, 2.5, .9) * hv * (4.5 / (abs(r - 62.) + 1.4) + 1.8 / (abs(r - 74.) + 1.2)) * (.65 + .5 * sin(an2 * 24. + t * 5.) * .5 + .4) * .8; o = vec4(c, al); }`, true)
      if (t > 0.35 && t < land) f.card({ x: cx, y: cy, w, h: w * 1.394, z: 60 * dn * (1 - set), turn: [0.1 * Math.sin(t * 2), (1 - dn) * 5 + 0.13 * Math.sin(t * 1.7) * (1 - set), 0], glow: [3, 2.3, 1.1, 0.7], hot: 0.12, shine: mx(-0.4, 1.9, pr(t, 1.1, 1.9)) })
      if (t >= land && t < 3.9) f.card({ x, y, w: r[2], h: r[3], cut: r, from: 'B', glow: [3, 2.2, 1, 1.3 * Math.exp(-(t - land) * 1.6)], hot: 0.8 * Math.exp(-(t - land) * 4), alpha: 1 - pr(t, 3.4, 3.9) })
      f.parts({ t0: 0.5, over: 2.6, life: [1.7, 2.9], n: 170, mode: 3, at: [470, 90, 760, 330], v: [5, 50], dir: 1.57, arc: 2.6, g: 30, turb: 20, size: [8, 22], spin: 2, c: [[2, 1.8, 1.5, 0.9], [1.35, 1.2, 1, 0.95], [0.9, 0.7, 0.4, 0]] })
      f.parts({ t0: 0.2, over: 3.2, life: [1, 2.2], n: 2600, at: [470, 330, 880, 620], v: [4, 40], dir: -1.57, arc: 2.6, g: -22, turb: 16, size: [0.6, 1.9], c: GOLD })
      f.parts({ t0: land, over: 0.1, life: [0.6, 1.7], n: 2400, at: [x, y + r[3] / 2, 90, 8], v: [40, 620], dir: -1.57, arc: 3.1, drag: 2, turb: 10, g: 30, size: [0.8, 2.6], stretch: 0.9, c: GOLD })
      f.parts({ t0: 1.1, over: 2.2, life: [0.5, 1.2], n: 120, mode: 4, at: [470, 260, 560, 360], v: [2, 26], size: [5, 17], c: [[4, 3.4, 2, 1], [3, 2.3, 1.1, 1], [1, 0.7, 0.3, 0]] })
      const k = pr(t, land, land + 1); return { bloom: 0.143, dark: 0.5 * on, flash: t > land ? 0.4 * Math.exp(-(t - land) * 9) : 0, shock: [t > land && [x, y + 30, 520 * eo(k), 11 * (1 - k)]], shake: jolt(t, land, 3, 0.4), chroma: 0.12 }
    },
  },

  ultimate: {
    len: 4.8,
    env: (r) => { const c = r.a.me.cards.find((c) => c.name.startsWith('Chandra')); return { list: [rr(c)], P0: [c.at.x, c.at.y], C: 'chandra' } },
    draw(f, t, e) {
      const r = e.list[0], [x, y] = r, go = 1.75, on = pr(t, 0, 0.8) * (1 - pr(t, 3.4, 4.3)), ch = pr(t, 0.15, go), up = io(pr(t, 0.1, 0.8)) * (1 - io(pr(t, 3.3, 3.9))), cx = mx(x, 520, up), cy = mx(y, 320, up), w = mx(r[2], 176, up)
      e.P1 = [cx, cy]; e.U = [ch, on, Math.max(0, t - go), up]
      f.full(`void main() { vec2 p = v2p(); vec3 a = bA(p); if (t > .1 && t < 3.95) a = without(p, a, R[0]); vec3 c = a * mix(vec3(1), vec3(.2, .1, .1), U.y); vec2 q = p - P1; float r = length(q), an = atan(q.y, q.x); float op = ss(.3, 1.1, t) * ss(3.6, 2.8, t); vec2 z = q * vec2(1., 1.);
        c += (vec3(2.6, .7, .1) * sigil(z, 300. + 60. * U.z, t * .6) * .4 + vec3(2.6, 1., .2) * sigil(z, 178. + 24. * U.z, -t * 1.1) * .4) * op * (.7 + .6 * ns(q * .03 + t * 2.)); if (U.z > 0.) { float h = U.z; float ray = pow(fb3(ang(an, 3.2)), 2.) * 1.5 * (.4 + fb3(ang(an, 8.) + r * .004 - h * 5.)); c += heat(.8) * ray * exp(-h * 1.2) * exp(-r / 520.) * ss(0., .1, h); float cr = cell(p * .02 + 7.); float m = ss(620. * (1. - exp(-h * 3.)), 60., r) * exp(-h * .85); c += heat(.62) * m * .014 / (cr + .012) * (.4 + ns(p * .03 - t)); } c *= 1. + heat(.7) * U.x * step(U.z, .001) * exp(-r / 200.); o = vec4(c, 1); }`)
      f.full(`void main() { vec2 p = v2p(), q = p - P1; float r = length(q), an = atan(q.y, q.x); vec3 c = vec3(0); float al = 0.; float h = U.z; float ch = U.x * step(h, 0.001); if (ch > 0.) { float n = fbm(ang(an + r * .006 - t, 1.6) + r * .015 + t * 2.); float f = exp(-abs(r - 150. * (1.25 - .35 * ch)) / 40.) * (.3 + 1.4 * n * n) * ch; c += heat(f * 1.5) * 1.2; al = sat(f * .6); }
        if (h > 0. && h < 2.1) { float R1 = 700. * (1. - exp(-h * 2.1)); float n = fbm(ang(an + .3 * sin(r * .01), 1.8) + r * .008 - h * 2.6), n2 = ridge(ang(an, 2.6) + r * .016 - h * 4.); float w = 40. + 120. * h; float f = exp(-pow((r - R1 + 110. * (n - .5)) / w, 2.)) * (.35 + 1.2 * n + .7 * n2 * n2) * ss(2., .3, h); c += heat(f * 1.05) * 1.15 + vec3(3., 1.9, .6) * pow(max(f - .95, 0.), 1.3) * 1.2; al = max(al, sat(f * .9)); c += vec3(4., 2.2, .7) * exp(-r / 70.) * exp(-h * 6.); }
        // wings of flame behind the card
        float wg = ss(1.8, 2.3, t) * ss(3.5, 2.9, t); if (wg > 0.) { vec2 z = vec2(abs(q.x), q.y); float s = z.x / 330.; float top = -150. * sin(sat(s) * 2.6) * (1.1 - .3 * s) - 20. * sin(t * 4.) * s, bot = top + 235. * (1. - s * .78); float n = fbm(vec2(z.x * .012 - t * 1.4, z.y * .016 + t * 1.7)); float n2 = ridge(vec2(z.x * .02 - t * 1.5, (z.y - top) * .009 - z.x * .008)); float m = ss(top - 24. + 50. * n, top + 26., z.y) * ss(bot + 40. * n, bot - 80., z.y) * ss(1.05, .7, s) * ss(20., 85., z.x); float f = m * (.35 + .8 * n + .8 * n2 * n2) * wg; c += heat(f * 1.15) * 1.2; al = max(al, sat(f * .8)); } o = vec4(c, al); }`, true)
      if (t > 0.1 && t < 3.95) { const h = Math.max(0, t - go); f.card({ x: cx, y: cy, w, h: w * 1.394, z: 40 * up + (t > go ? 60 * Math.exp(-h * 3) : 0), turn: [0.1 * Math.sin(t * 2.3) * up, 0.22 * Math.sin(t * 1.9) * up, t < go ? Math.sin(t * 60) * 0.012 * ch : 0], glow: [5, 1.7, 0.3, 0.5 + ch + (t > go ? 2 * Math.exp(-h * 2) : 0)], hot: 0.35 * ch * (t < go ? 1 : 0) + (t > go ? 0.9 * Math.exp(-h * 5) : 0), shine: mx(-0.4, 1.9, pr(t, 2.3, 3.1)) }) }
      f.parts({ t0: 0.2, over: 1.1, life: [0.45, 0.95], n: 5200, src: 1, at: [cx, cy, 480, 380], v: [0, 30], size: [0.8, 2.5], stretch: 1.3, pull: [cx, cy, 0.96, 2.4], c: [[0.9, 0.12, 0.02, 0], [4, 1, 0.12, 1], [6, 4, 1.8, 1]] })
      f.parts({ t0: go, over: 0.08, life: [0.7, 2.4], n: 7200, at: [520, 320, 60, 80], v: [100, 1500], drag: 1.7, turb: 20, g: 40, size: [0.8, 3.2], stretch: 1.2, c: EMB })
      f.parts({ t0: go + 0.1, over: 0.8, life: [1, 2], n: 110, mode: 1, at: [520, 330, 700, 420], v: [20, 120], dir: -1.57, arc: 3, g: -30, size: [40, 100], stretch: -1, c: SMK })
      f.parts({ t0: 2.2, over: 1.2, life: [0.8, 1.7], n: 1300, at: [520, 300, 520, 200], v: [10, 110], dir: -1.57, arc: 2.2, g: -90, turb: 20, size: [0.8, 2.3], stretch: 0.6, c: EMB })
      const k = pr(t, go, go + 1.1), k2 = pr(t, go + 0.16, go + 1.2); return { bloom: 0.143, dark: 0.9 * on, flash: t > go ? 0.6 * Math.exp(-(t - go) * 8) : 0, haze: [520, 420, 0, 4 * on], shock: [t > go && [520, 320, 980 * eo(k), 34 * (1 - k)], t > go + 0.16 && [520, 320, 760 * eo(k2), 20 * (1 - k2)]], shake: add2(jolt(t, go, 17, 0.9), t < go ? [Math.sin(t * 77) * 2.4 * ch ** 3, Math.cos(t * 63) * 2 * ch ** 3] : [0, 0]), chroma: 0.15 + (t > go ? 1.8 * Math.exp(-(t - go) * 3) : 0.5 * ch ** 3) }
    },
  },

  storm: {
    len: 5.4,
    env: () => ({ list: [0, 1, 2, 3, 4, 5].map((i) => [212 + i * 104, 372 - 26 * Math.sin((i / 5) * Math.PI), 128, 178]), C: 'grape', P0: [470, 330] }),
    draw(f, t, e) {
      const T = (i) => 0.85 + i * 0.36, on = pr(t, 0, 0.7) * (1 - pr(t, 4.2, 5.1)); let lit = 0, li = 0; for (let i = 0; i < 6; i++) if (t > T(i)) { const v = Math.exp(-(t - T(i)) * 6) ; if (v >= lit) { lit = v; li = i } }
      e.U = [lit, e.list[li][0], li, on]; e.P1 = [e.list[li][0], e.list[li][1]]
      f.full(`void main() { vec2 p = v2p(); vec3 c = bA(p) * mix(vec3(1), vec3(.11, .13, .2), U.w); c *= 1. + vec3(1.6, 2.2, 4.) * U.x * exp(-length(p - P1) / 260.) * 1.5; c += vec3(.01, .016, .035) * U.w * fbm(vec2(p.x * .004 - t * .5, p.y * .008)); o = vec4(c, 1); }`)
      f.parts({ t0: 0.25, over: 4.2, life: [0.35, 0.6], n: 5200, at: [560, -120, 1500, 260], v: [1500, 2000], dir: 1.75, arc: 0.03, size: [0.5, 1.1], stretch: 1.5, c: [[0.2, 0.3, 0.6, 0.35], [0.35, 0.5, 0.95, 0.45], [0.3, 0.45, 0.9, 0.4]] })
      e.list.forEach((r, i) => { const a = T(i), k = pr(t, a, a + 0.35); if (t < a) return; const off = pr(t, 4 + i * 0.07, 4.7 + i * 0.07); f.card({ x: r[0], y: r[1] - 160 * ei(off) + 4 * Math.sin(t * 2.2 + i), w: r[2] * mx(1.35, 1, eo(k)), h: r[3] * mx(1.35, 1, eo(k)), z: 30, turn: [0.08 * Math.sin(t * 2 + i), 0.2 * Math.sin(t * 1.6 + i * 1.3), (i - 2.5) * 0.045], glow: [0.7, 1.8, 6, 0.45 + 2.6 * Math.exp(-(t - a) * 3)], hot: 0.9 * Math.exp(-(t - a) * 7), alpha: 1 - off }) })
      f.full(`void main() { vec2 p = v2p(); float on = U.w; vec2 q = vec2(p.x * .0042, p.y * .0078); vec2 w = vec2(fbm(q + t * .09), fbm(q + 5. - t * .07)); float d = fbm(q * 1.3 + w * 1.7 + vec2(t * .12, 0)); float edge = 250. + 90. * (fbm(vec2(p.x * .006, t * .15)) - .5) * 2.; float m = ss(edge, edge - 190., p.y) * ss(.22, .62, d + .28 * ss(200., 0., p.y)); m *= on; float d2 = fbm(q * 1.3 + w * 1.7 + vec2(t * .12, 0) + vec2(.05, -.09)); float rim = sat((d - d2) * 5.); vec3 c = mix(vec3(.012, .016, .032), vec3(.1, .13, .22), pow(d, 1.6)) + vec3(.1, .14, .25) * rim; float in1 = 0.; for (int i = 0; i < 3; i++) { float s = floor(t * (.6 + .3 * float(i))) + float(i) * 31.; vec2 z = h2(vec2(s, 5.)); float f = fract(t * (.6 + .3 * float(i))); in1 += step(.45, z.y) * exp(-f * 6.) * exp(-length((p - vec2(z.x * 944., 70. + 90. * z.y)) * vec2(1., 1.5)) / 130.); } in1 += U.x * 1. * exp(-length((p - vec2(U.y, 60.)) * vec2(1., 1.4)) / 230.); c += vec3(.8, 1.2, 2.9) * in1 * (.25 + 1.6 * d * d); c *= m;
        vec3 l = vec3(0); if (U.x > .01) { vec2 a = vec2(U.y + 60. * (h1(vec2(U.z, 2.)) - .5), 30.), b = P1 - vec2(0., 60.); float s = U.z * 17. + floor(t * 24.) * .11; l += vec3(1.5, 2.6, 6.5) * bolt(p, a, b, s, 46., 6.5) * U.x; for (int i = 0; i < 4; i++) { vec2 k = h2(vec2(float(i), U.z + 3.)); vec2 z = mix(a, b, .2 + .18 * float(i)); l += vec3(.6, 1.3, 4.2) * bolt(p, z, z + rot((k.x - .5) * 2.6) * vec2(0., 90. + 130. * k.y), s + float(i) * 5., 28., 2.2) * U.x; } for (int i = 0; i < 5; i++) { float an = float(i) * 1.2566 + h1(vec2(floor(t * 14.), float(i))) * 1.2; l += vec3(.5, 1.3, 4.6) * bolt(p, P1 + vec2(cos(an) * 60., sin(an) * 84.), P1 + vec2(cos(an + .9) * 84., sin(an + .9) * 112.), s + float(i), 18., 1.5) * U.x; } } o = vec4(c + l, m * .96); }`, true)
      for (let i = 0; i < 6; i++) { f.parts({ t0: T(i), over: 0.1, life: [0.35, 1.1], n: 620, at: [e.list[i][0], e.list[i][1], 100, 150], v: [60, 720], g: 640, drag: 1.4, size: [0.7, 2.2], stretch: 1.2, c: CYAN }) }
      f.card({ img: e.count(t < T(0) ? 0 : Math.min(6, 1 + Math.floor((t - T(0)) / 0.36))), x: 470, y: 530, w: 420, h: 100, alpha: pr(t, 0.85, 1) * (1 - pr(t, 4.2, 4.7)), z: 40 * lit })
      return { bloom: 0.143, dark: 0.9 * on, flash: 0.1 * lit, shake: add2(...[0, 1, 2, 3, 4, 5].map((i) => jolt(t, T(i), 5 + i, 0.3))), chroma: 0.9 * lit }
    },
  },

  steal: {
    len: 4.2,
    env: (r) => { const a = r.a.them.cards.find((c) => c.name === 'Colossal Dreadmaw'), b = r.b.me.cards.find((c) => c.name === 'Colossal Dreadmaw'); return { list: [rr(a), rr(b)], P0: [r.a.me.life.x + 90, r.a.me.life.y], C: 'maw' } },
    draw(f, t, e) {
      const [a, b] = e.list, go = 1.25, land = 2.3, on = pr(t, 0.05, 0.6) * (1 - pr(t, 3, 3.8)), at = (tt) => { const k = io(pr(tt, go, land)), l = Math.sin(Math.PI * k); return { x: mx(a[0], b[0], k) + 30 * l, y: mx(a[1], b[1], k) - 40 * l, w: a[2] * (1 + 0.7 * l), k, l } }, p = at(t), grab = pr(t, 0.3, 0.85)
      e.P1 = [p.x, p.y]; e.U = [grab, on, p.w, t > land ? 1 : 0]
      f.full(`void main() { vec2 p = v2p(); vec3 a = bA(p); if (t > .1) a = without(p, a, R[0]); float s = ss(1.5, 2., t); vec3 b = bB(p); if (t < ${land}) b = without(p, b, R[1]); vec3 c = mix(a, b, s); c *= mix(vec3(1), vec3(.26, .2, .36), U.y); float r = length(p - P1); c += vec3(.16, .02, .42) * U.y * exp(-r / 190.) * (.5 + fbm(p * .014 - t * .5)); float h = t - ${land}; if (h > 0.) { vec2 q = (p - R[1].xy); c += vec3(1.8, .5, 4.6) * sigil(q, 118. + 30. * h, t * .9) * .5 * exp(-h * 1.7); } o = vec4(c, 1); }`)
      const D = `void main() { vec2 p = v2p(); vec3 c = vec3(0); float al = 0.; float g = U.x, off = ss(${land} + .55, ${land}, t); if (g * off > .003) { vec2 a = P0, b = P1; vec2 d = b - a; float L = length(d); d /= L; vec2 nrm = vec2(-d.y, d.x); vec2 q = p - a; float u = dot(q, d) / L; for (int i = 0; i < 7; i++) { float fi = float(i), ph = fi * .9 + t * (2.6 + .3 * fi); float e = sin(PI * sat(u)); float v = dot(q, nrm) - e * ((fi - 3.) * 17. + 26. * sin(u * 9. + ph) + 60. * (fb3(vec2(u * 4. - t * 1.3, fi * 7.)) - .5)) - (fi - 3.) * 9. * u; float w = mix(9., 3.2, u) * (.7 + .6 * ns(vec2(u * 30. - t * 9., fi))); float x = abs(v); float vis = step(0., u) * ss(g * 1.05, g * 1.05 - .06, u); float body = ss(w, w * .35, x); float z = sqrt(sat(1. - x * x / (w * w))); vec3 k = mix(vec3(.16, .02, .5), vec3(1.6, .6, 4.4), pow(z, 3.) * (.35 + .9 * ns(vec2(u * 60. - t * 14., fi * 3. + v * .2)))); k += vec3(4., 2.6, 6.) * pow(z, 12.) * step(.72, ns(vec2(u * 24. - t * 10., fi * 5.))); float m = body * vis * off; c = mix(c, k, m); al = max(al, m); c += vec3(.8, .16, 2.4) * 1.5 / (x + 5.) * exp(-x * .03) * ss(-.02, .08, u) * ss(g * 1.05 + .1, g * 1.05 - .1, u) * off * (1. - body) * .55; }
          vec2 z = p - P1; float bx = box(z, vec4(0., 0., U.z, U.z * 1.394), 8.); float th = atan(z.y, z.x); for (int i = 0; i < 3; i++) { float w = 7. + 6. * sin(th * (5. + float(i)) + t * (4. - float(i) * 3.) + float(i) * 2.); c += vec3(1.3, .35, 3.6) * 2.2 / (abs(bx - w) + 1.4) * ss(.85, 1., g) * off * .8; } } o = vec4(c, al * .95); }`
      if (t > 0.1 && t < 3.6) { for (let j = 6; j >= 0; j--) { const q = at(t - j * 0.045); if (j && (t < go || t > land + 0.3)) continue; f.card({ x: q.x + (t < go ? Math.sin(t * 60) * 2.6 * pr(t, 0.8, go) : 0), y: q.y, w: q.w, h: q.w * 1.394, z: 60 * q.l, turn: [0.5 * q.l * (q.k < 0.5 ? 1 : -1), 0.8 * Math.sin(q.k * 6.28), 0.25 * q.l], glow: [1.6, 0.4, 4.6, 0.3 + 1.2 * grab * (1 - pr(t, land, 3.4)) + (j ? 1.4 : 0)], hot: j ? 0.8 : t > land ? 1.3 * Math.exp(-(t - land) * 5) : 0.1 * grab, alpha: j ? 0.07 * (1 - j / 7) : 1 - pr(t, 3.2, 3.6) }) } }
      f.full(D, true)
      f.parts({ t0: 0.4, over: 1.9, life: [0.5, 1.2], n: 2600, src: 3, at: [e.P0[0], e.P0[1], p.x, p.y], v: [10, 110], turb: 16, drag: 1, size: [0.7, 2.1], stretch: 0.6, c: VIO })
      f.parts({ t0: land, over: 0.07, life: [0.5, 1.5], n: 2600, at: [b[0], b[1], 80, 110], v: [60, 760], drag: 2, turb: 9, size: [0.8, 2.6], stretch: 1, c: VIO })
      f.parts({ t0: go, over: 1.1, life: [0.7, 1.5], n: 60, mode: 1, at: [p.x, p.y, 90, 120], v: [10, 60], size: [22, 54], stretch: -1, turb: 8, c: [[0.2, 0.05, 0.5, 0.3], [0.06, 0.02, 0.18, 0.35], [0.01, 0, 0.04, 0]] })
      const k = pr(t, land, land + 0.8); return { bloom: 0.085, dark: 0.7 * on, flash: t > land ? 0.4 * Math.exp(-(t - land) * 12) : 0, shock: [t > land && [b[0], b[1], 520 * eo(k), 18 * (1 - k)]], shake: add2(jolt(t, land, 8, 0.45), jolt(t, 0.85, 4, 0.4)), chroma: 0.2 + 0.6 * p.l }
    },
  },

  dawn: {
    len: 5.6,
    env: () => ({ list: [], P0: [470, 300] }),
    draw(f, t) {
      const a = io(pr(t, 0, 0.8)) * (1 - io(pr(t, 3.9, 5.1))), sun = io(pr(t, 1.1, 3.7)); f.env.U = [sun, a, 0, 0]
      f.full(`void main() { vec2 p = v2p(); vec3 c = mix(bA(p), bB(p), ss(1.5, 2.5, t)); c *= 1. + vec3(1., .6, .2) * 1.2 * ss(3.6, 4.2, t) * ss(5.5, 4.4, t) * exp(-p.y / 420.); o = vec4(c, 1); }`)
      f.full(`vec3 sky(vec2 p, float s, vec2 sn) { float hz = 500.; float y = (hz - p.y) / hz; vec3 n = mix(vec3(.012, .018, .06), vec3(.002, .004, .018), y); vec3 d1 = mix(vec3(2.1, .72, .2), vec3(.55, .2, .42), ss(0., .35, y)); d1 = mix(d1, vec3(.06, .12, .4), ss(.25, .95, y)); vec3 d2 = mix(vec3(2.2, 1.35, .6), vec3(.34, .55, 1.05), ss(0., .6, y)); vec3 c = mix(n, d1, ss(.08, .5, s)); c = mix(c, d2, ss(.55, 1., s)); return c; }
        void main() { vec2 p = v2p(); float s = U.x, al = U.y; if (al < .003) { o = vec4(0); return; } float hz = 505.; vec2 sn = vec2(610., mix(600., 215., s)); float r = length(p - sn); vec3 c = sky(p, s, sn); float up = step(p.y, hz);
        float ngt = 1. - ss(.1, .5, s); vec2 g = floor(p / 3.2); float z = h1(g); c += vec3(1.3, 1.5, 2.) * step(.9905, z) * (.4 + .9 * h1(g + 5.)) * (.6 + .4 * sin(t * 5. + z * 900.)) * exp(-length(fract(p / 3.2) - .5) * 4.) * 3. * ngt; float mw = fbm(rot(.5) * p * .006) * exp(-pow((p.y - 90. - p.x * .22) / 100., 2.)); c += vec3(.2, .22, .5) * mw * mw * 1.6 * ngt;
        for (int i = 0; i < 3; i++) { float fi = float(i); float x = p.x * .0036 + fi * 1.7; float bs = 250. - 45. * fi + 80. * (fbm(vec2(x + t * .07, fi * 3. + t * .05)) - .5) * 2.; float h = bs - p.y; float cur = ss(0., 14., h) * exp(-max(h, 0.) / (90. + 40. * fi)); float st = .35 + 1.1 * pow(ns(vec2(x * 24. + 3. * fbm(vec2(x * 3., t * .2)), t * .4)), 2.); c += mix(vec3(.08, 1.2, .55), vec3(.75, .18, 1.2), ss(20., 170., h)) * cur * st * .62 * ngt; }
        vec2 m = p - vec2(230., 130. + 260. * s); float ml = length(m); c = mix(c, vec3(1.5, 1.6, 1.9) * (.55 + .5 * fbm(m * .05 + 3.)), ss(34., 32., ml) * ngt); c += vec3(.3, .36, .6) * exp(-max(ml - 32., 0.) / 40.) * ngt;
        float day = ss(.12, .4, s); c += vec3(9., 6., 2.6) * ss(43., 40., r) * day * up; c += vec3(3.2, 1.6, .5) * exp(-r / 74.) * day * 1.5 + vec3(1., .5, .2) * exp(-r / 260.) * day; float an = atan(p.y - sn.y, p.x - sn.x); float ray = pow(fb3(ang(an, 4.) + t * .12) * .7 + .45 * fb3(ang(an, 10.) - t * .2), 3.); c += vec3(2.4, 1.4, .55) * ray * day * exp(-r / 430.) * 1.7;
        vec2 q = vec2(p.x * .0035 + t * .02, p.y * .011); float w = fbm(q * 1.5 + 2.); float d = fbm(q + w * 1.1), d2 = fbm(q + w * 1.1 + normalize(p - sn) * .055); float cd = ss(.42, .74, d) * ss(20., 170., p.y) * ss(hz + 10., 360., p.y); vec3 cc = mix(vec3(.03, .035, .08), mix(vec3(1.7, .55, .28), vec3(1.7, 1.45, 1.2), ss(.5, 1., s)), day * (.35 + .65 * sat((d - d2) * 7. + .4))); cc += vec3(5., 2.7, 1.) * exp(-r / 150.) * pow(sat(1. - cd), 1.4) * day * cd; c = mix(c, cc, cd * .88);
        for (int i = 0; i < 4; i++) { float fi = float(i); float ht = 430. + 24. * fi - (74. - 13. * fi) * ridge(vec2(p.x * (.0042 + .0014 * fi) + fi * 9., 1.)) * 1.1 + 12.; float k = ss(ht - 1., ht + 1.5, p.y); vec3 mt = mix(vec3(.004, .006, .018), mix(vec3(.55, .2, .2), vec3(.02, .03, .05), .3 + fi * .22), day); mt += vec3(1.8, .8, .25) * exp(-abs(p.y - ht) / 3.5) * exp(-abs(p.x - sn.x) / 260.) * day * .8; c = mix(c, mt, k); }
        vec2 lf = vec2(470., 330.) - sn; for (int i = 1; i < 6; i++) { float fi = float(i); vec2 o2 = sn + lf * fi * .52; float x = length(p - o2), R1 = 12. + 15. * h1(vec2(fi, 2.)); c += (.5 + .5 * cos(vec3(0, 2, 4) + fi * 1.9)) * (ss(R1, R1 * .8, x) * .05 + .1 * exp(-abs(x - R1) * .7)) * day * ss(1., .6, s) * 1.4; } c += vec3(3., 1.5, .5) * day * 1.3 / (abs(p.y - sn.y) * 1.4 + 2.) * exp(-abs(p.x - sn.x) / 210.);
        float mk = al * ss(-40., 40., (1.25 * 750. * al - p.y) + 60. * (fbm(p * .01) - .5)); o = vec4(c * mk, mk); }`, true)
      f.parts({ t0: 2.4, over: 2, life: [1.2, 2.4], n: 2600, at: [560, 330, 950, 560], v: [5, 60], dir: -1.2, arc: 2.2, g: -14, turb: 18, size: [0.6, 2], c: GOLD })
      f.parts({ t0: 2.6, over: 1.8, life: [0.6, 1.4], n: 90, mode: 4, at: [560, 300, 800, 460], v: [2, 20], size: [5, 16], c: [[4, 3, 1.6, 1], [3, 2, 0.9, 1], [1, 0.6, 0.2, 0]] })
      return { bloom: 0.110, chroma: 0.12 * a }
    },
  },
}

/** the shadow of a dragon seen from above, drawn once */
function wingPicture() {
  const c = document.createElement('canvas'); c.width = 1050; c.height = 800; const g = c.getContext('2d'); g.translate(560, 400); g.scale(1.7, 1.7)
  for (const [blur, col] of [[46, 'rgba(255,90,20,.55)'], [14, 'rgba(255,120,40,.5)'], [3, '#050202']]) {
    g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = '#050202'; g.beginPath(); g.moveTo(235, 0); g.quadraticCurveTo(212, -13, 196, -10); g.quadraticCurveTo(150, -20, 92, -17); g.quadraticCurveTo(74, -78, 60, -122); g.quadraticCurveTo(52, -166, 22, -206)
    for (const s of [-1]) { g.quadraticCurveTo(12, 158 * s, -34, 182 * s); g.quadraticCurveTo(-26, 128 * s, -86, 140 * s); g.quadraticCurveTo(-58, 88 * s, -112, 84 * s); g.quadraticCurveTo(-74, 48 * s, -62, 16 * s) }
    g.quadraticCurveTo(-150, -12, -236, -4); g.lineTo(-262, -20); g.lineTo(-252, 2); g.lineTo(-262, 24); g.lineTo(-234, 8); g.quadraticCurveTo(-150, 14, -62, 18)
    g.quadraticCurveTo(-74, 48, -112, 84); g.quadraticCurveTo(-58, 88, -86, 140); g.quadraticCurveTo(-26, 128, -34, 182); g.quadraticCurveTo(12, 158, 22, 206); g.quadraticCurveTo(52, 166, 60, 122); g.quadraticCurveTo(74, 78, 92, 19); g.quadraticCurveTo(150, 22, 196, 12); g.quadraticCurveTo(212, 14, 235, 0); g.fill()
  }
  g.shadowBlur = 0; g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,110,30,.35)'; for (const s of [-1, 1]) for (const [x, y] of [[22, 206], [-34, 182], [-86, 140], [-112, 84]]) { g.beginPath(); g.moveTo(78, 20 * s); g.quadraticCurveTo(50, 90 * s, x, y * s); g.stroke() } return c
}
const COUNTS = new Map()
function countPicture(n) { if (COUNTS.has(n)) return COUNTS.get(n); const c = document.createElement('canvas'); c.width = 840; c.height = 200; const g = c.getContext('2d'); if (n) { g.font = '700 104px "Cormorant SC", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#4a8cff'; g.shadowBlur = 40; g.fillStyle = '#eaf3ff'; g.fillText(`Storm ${n}`, 420, 100); g.shadowBlur = 14; g.fillText(`Storm ${n}`, 420, 100) } COUNTS.set(n, c); return c }

/** the places and pictures an effect needs, from what was measured on the table */
function envOf(id, rects, img) {
  const e = SCENES[id].env(rects), flat = new Float32Array(48); e.list.slice(0, 12).forEach((r, i) => flat.set(r, i * 4))
  return { P0: [0, 0], P1: [0, 0], P2: [0, 0], ...e, rects: flat, n: Math.max(1, e.list.length), A: img.a, B: img.b, C: e.C ? img.card : null, wing: e.wing ? wingPicture() : null, count: countPicture }
}
