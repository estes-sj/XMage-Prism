import { FLAME } from '../fx/flames'
import type { Mark } from './live'

/** What rooms and their marks share: noise, light, and the clocks of what happens in them. */
export const LIB = `#version 300 es
precision highp float; uniform float t; uniform sampler2D A, B; uniform float dim, flare, zap, low; uniform vec3 wash, omen; uniform vec2 smith; uniform float spell[5];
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
// lightning: now and then two quick flashes, and one with every great hit
float bolt() { float w = t * .09, n = floor(w), f = fract(w) / .09 - 2.; return max(flare * .9, step(.4, h1(vec2(n, 77.))) * step(0., f) * (exp(-f * 9.) + .7 * step(.24, f) * exp(-(f - .24) * 5.))); }
// what sleeps breathes slowly, and lifts its head when it wakes
float breath() { return .5 + .5 * sin(t * .9); }
// its lids: nearly shut asleep, a slow blink, wide open awake
float lids() { float b = fract(t * .11); return mix(.3 + .08 * breath(), 1., omen.x) * (1. - .95 * ss(.0, .012, b) * ss(.045, .02, b)); }
// a thing somebody clicked, P seconds ago: struck and ringing out, blown aside, and then flaring up; rings that run from there over water
float struck(float P) { return ss(0., .08, P) * exp(-P * 1.7) * step(P, 6.); }
float puff(float P) { return ss(0., .1, P) * ss(.8, .2, P); }
float roar(float P) { return ss(.2, .55, P) * ss(2.3, .8, P); }
float rings(float d, float P) { float f = d - P * 1.15; return P > 6. ? 0. : sin(f * 24.) * exp(-f * f * 9.) * exp(-P * 1.1) * ss(0., .1, P); }
float flick(vec2 p) { return .8 + .28 * ns(p * 3.5 + vec2(t * 1.9, 3.)) + .16 * ns(p * 5. + vec2(9., t * 5.3)); }
`

/** two ships of our own from above, their noses along y, about one long: a ray with drooping wings, and a freighter with its drums */
const SHIP = `
float sun(vec2 n, vec2 side, vec2 way) { return .5 + .5 * dot(normalize(side * n.x + way * n.y + 1e-4), vec2(-.6, -.8)); }
vec4 wings(vec2 q, vec3 glow, vec3 coat, vec2 side, vec2 way) { float x = abs(q.x), e = .012;
  float body = ss(e, -e, x - .085 * sqrt(max(0., 1. - pow(max(0., (q.y - .05) / .45), 2.)))) * step(-.46, q.y) * step(q.y, .49), front = .16 - .62 * x - .5 * x * x, back = -.34 + .12 * sin(x * 7.) - .42 * max(0., x - .3), wing = ss(e, -e, q.y - front) * ss(-e, e, q.y - back) * ss(.48, .46, x);
  vec3 k = coat * (.35 + .9 * sun(vec2(q.x < 0. ? -1. : 1., .3), side, way)) * (.82 + .3 * h1(floor(q * vec2(16., 11.)) + 3.)); k = mix(k, vec3(.7, .45, .2), ss(.03, .015, front - q.y) * wing * .8); k = mix(k, coat * (.7 + 1.1 * sun(vec2(q.x / .09, .2), side, way)), body);
  k = mix(k, glow * 1.6, body * ss(.03, .015, abs(x)) * ss(.07, .05, abs(q.y - .22))); k += glow * 1.8 * ss(.02, 0., abs(q.y - back - .015)) * step(.12, x) * step(x, .3) * wing; return vec4(k, max(body, wing)); }
vec4 drums(vec2 q, vec2 side, vec2 way) { float x = abs(q.x), row = floor((q.y + .36) / .13), f = fract((q.y + .36) / .13) - .5; bool load = q.y > -.36 && q.y < .29; vec2 d = vec2(x - .085, f * .13);
  float drum = load ? ss(.008, -.008, max(abs(d.x) - .062, abs(d.y) - .056)) : 0., spine = step(x, .02) * step(abs(q.y), .42), head = ss(.008, -.008, x - .12 * sqrt(max(0., 1. - pow(max(0., (q.y - .34) / .15), 2.)))) * step(.31, q.y) * step(q.y, .48), tail = step(x, .13) * step(abs(q.y + .425), .055), a = max(max(drum, spine), max(head, tail));
  vec3 tint = mix(vec3(.4, .19, .12), h1(vec2(row, q.x < 0. ? 1. : 4.)) < .5 ? vec3(.2, .33, .35) : vec3(.48, .4, .26), step(.35, h1(vec2(row, q.x < 0. ? 2. : 6.)))); float round_ = d.x / .062 * (q.x < 0. ? -1. : 1.); vec3 k = tint * (.3 + 1.1 * sun(vec2(round_, .25), side, way)) * drum; k = mix(k, vec3(.42, .43, .42) * (.4 + .9 * sun(vec2(q.x / .12, .2), side, way)) * (.85 + .25 * h1(floor(q * 40.))), max(head, tail)); k += vec3(1., .75, .4) * step(.86, h1(floor(q * vec2(50., 60.)))) * max(head, tail) * .7;
  if (q.y < -.48 && q.y > -.62) { float w = ss(.025, .0, abs(x - .07)); k += vec3(1., .55, .2) * 1.6 * w * ss(-.62, -.48, q.y); } return vec4(k + vec3(.05) * spine, a); }`

/**
 * How each kind of mark looks: u runs over its quad from the top left, s is its seed, its width over its height and its speed,
 * col its color; it writes c (light, premultiplied) and al. A room's shader holds only the kinds it has.
 */
const LOOKS = {
  ships: `// what passes outside: every pane of glass shows its own part of one way through the picture, so the frames hide a ship
    float n = floor(t / 24.), e = t - n * 24., s1 = h1(vec2(n, 3.)) < .5 ? -1. : 1., what = h1(vec2(n, 7.)); if (what > .8) discard;
    bool far = h1(vec2(n, 5.)) < .4; vec2 way = far ? vec2(s1, -.02) : vec2(-s1 * .29, -1.); way = normalize(way); vec2 mid = far ? vec2(.89, .05) : vec2(.89 + s1 * .45, .55), P = vec2(pic.x * 1.778, pic.y);
    bool fight = what > .55; float speed = fight ? .19 : what > .2 ? .13 : .085, size = (fight ? .062 : what > .2 ? .1 : .17) * (far ? .55 : 1.), T = far ? 11. : 10.; speed *= far ? 1. : .65;
    for (int i = 0; i < (fight ? 2 : 1); i++) { float d = (e - T) * speed - float(i) * .2; vec2 side = vec2(-way.y, way.x), at = mid + way * d + side * (fight ? .025 * sin(e * 1.7 + float(i) * 1.1) * (far ? .5 : 1.) : 0.), v = (P - at) / size, q = vec2(dot(v, side), dot(v, way)); if (dot(q, q) > 9.) continue;
      vec3 glow = i == 1 ? vec3(1., .5, .18) : vec3(.2, .95, .9); vec4 k = what > .2 ? wings(q, glow, i == 1 ? vec3(.3, .1, .07) : vec3(.34, .37, .39), side, way) : drums(q, side, way); c = mix(c, k.rgb, k.a); al = max(al, k.a); float z = -q.y - .46; c += glow * (what > .2 ? 1.6 : 0.) * ss(.055, 0., abs(q.x)) * step(0., z) * exp(-z * 2.4); }
    if (fight) { float b = fract(e * .55), on = step(b, .5) * step(.3, h1(vec2(floor(e * .55), n))); for (float j = 0.; j < 3.; j++) { float d = (e - T) * speed - .16 + mod(b * 2.4 - j * .16, 1.2) * .3; vec2 side = vec2(-way.y, way.x), v = P - (mid + way * d + side * .012 * sin(e * 1.7)); c += vec3(1., .55, .2) * 2.2 * on * ss(.0022, .0006, abs(dot(v, side))) * ss(.017, .012, abs(dot(v, way))); } }
`,
  flame: `// a candle flame: a teardrop that leans, blue at its foot, in a soft halo
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y) * 2.6 - vec2(0, .7); vec2 p0 = p; p.x += (ns(vec2(t * 1.7, r * 9.)) - .5) * .5 * ss(0., 1., p.y); float h = 1. + .22 * (ns(vec2(t * 4.1, r * 5.)) - .5);
    float out_ = ss(.06, .2, P) * ss(1.15, .7, P); p.x -= way * puff(P) * .7 * ss(0., 1., p.y); h *= (1. - .72 * out_) * (1. + .45 * roar(P - .6)); // blown nearly out, and back
    float y = p.y / h, wd = .2 * sqrt(max(0., y)) * (1. - y) * 2.1; float body = ss(wd + .05, wd - .06, abs(p.x)) * step(0., y) * step(y, 1.); c = mix(vec3(.25, .4, 1.1), hot, ss(.02, .3, y)) * body; c += hot * vec3(.31, .26, .23) * .34 * exp(-dot(p - vec2(0, .45), p - vec2(0, .45)) * 1.9) * (.8 + .4 * ns(vec2(t * 3., r))); c *= 1. - .85 * out_;
    if (P < 2.2) { float thread = p0.x - .16 * sin(p0.y * 5. - P * 7.) * p0.y - way * .1 * p0.y; c += vec3(.34, .33, .36) * exp(-thread * thread * 90. / (.4 + p0.y)) * ss(.1, .4, p0.y) * ss(P * 2., P * 2. - .6, p0.y) * ss(2.2, .9, P) * ss(.1, .3, P); }
    c *= ss(0., .25, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
`,
  fire: `// a wood fire, or the fire in a bowl
    // drawn on a wider and taller quad than its place, which leaves room for its light
    vec2 p = vec2((u.x - .5) * 2. * 1.5, (1. - u.y) * 1.45 - .12), p0 = p; float gone = puff(P), up_ = roar(P); p.x -= way * gone * 1.1 * pow(max(0., p.y), 1.3); p.y *= 1. + .7 * gone; float wd = s.z / 1.5 * 1.45, f = heat(p, wd, r);
    vec2 q = vec2(p.x * wd * 3.2, p.y * 2.1 - t * 2.1) + r * 31.; float n = 1. - abs(2. * fbm(q + .8 * vec2(fbm(q * .8 + 3.), 0)) - 1.); f *= .42 + .8 * pow(n, 1.7);
    float foot = ss(-.02, .3, p.y); c = blazing(f, col.r == 1. ? vec3(-1) : col) * (.35 + .65 * foot); al = .72 * ss(.05, .5, f) * foot;
    float beat = .75 + .5 * ns(vec2(t * 6.5, r * 40.)); c += hot * vec3(.3, .2, .12) * .3 * exp(-dot(p * vec2(1.1, 1.7) - vec2(0, .5), p * vec2(1.1, 1.7) - vec2(0, .5)) * 1.8) * beat;
    c += hot * vec3(.34, .17, .08) * .5 * exp(-dot(p * vec2(1.25, 7.), p * vec2(1.25, 7.))) * beat; // the glow in its bed
    c *= 1. - .25 * gone + .5 * up_;
    if (P < 3.) for (float i = 0.; i < 22.; i++) { float a = h1(vec2(i * 37.7, r * 50. + i * 91.3)), b = h1(vec2(r * 30. + i * 53.1, i * 71.9)), T = P - .06 - .6 * h1(vec2(i * 23.3, i * 67.1 + r)); if (T < 0. || T > 1.7) continue; // sparks that the gust tears out
      vec2 q = vec2((a - .5) * .8 + way * (.75 - .5 * b) * (1. - exp(-T * 2.4)) + .07 * sin(T * 8. + i * 2.4), .1 + .35 * b + (.55 + .6 * a) * T - .14 * T * T); float R = .008 + .012 * a; c += hot * 1.5 * ss(R, R * .3, length((p0 - q) * vec2(wd / 1.45 * 1.5, 1.))) * ss(1.7, .5, T); }
    c *= ss(0., .2, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y + .12)));
`,
  fan: `// a fan behind its grille: curved blades that catch the light
    vec2 p = u * 2. - 1.; float d = length(p), a = atan(p.y, p.x) + t * s.w + d * .9 + 18.8496 * (1. - pow(1. - clamp(P / 4., 0., 1.), 2.5)); if (d > 1.) discard; float b = fract(a / 6.28318 * 14.); float lit = .25 + .75 * pow(b, 1.6); vec3 m = mix(vec3(.015), col, lit * ss(.16, .3, d)) ;
    m *= .55 + .45 * dot(normalize(p + .001), vec2(-.5, -.8)); m = mix(m, col * 1.7, ss(.2, .17, d) * (.5 + .5 * (1. - d / .2))); m *= ss(0., .04, abs(b - .5) < .5 ? min(b, 1. - b) : 0.) ; c = m; al = ss(1., .97, d);
`,
  arc: `// an arc between two points
    float on = max(arc(1. + step(.5, r)), step(P, .7) * (.5 + .5 * h1(vec2(floor(t * 30.), r))) * ss(.7, .4, P)); vec2 p = vec2(u.x, (u.y - .5) * 2.); float e = sin(3.14159 * p.x), sd = floor(t * 24.); float off = ((fbm(vec2(p.x * 5., sd * 1.7 + r * 30.)) - .5) * 1.1 + (ns(vec2(p.x * 26., sd)) - .5) * .16) * e; float d = abs(p.y - off) + .002;
    c = (vec3(.5, .75, 1.6) * .012 / d + vec3(2.5, 3., 4.) * ss(.035, .0, d)) * on * ss(0., .02, p.x) * ss(1., .98, p.x) * ss(1., .6, abs(p.y));
`,
  window: `// clouds pass the moon behind the panes
    float n = fbm(vec2(u.x * 2.2 - t * .035, u.y * 2.6) + r * 9.); vec2 m = u - vec2(.754, .317); /* where the picture has its moon */ c = col * ss(.5, .42, length(u - .5)) * (.3 * exp(-length(m) * 6.) + .5 * ss(.42, .75, n) * exp(-length(m) * 2.6)) * (1. + 2.5 * struck(P));
`,
  pulse: `// something that glows and breathes
    vec2 p = u * 2. - 1.; float b = .55 + .45 * sin(t * s.w + r * 6.28) + (3.4 + sin(P * 11.)) * struck(P * .7); c = col * exp(-dot(p, p) * 3.2) * b * ss(1., .7, max(abs(p.x), abs(p.y)));
`,
  lava: `// lava. A fall: streaks that run down. A pool: plates of dark crust that drift, with the glow in the seams between them
    float e = ss(0., .05, min(u.y, 1. - u.y)) * ss(0., .05, min(u.x, 1. - u.x)), hot;
    if (abs(s.w) > .3) { vec2 q = vec2(u.x * 2.2 * s.z, u.y * 7.); q.x -= t * s.w; float n = fbm(q + 1.2 * vec2(fbm(q * .7 + t * .05), fbm(q * .7 + 5.))); hot = pow(1. - abs(n * 2. - 1.), 3.) * .95; }
    else { vec2 q = u * vec2(s.z, 1.) * 4.6 / min(s.z, 1.); q.y -= t * s.w * 2.; q += .55 * vec2(fbm(q * 1.3 + t * .03), fbm(q * 1.3 + 7.));
      vec2 g = floor(q), f = fract(q); float a = 9., b = 9.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 n = vec2(x, y), v = n + .5 + .4 * sin(t * .22 + 6.28 * vec2(h1(g + n), h1(g + n + 31.))) - f; float d = dot(v, v); if (d < a) { b = a; a = d; } else b = min(b, d); }
      float seam = sqrt(b) - sqrt(a), warm = ns(q * .45 + vec2(t * .07, 3.)), skin = fbm(q * 5.);
      hot = exp(-seam * mix(15., 5., warm)) * (.55 + .7 * warm) + .2 * ss(.45, .75, skin * (.6 + warm * .7)) * ss(.5, .1, seam); }
    // a bubble swells under the skin where it was clicked, dark on top and hot at its foot, and bursts into a ring
    float R = .42 * ss(0., .6, P), up = ss(R, R * .82, far) * step(P, .66), gone = P - .66;
    hot = mix(hot, .18 + 1.5 * pow(min(1., far / max(R, .01)), 5.), up * .9) + .75 * ripples(spot) + .8 * struck(P * .6) * exp(-far * far * 1.6)
      + (gone > 0. ? 1.8 * exp(-pow((far - .3 - gone * .9) * 8., 2.)) * exp(-gone * 2.4) : 0.);
    c = mix(vec3(1.1, .1, .004), vec3(3.4, 1.25, .2), ss(.35, 1.1, hot)) * hot * e;
`,
  water: `// light on moving water
    vec2 q = vec2(u.x * s.z, u.y * 1.6) * 3.2; float a = ns(q + vec2(t * .3, t * .17)), b = ns(q * 1.6 - vec2(t * .24, -t * .2) + 5.); float g = pow(1. - abs(a + b - 1.), 5.); c = col * g * .4 + (col * .8 + .1) * ripples(spot); c *= ss(0., .2, min(u.y, 1. - u.y)) * ss(0., .12, min(u.x, 1. - u.x));
`,
  shaft: `// shafts of light that slowly turn
    float n = ns(vec2(u.x * 7. + t * .05, t * .04 + r * 9.)) * ns(vec2(u.x * 17. - t * .04, 4. + r)); c = col * pow(n * 1.8, 2.) * ss(1., .1, u.y) * ss(0., .22, min(u.x, 1. - u.x));
`,
  spout: `// lava that swells, wells up in a thick gout and falls back in heavy drops
    float w = t * .15 * s.w + r * 7., f = fract(w), e = f / .5; if (e > 1.) discard; float a = floor(w) + r * 13., F = 0.; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y), G = vec2(0);
    // heavy blobs that melt into one body where they touch: a swelling dome, a column behind it, a crown of splashes at its foot
    float dome = ss(0., .16, e) * ss(1., .72, e), lean = (h1(vec2(a, 5.)) - .5) * .16; vec2 d = (p - vec2(0, .012)) / vec2(2.1, 1.); float R = .045 * dome, q = R * R / (dot(d, d) + 1e-5); F += q; G += d * q / (dot(d, d) + 1e-5);
    float old = ss(.42, .9, e); vec2 torn = p + (vec2(ns(p * vec2(9., 6.) - vec2(0., t * 1.3) + a), ns(p * 7. - vec2(0., t) + a + 9.)) - .5) * vec2(.05, .04) * ss(.0, .12, p.y);
    for (float i = 0.; i < 2.; i++) { float b = h1(vec2(a, i + 40.)), up = (i < 1. ? .34 + .16 * b : .15 + .1 * b) * ss(.05 + .1 * i, .34 + .06 * i, e) * (1. - ss(.4 + .05 * b, .86, e)); // a thick gout with a round head, and a lower one that wells up beside it
      float v = clamp(torn.y / max(up, .001), 0., 1.); vec2 c0 = vec2(i * sign(lean + .001) * -.075 + lean * .07 * v * v * up, up * v); d = torn - c0;
      float R_ = (i < 1. ? .056 : .044) * (1.75 * pow(1. - v, 2.6) + .62 + .42 * ss(.55, .95, v)) * (.82 + .36 * ns(vec2(v * 3. - t * 2., a + i * 3.))) * ss(0., .1, up) * (1. - .45 * old); q = R_ * R_ / (dot(d, d) + 1e-5); F += q; G += d * q / (dot(d, d) + 1e-5); }
    for (float i = 0.; i < 9.; i++) { float b = h1(vec2(a, i)), b2 = h1(vec2(i, a)), T = (e - .15 - .03 * i) * 2.; if (T < 0.) continue; // heavy drops, round, each in its own low arc
      vec2 V = vec2(lean * .5 + (b - .5) * 1.15, 1. + .5 * b2 - .5 * abs(b - .5)), c0 = V * T - vec2(0., 1.72 * T * T); if (c0.y < -.03) continue; d = p - c0; vec2 g = normalize(V - vec2(0., 3.44 * T)); d = vec2(dot(d, vec2(-g.y, g.x)), dot(d, g) * .82);
      float R_ = .013 + .018 * b2 * b2; q = R_ * R_ / (dot(d, d) + 1e-5); q *= min(1., q / .3); F += q; G += d * q / (dot(d, d) + 1e-5); }
    float in_ = ss(.92, 1.12, F); vec2 n = normalize(G + 1e-5) * sqrt(clamp(1. / max(F, 1.), 0., 1.)); float nz = sqrt(max(0., 1. - dot(n, n))); vec2 on = p * vec2(17., 8.) - vec2(0., t * 1.5) + a;
    // white-hot where it is thick, deep red where it thins and cools
    float skin = fbm(on + 1.6 * fbm(on * .7 + 4.)), hot = clamp(.62 + .5 * nz - .5 * e + 1.7 * (skin - .47) - .25 * ss(.1, .75, p.y) + .45 * ss(.1, 0., p.y), 0., 1.3);
    vec3 body = mix(vec3(.3, .022, .004), vec3(1.25, .13, .008), ss(.08, .4, hot)); body = mix(body, vec3(3., .72, .06), ss(.38, .8, hot)); body = mix(body, vec3(4.2, 2., .5), ss(.82, 1.2, hot));
    body += vec3(1.5, .3, .03) * .35 * max(0., -n.y) * ss(.5, 0., p.y); c = body * in_; al = in_;
    // its light on the air, and the ring that runs over the pool
    c += vec3(1., .2, .025) * (1. - in_) * (.55 * ss(.12, 1., F) + .22 * dome * exp(-length(p * vec2(1.6, 1.)) * 5.)); float run = abs(length(p * vec2(1., 3.6)) - e * .5); c += vec3(2., .5, .06) * .5 * exp(-run * 60.) * ss(1., .3, e) * ss(.05, .2, e) * ss(.13, .02, p.y) * (1. - in_);
    float bx = p.x / .2, rim = ss(0., .03, p.y - .05 * min(1., bx * bx)) * ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .05, u.y); c *= rim; al *= rim;
`,
  bubbles: `// bubbles that wobble up in a string
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y);
    for (float i = 0.; i < (P < 5. ? 36. : 18.); i++) { float a = h1(vec2(i, r * 50.)), b = h1(vec2(r * 70., i)), y = i < 18. ? fract(t * (.045 + .05 * a) * s.w + b) : P * (.28 + .35 * a) - .3 * b; if (y < 0. || y > 1.) continue; float R = (.006 + .017 * a * a) * (.7 + .5 * y); vec2 q = vec2(((b - .5) * .5 + .16 * sin(t * (1.1 + a) + i * 2.4) * y) * s.z, y), d = (p - q) * vec2(1. + .12 * sin(t * 5. + i), 1.); float l = length(d) / R;
      float in_ = ss(0., .06, y) * ss(1., .86, y); c += (col * (.5 * ss(1.12, .95, l) * ss(.55, 1., l) + .1 * ss(1., .9, l)) + vec3(1.3) * ss(.3, .1, length(d / R - vec2(-.35, .4)))) * in_; }
`,
  jelly: `// a jellyfish: its bell closes, it climbs, it sinks a little
    float w = t * 1.15 + r * 20. + 12.5664 * ss(0., 2.6, P), beat = pow(.5 + .5 * sin(w), 2.); vec2 p = vec2((u.x - .5) * s.z, .5 - u.y); vec2 at = vec2(sin(t * .061 * s.w + r * 9.) * .34 * s.z, .2 * sin(t * .083 * s.w + r * 5.) + .035 * sin(w - 1.1) + .09); float tilt = .3 * cos(t * .061 * s.w + r * 9.); p -= at; p = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * p; float S = .115; p /= S;
    float wide = 1.12 - .26 * beat, high = .82 + .2 * beat; vec2 b = vec2(p.x / wide, p.y / high); float d = length(b), rim = -.12 - .06 * cos(b.x * 16.) * (1. - .4 * beat); float bell = ss(1.02, .95, d) * ss(rim - .05, rim + .05, b.y);
    float rib = .5 + .5 * cos(asin(clamp(b.x / max(.2, sqrt(max(.01, 1. - b.y * b.y))), -1., 1.)) * 9.); c = col * bell * (.16 + .75 * pow(d, 5.) + .16 * rib * ss(.1, 1., d)) + col * bell * .8 * exp(-dot(b - vec2(0, .3), b - vec2(0, .3)) * 9.) + vec3(.5) * bell * ss(.22, .0, length(b - vec2(-.4, .55)));
    float dn = -p.y - .05; if (dn > 0.) { for (float i = 0.; i < 9.; i++) { float x = (i - 4.) * .23 * wide * (1. - .1 * dn) + .16 * sin(dn * 2.3 - t * 2.1 + i * 1.7) * min(1., dn), L = 2.5 + 1.1 * h1(vec2(i, r * 9.)); c += col * .5 * ss(.05, .0, abs(p.x - x)) * ss(L, L * .3, dn); }
      for (float i = 0.; i < 3.; i++) { float x = (i - 1.) * .2 + .2 * sin(dn * 3. - t * 1.7 + i * 2.) * dn * .5, g = .13 * ss(1.9, .2, dn) * (.7 + .3 * sin(dn * 14. + i - t * 2.)); c += col * .42 * ss(g + .04, g - .04, abs(p.x - x)) * ss(1.9, 1.2, dn); } }
    c += col * .16 * exp(-dot(p, p) * .28); c *= 1. + 1.6 * struck(P); al = .3 * bell; c *= ss(0., .06, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
`,
  ghost: `// a wraith climbs out of its grave: a hood with nothing in it, cloth that frays into mist
    float w = t * .055 * s.w + r * 7., f = fract(w), a = floor(w) + r * 11.; if (f > .62 && P < 7.) f = P / 7. * .62; if (f > .62) discard; float e = f / .62, side = h1(vec2(a, 3.)) < .5 ? -1. : 1.; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); p -= vec2(side * .16 * e * s.z + .02 * sin(t * .8 + a), .3 + .28 * ss(0., .8, e) + .012 * sin(t * 1.3)); p /= .23; p.x *= side;
    float y = p.y, low_ = ss(.4, -1.3, y); p.x += .22 * low_ * sin(y * 2.6 + t * 1.2 + a) + (ns(vec2(y * 3. + t * .9, a)) - .5) * .3 * low_ + .1 * (y - .4) * (y - .4) * ss(.3, 1.2, y);
    float hood = .27 * sqrt(max(0., 1. - pow((y - .84) / .4, 2.))), cloak = (.37 - .1 * ss(.35, -.2, y)) * ss(.72, .42, y) * (1. - .75 * ss(-.1, -1.35, y)); float W = max(hood, cloak);
    float fray = (fbm(vec2(p.x * 7. + a, y * 1.6 + t * .3)) - .45) * .5 * ss(.3, -.9, y); float body = ss(W + .03, W - .05, abs(p.x) + fray) * ss(-1.3, -.35, y + .5 * fray) * ss(.0, .06, W);
    vec2 A = vec2(.24, .38), B = vec2(.66, .3 + .07 * sin(t * .9 + a)); float h = clamp(dot(p - A, B - A) / dot(B - A, B - A), 0., 1.); vec2 z = p - mix(A, B, h); float sleeve = ss(.05 + .05 * h, .0, abs(z.x) * .6 + max(z.y, -z.y * mix(.5, .22, h))) ; body = max(body, sleeve * ss(1.02, .9, h + .1 * fray));
    float edge = ss(.0, .16, W - abs(p.x)), folds = pow(1. - abs(2. * fbm(vec2(p.x * 7. + .7 * sin(y * 1.7 + a), y * .8 - t * .22 + a)) - 1.), 1.6); float b = body * (.2 + .75 * folds + .45 * (1. - edge));
    float hollow = ss(1., .72, length((p - vec2(.05, .82)) / vec2(.165, .25))); b *= 1. - .93 * hollow; vec2 E = vec2(abs(p.x - .055) - .062, y - .86); float eyes = exp(-dot(E, E) * 1500.) * hollow;
    float show = ss(0., .22, e) * ss(1., .62, e) * (1. + .9 * struck(P)); c = (col * (b * 1.05 + .1 * exp(-dot(p - vec2(0, .1), p - vec2(0, .1)) * 1.1)) + vec3(1.2, 1.6, 1.4) * eyes) * show; al = (.32 * body + .5 * hollow * body) * show; float rim = ss(0., .12, min(u.x, 1. - u.x)) * ss(0., .1, 1. - u.y); c *= rim; al *= rim;
`,
  bats: `// bats cross in a loose flight
    vec2 p = vec2(u.x * s.z, 1. - u.y); float w = t * .05 * s.w, f = fract(w), way = h1(vec2(floor(w), 1.)) < .5 ? -1. : 1.;
    for (float i = 0.; i < 7.; i++) { float a = h1(vec2(i, floor(w))), b = h1(vec2(floor(w) + 9., i)), x = (f * 2.6 - .25 - .55 * a) * s.z; if (way < 0.) x = s.z - x; vec2 q = vec2(x, .2 + .6 * b + .13 * sin(t * (1.6 + a) + i * 2.) + .05 * sin(t * 4.3 + i)), d = (p - q) / (.07 + .05 * a); if (dot(d, d) > 4.) continue;
      float fl = sin(t * (17. + 6. * b) + i * 3.), X = abs(d.x), top = .16 + fl * .75 * X * (1.35 - X * .55) - .1 * X, low_ = top - .5 * sqrt(max(0., 1. - X * .72)) + .13 * abs(sin(X * 6.8)); float wing = ss(1.4, 1.32, X) * ss(top + .05, top - .03, d.y) * ss(low_ - .05, low_ + .03, d.y); float bd = ss(.2, .13, length(d * vec2(1.25, .62) + vec2(0, .02))), ear = ss(.05, .0, abs(X - .09)) * step(.1, d.y) * ss(.42, .3, d.y); float m = max(wing, max(bd, ear)); c = mix(c, col * (.35 + .9 * ss(top - .16, top, d.y)), m); al = max(al, .95 * m); }
`,
  rumble: `// the earth of a grave jumps, dust and a cold light come out of it
    float q = quake(r), f = fract(t * .1 + r * 7.) / .24; if (q <= 0. && P < 2.4) { q = ss(0., .08, P) * ss(2.4, 1.1, P); f = P / 2.4; } if (q <= 0.) discard; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y);
    float dust = fbm(vec2(p.x * 5. + r * 9., p.y * 4. - t * .5)) * exp(-p.x * p.x * 6. / (s.z * s.z * .3)) * ss(.75, .05, p.y) * ss(0., .12, p.y); c = vec3(.3, .29, .26) * dust * dust * 1.5 * q; al = .5 * dust * q;
    float crack = abs(p.y - .1 - .07 * (fbm(vec2(p.x * 7., r * 20.)) - .5) - .05 * sin(p.x * 5.)); c += col * (.012 / (crack + .012) * exp(-p.x * p.x * 12. / (s.z * s.z)) + .35 * exp(-p.y * 5.) * exp(-p.x * p.x * 9. / (s.z * s.z))) * q * (.6 + .4 * h1(vec2(floor(t * 14.), r)));
    for (float i = 0.; i < 10.; i++) { float a = h1(vec2(i, r * 30.)), T = fract(f * 3.2 + a) * .9; vec2 z = vec2((h1(vec2(r * 40., i)) - .5) * .8 * s.z + (a - .5) * .3 * T, .08 + (.75 + .4 * a) * T - 1.15 * T * T), d = p - z; float R = .012 + .018 * a, m = ss(R, R * .7, length(d + .3 * R * (ns(p * 90.) - .5))) * q; c = mix(c, vec3(.075, .06, .045), m); al = max(al, m); }
    float rim = ss(0., .15, min(u.x, 1. - u.x)) * ss(0., .08, 1. - u.y); c *= rim; al *= rim;
`,
  smoke: `// breath of a sleeper: thin smoke that curls out of a nostril, thick and glowing when it is awake
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); float a = fract(t * .143), out_ = mix(ss(.0, .25, a) * ss(.75, .3, a), 1., omen.x); p.x += (fbm(vec2(p.y * 2.4 - t * .5, r * 9.)) - .5) * .5 * p.y + (r < .5 ? .16 : -.16) * p.y * p.y;
    float w = .035 + .2 * p.y, n = fbm(vec2(p.x * 7. / (.5 + p.y), p.y * 4. - t * 1.1) + 1.4 * fbm(vec2(p.x * 5., p.y * 3. - t * .7) + r * 9.)); float m = exp(-p.x * p.x / (w * w)) * ss(0., .05, p.y) * ss(1., .25, p.y) * ss(.3, .75, n) * out_;
    c = mix(vec3(.2, .17, .16), vec3(1.4, .42, .06), omen.x * ss(.45, .0, p.y)) * m; al = m * mix(.35, .55, omen.x);
`,
  hand: `// the ground breaks open, and what lies in it reaches out; speed says which hand it is
    if (!called(s.w) && P > 6.) discard; float T = (P < 6. ? P : omen.y) - .3 - .5 * r, on = ss(-.3, .1, T) * ss(5.7, 5., T); if (on < .01) discard; vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); vec2 g = (p - vec2(0., .075)) / vec2(.25, .062); float hole = length(g) + .5 * (fbm(p * 14. + r * 9.) - .5);
    c = mix(col * .3 * exp(-abs(hole - .75) * 5.) * step(hole, 1.6), vec3(.004, .003, .003), ss(.8, .6, hole)) * on; al = ss(1., .7, hole) * on;
    vec4 h = hand(p - vec2(0., .06), r, T); c = c * (1. - h.a) + h.rgb; al = max(al, h.a);
    for (float i = 0.; i < 26.; i++) { float a = h1(vec2(i, r * 30.)), b = h1(vec2(r * 17., i)), an = 6.283 * (i / 26.), back_ = sin(an); if (back_ > .25) continue; float fly = clamp(T * 1.6 - .25 * a, 0., 1.); // clods thrown up that come to rest around the hole, before the arm
      vec2 q = vec2(cos(an) * (.24 + .1 * a), .075 + back_ * (.06 + .03 * b)) * vec2(mix(.3, 1., fly), 1.) + vec2(0., (.3 + .35 * b) * 4. * fly * (1. - fly)), d = p - q; float R = (.02 + .026 * a) * on, e = length(d * vec2(1., 1.25)) + .45 * R * (ns(p * 60. + i) - .5); float m = ss(R, R * .8, e);
      c = mix(c, vec3(.1, .075, .05) * (.35 + .9 * ss(-R, R, d.y - d.x * .5)) * (.7 + .6 * ns(p * 80.)), m); al = max(al, m); }
    float dust = fbm(vec2(p.x * 5. + r * 9., p.y * 4. - T * .8)) * exp(-p.x * p.x * 9.) * ss(.6, .05, p.y) * ss(0., .1, p.y) * ss(0., .25, T) * ss(2., .5, T); c += vec3(.2, .19, .16) * dust * dust; al = max(al, .4 * dust);
    float rim = ss(0., .08, min(u.x, 1. - u.x)) * ss(0., .04, 1. - u.y); c *= rim; al *= rim;
`,
  blow: `// hot metal lights up under the hammer, and a wave of heat runs out from it
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y - .45) * 2.; float e = 1. - smith.y, l = length(p * vec2(1., 1.5)); c = col * (.12 + 1.5 * smith.y) * exp(-dot(p, p * vec2(1., 2.4)) * 5.) + col * .5 * smith.y * smith.y * exp(-abs(l - e * .8) * 22.);
    if (P < 1.6) for (float i = 0.; i < 26.; i++) { float a = h1(vec2(i * 37.7, 5. + i * 91.3)), b = h1(vec2(9. + i * 53.1, i * 71.9)), T = P - .1 * b; if (T < 0.) continue; // sparks that spring off the metal
      vec2 q = vec2((a - .5) * 3.4 * T, (.7 + 1.3 * b) * T - 1.9 * T * T); c += vec3(3.2, 1.7, .6) * ss(.028, .006, length(p - q)) * ss(.9 + .5 * a, .3, T); }
    c *= ss(0., .15, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
`,
  gate: `// a doorway to another land: veils of its evening light drift through it, and flood in after a great hit
    vec2 p = vec2((u.x - .5) * s.z, u.y) * 2.2; vec2 q = p + .9 * vec2(fbm(p * .9 + vec2(t * .05, 0.)), fbm(p * .9 + vec2(4., -t * .04))); float v = fbm(q * vec2(1.1, 2.4) + vec2(-t * .06, t * .025)), far_ = exp(-6. * pow(u.y - .62, 2.) * 4.);
    c = col * (pow(v, 3.) * 2.2 + .3 * far_ * (.8 + .2 * sin(t * .5))) * (1. + 2.2 * flare + 1.8 * struck(P)); c += vec3(1., .8, .6) * col * pow(ns(q * 5. + t * .1), 9.) * .8;
    c *= ss(0., .22, min(min(u.x, 1. - u.x), 1. - u.y)) * ss(0., .3, u.y);
`,
  crystal: `// a stone that glows, and blazes when a spell of its color is cast; speed says which color
    vec2 p = u * 2. - 1.; float S = max(spell[int(s.w + .5)], ss(0., .12, P) * ss(2.8, .3, P)), b = .5 + .3 * sin(t * .45 + r * 6.28); c = col * exp(-dot(p, p) * 3.2) * (b + 2.8 * S);
    c += col * S * 2.6 * exp(-pow(abs(p.x) * (7. - 3. * S), 2.)) * ss(1., -.6, p.y) * (.7 + .5 * fbm(vec2(p.x * 6., p.y * 2. + t * 1.6))); float ring = abs(length(p * vec2(1., 1.6)) - (1.05 - S) * 1.1); c += col * S * .9 * exp(-ring * 20.);
    c *= ss(0., .2, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
`,
  under: `// something huge passes below the floor: a whale's shadow, or (at negative speed) a serpent with a light in its eyes
    bool worm = s.w < 0.; float w = t * .036 * abs(s.w) + r, f = fract(w), a = floor(w), way = h1(vec2(a, 5.)) < .5 ? -1. : 1., L = worm ? 1.15 : .8; vec2 p = vec2((u.x - .5) * s.z * way, .5 - u.y);
    float hx = mix(-.5 * s.z - .1, .5 * s.z + L + .1, f * 1.25), x = (hx - p.x) / L; if (x < -.1 || x > 1.2) discard; float mid_ = (h1(vec2(a, 9.)) - .5) * .5 + .1 * sin(p.x * 2.6 + a);
    float y = p.y - mid_ - (worm ? .075 * sin(x * 11. - t * 1.5) * ss(-.1, .5, x) : .035 * sin(x * 4. - t * 1.1) * x * x), W, blur = .016;
    if (worm) { W = .062 * pow(max(0., sin(3.14159 * clamp(x * .96 + .04, 0., 1.))), .45) * (1. - .75 * x) + .016 * ss(.1, .05, abs(x - .07)); float spine = .5 + .5 * cos(x * 95.); W += .014 * spine * ss(.12, .2, x) * ss(1., .7, x); }
    else { W = .125 * pow(max(0., sin(3.14159 * clamp(x * .98 + .02, 0., 1.))), .62) * (1. - .55 * x); float fl = abs(x - .97 - .55 * abs(y)) ; W = max(W, .19 * ss(.075, .03, fl) * step(.86, x)); }
    float m = ss(W + blur, W - blur, abs(y)); if (!worm) { float v = (abs(y) - .06) / .22, q = (x - .27 - .22 * v - .02 * sin(t * 1.1)) / (.085 * (1. - .75 * v)); m = max(m, ss(1.15, .75, abs(q)) * step(0., v) * ss(1., .85, v)); } else { float v = (abs(y) - .04) / .11, q = (x - .22 - .16 * v - .03 * sin(t * 1.5)) / (.045 * (1. - .7 * v)); m = max(m, ss(1.2, .7, abs(q)) * step(0., v) * ss(1., .8, v)); }
    float fade = ss(0., .12, min(u.x, 1. - u.x)) * ss(0., .1, min(u.y, 1. - u.y)); m *= fade; al = m * (worm ? .74 : .5);
    if (worm) { vec2 e = vec2(x - .065, abs(y) - .032) * vec2(L, 1.); c = col * (exp(-dot(e, e) * 9000.) * 3. + .3 * exp(-dot(e, e) * 500.)) * (1. + omen.x) * fade; float dots = ss(.4, .5, fract(x * 26.)) * exp(-pow((abs(y) - W * .6) * 160., 2.)) * ss(.1, .2, x) * ss(1., .8, x); c += col * dots * (.3 + .5 * omen.x) * fade; c += col * .1 * exp(-abs(abs(y) - W) * 60.) * ss(-.03, .05, x) * ss(1.05, .8, x) * fade; }
`,
  bloom: `// buds of light in the grass; they open when life is gained or a green spell is cast
    vec2 p = vec2(u.x * s.z, u.y) * 6.5, i = floor(p); float open = clamp(ss(.05, .22, wash.r - wash.b) + spell[4] + ss(0., .7, P) * ss(7., 4.5, P), 0., 1.), edge = ss(1., .75, length(u - .5) * 2.);
    for (float a = -1.; a < 2.; a++) for (float b = -1.; b < 2.; b++) { vec2 n = i + vec2(a, b); float h = h1(n + r * 57.), g = h1(n + 9. + r * 31.); if (h < .52) continue;
      vec2 q = p - n - .5 - (vec2(g, h1(n + 23.)) - .5) * .8; float R = (.1 + .13 * g) * (.42 + .1 * sin(t * .8 + h * 40.) + (.75 + .5 * g) * ss(g * .4, .6 + g * .4, open)), l = length(q) / R; if (l > 3.) continue;
      float w = abs(cos((atan(q.y, q.x) + g * 6. + .15 * sin(t * .5 + g * 9.)) * 2.5)), petal = ss(.5 + .5 * w + .07, .5 + .5 * w - .07, l), heart = ss(.3, .2, l); vec3 k = mix(vec3(.75, .85, 1.1), col, h1(n + 5.));
      vec3 o1 = mix(k * (.35 + .5 * l), vec3(1.3, .95, .35), heart) * (.4 + .75 * open); c = mix(c, o1 * edge, petal); al = max(al, .92 * petal * edge); c += k * .1 * exp(-l * 1.6) * edge * (.3 + 1.2 * open); }
`,
  koi: `// carp that glide under the water, white with red and black, each on its own round
    float x = (u.x - .5) * s.z, y = .5 - u.y; float edge = ss(1., .8, length(vec2(u.x - .5, u.y - .5) * 2.)); if (edge <= 0.) discard;
    for (float i = 0.; i < 4.; i++) { float a = h1(vec2(i, 3. + r)), b = h1(vec2(i, 11. + r)), way = a < .5 ? -1. : 1., q = way * (t * (.1 + .07 * b) * s.w + omen.x * .4 + swim) + i * 1.57, ra = .16 + .17 * b; vec2 R = vec2(ra * s.z, ra * .95), m = vec2(cos(q) * R.x, sin(q) * R.y) + vec2(.06 * sin(q * 2. + i), .05 * cos(q * 3.));
      vec2 d = normalize(vec2(-sin(q) * R.x, cos(q) * R.y) * way), e = vec2(x, y) - m; float L = .16 + .06 * a; e = vec2(dot(e, d), dot(e, vec2(-d.y, d.x))) / L; if (abs(e.x) > 1.5 || abs(e.y) > .8) continue;
      float v = .5 - e.x * .5, wag = .16 * sin(v * 4.6 - t * (4. + 2. * a) + i) * v * v; e.y -= wag; float W = .23 * pow(max(0., sin(3.14159 * pow(clamp(v, 0., 1.), .72))), .8) + .012, body = ss(W + .05, W - .03, abs(e.y)) * step(-1.02, e.x) * step(e.x, 1.);
      float tl = clamp((v - .92) / .32, 0., 1.), tail = step(.92, v) * ss(1., .85, tl) * ss(.03 + .3 * tl + .05, .03 + .3 * tl - .02, abs(e.y)) * (.35 + .65 * ss(.02, .2, abs(e.y))), f = v - .36 - .7 * (abs(e.y) - W), fin = ss(.11, .05, abs(f)) * ss(W + .26, W + .1, abs(e.y)) * step(W - .03, abs(e.y));
      float n = ns(e * vec2(2.3, 3.4) + i * 9.); vec3 k = mix(vec3(.9, .84, .76), vec3(.95, .2, .03), ss(.46, .54, n)); k = mix(k, vec3(.03, .03, .05), ss(.68, .74, ns(e * 3.6 + i * 5.)) * step(.4, b)); if (i > 2.5) k = vec3(1., .5, .08); k *= .62 + .5 * ss(W, 0., abs(e.y));
      float g = max(body, .55 * max(tail, fin)) * edge; c = mix(c, k * .62, g); al = max(al, g * .86); }
`,
  petals: `// a few cherry petals that sail down; the wind takes more of them after a great hit
    for (float i = 0.; i < 3.; i++) { float z = 3.4 + 1.5 * i, gust = .35 + 1.5 * omen.x; vec2 q = vec2(u.x * s.z * z + t * gust * (.5 + .2 * i) + .5 * sin(t * .6 + u.y * 3. + i * 2.), u.y * z - t * (.3 + .07 * i) * s.w), g = floor(q); float a = h1(g + 17. * i); if (a < .8 - .3 * omen.x) continue;
      vec2 f = fract(q) - vec2(.3 + .4 * h1(g + 3.), .3 + .4 * h1(g + 8.)); float w = t * (1. + a) + a * 40.; f = mat2(cos(w), sin(w), -sin(w), cos(w)) * f; f.y /= .35 + .5 * abs(sin(w * 1.3)); vec2 e = f / .12; float v = clamp(e.x * .5 + .5, 0., 1.), wide = 1.25 * pow(v, .7) * sqrt(1. - v), m = ss(wide, wide - .14, abs(e.y)) * ss(.96 - .2 * ss(.2, .0, abs(e.y)), .9 - .2 * ss(.2, .0, abs(e.y)), v) * step(.01, v) * ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .08, u.y) * ss(1., .85, u.y);
      c = mix(c, mix(vec3(.85, .3, .45), vec3(1., .66, .74), v) * (.4 + .35 * abs(sin(w * 1.3))), m); al = max(al, m * .9); }
`,
  beast: `// the shadow of a dragon that circles overhead
    float w = t * .042 * s.w + r, f = fract(w), a = floor(w), an = (h1(vec2(a, 3.)) - .5) * .9 + (h1(vec2(a, 7.)) < .5 ? 0. : 3.14159); if (f > .5) discard; vec2 p = vec2((u.x - .5) * s.z, .5 - u.y), d = vec2(cos(an), sin(an)); p = vec2(dot(p, d), dot(p, vec2(-d.y, d.x))); p.x -= mix(-1.5, 1.5, f * 2.); p.y -= .1 * sin(p.x * 1.5 + a); p /= .62;
    float beat = sin(t * 2.6), v = abs(p.y) / (.92 + .14 * beat), lead = .2 + .16 * sin(min(v, 1.) * 2.2) - .34 * v * v, rib = abs(sin(v * 9.6)), trail = -.3 + .2 * v + .2 * rib * ss(.1, .3, v); float blur = .035;
    float m = ss(lead + blur, lead - blur, p.x) * ss(trail - blur, trail + blur, p.x) * ss(1.02, .96, v); float bx = p.x, side = .06 * sin(bx * 5. + t * 1.3) * ss(-.2, -.8, bx);
    float W = bx > .2 ? mix(.055, .03, (bx - .2) / .4) + .032 * ss(.07, .0, abs(bx - .6)) : bx > -.25 ? .085 : .06 * ss(-1.05, -.25, bx) + .06 * ss(.07, 0., abs(bx + 1.)); m = max(m, ss(W + blur, W - blur, abs(p.y - side)) * ss(.72, .66, bx) * ss(-1.12, -1.05, bx));
    al = .56 * m * ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .1, min(u.y, 1. - u.y));
`,
  gust: `// sand or snow that the wind drives past in veils: a breath now and then, a storm after a great hit
    float k = clamp(ss(.5, .85, ns(vec2(t * .07, r * 20.))) * .55 + omen.x, 0., 1.), x = u.x * s.z; vec2 q = vec2(x * 1.3 - t * .9 * s.w, u.y * 5. + .35 * sin(x * 1.4 + t * .5)); float n = fbm(q + .9 * vec2(fbm(q * .6), 0.)), fine = ns(vec2(x * 7. - t * 6. * s.w, u.y * 46. + 3. * n));
    float m = ss(.36, .85, n + .16 * fine) * k * ss(0., .18, min(u.x, 1. - u.x)) * ss(0., .25, min(u.y, 1. - u.y)); c = col * m * (.6 + .6 * fine); al = .42 * m;
`,
  books: `// books that fly back to their shelves: open, their covers beat like wings
    for (float i = 0.; i < 4.; i++) { float w = t * .034 * s.w + i * .27 + r, f = fract(w), a = h1(vec2(floor(w), i)), e = f / .8; if (e > 1.) continue; float way = a < .5 ? -1. : 1.; vec2 p = vec2((u.x - .5) * s.z * way, 1. - u.y);
      vec2 at = vec2(mix(-.45, .45, e) * s.z, .16 + .34 * a + .42 * sin(e * 2.2) + .03 * sin(t * 2.1 + i)); float S = .085 * ss(0., .08, e) * ss(1., .9, e); if (S < .004) continue; vec2 d = (p - at) / S; float roll = .18 * sin(t * 1.3 + i); d = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * d; if (dot(d, d) > 5.) continue;
      float beat = sin(t * (5.5 + a) + i * 2.), X = abs(d.x), wide = 1.05 - .28 * abs(beat), y = d.y - X * beat * .55 - .1 * sin(X * 3.); float page = ss(wide - .02, wide - .1, X) * ss(.6, .54, abs(y)), cover = ss(wide + .1, wide + .02, X) * ss(.7, .64, abs(y - .03));
      vec3 hide = a < .33 ? vec3(.22, .03, .03) : a < .66 ? vec3(.03, .09, .16) : vec3(.05, .13, .06); vec3 leaf = vec3(.62, .53, .38) * (.5 + .5 * ss(0., .35, X)) * (.75 + .3 * beat * sign(d.x)); leaf *= 1. - .3 * ss(.5, .9, sin(y * 34.)) * ss(.12, .2, X) * ss(wide - .15, wide - .25, X) * ss(.46, .4, abs(y));
      vec3 b = mix(hide * (.7 + .4 * beat * sign(d.x)), leaf, page); float m = max(cover, page); c = mix(c, b, m); al = max(al, m); c += col * .16 * exp(-dot(d, d) * .55) * (1. - m); }
`,
  storm: `// night rain on the panes, and lightning behind them
    float L = bolt(), n = fbm(vec2(u.x * 2.4 - t * .09, u.y * 2.2) + r * 9.); c = col * (.05 + .16 * ss(.35, .8, n)) + vec3(.5, .6, 1.) * L * (.3 + .9 * ss(.3, .75, n));
    float a = floor(t * .09), x = .5 + (h1(vec2(a, 3.)) - .5) * .5 + (fbm(vec2(u.y * 5., a)) - .5) * .5 + (ns(vec2(u.y * 26., a)) - .5) * .05; c += vec3(2.4, 2.7, 3.6) * L * .012 / (abs(u.x - x) + .008) * ss(.75, .35, u.y);
    for (float i = 0.; i < 3.; i++) { vec2 q = vec2(u.x * s.z * (16. + 9. * i) + u.y * 1.4, u.y * (1.5 + .5 * i) - t * (2.9 + .6 * i)), g = floor(q); float z = h1(g + i * 17.); vec2 f = fract(q); c += vec3(.42, .52, .7) * (.22 + L) * step(.62, z) * ss(.12, .0, abs(f.x - .5)) * ss(.0, .5, f.y) * ss(1., .8, f.y); }
    vec2 g = floor(u * vec2(7. * s.z, 9.)); float run = fract(t * (.06 + .1 * h1(g)) + h1(g + 4.)); vec2 f = fract(u * vec2(7. * s.z, 9.)) - vec2(.2 + .6 * h1(g + 8.), run); c += vec3(.4, .5, .7) * (.3 + L) * ss(.06, .02, length(f * vec2(1., .55))); c = max(c, 0.);
    vec2 b = abs(fract(u * vec2(3., 5.) + .5) - .5) / vec2(3. / s.z, 5.); c *= .06 + .94 * ss(.009, .014, min(b.x, b.y)); al = 1.;
`,
  flash: `// what lightning throws through a window onto the floor
    vec2 q = fract(u * vec2(2., 3.)); float bars = ss(.0, .09, min(q.x, 1. - q.x)) * ss(0., .07, min(q.y, 1. - q.y)); c = col * (bolt() * 1.1 + .05) * bars * ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .1, min(u.y, 1. - u.y)) * ss(1.1, .1, u.x);
`,
  snow: `// snow that falls past the panes in the dusk
    c = mix(col * .55, col * .16, u.y) + col * .1 * fbm(vec2(u.x * 3. + t * .12, u.y * 3.)); for (float i = 0.; i < 4.; i++) { float z = 7. + 5. * i; vec2 q = vec2(u.x * s.z * z + sin(t * .5 + i + u.y * 3.) * .5 + t * (.3 + .1 * i), u.y * z - t * (1.5 + .35 * i)), g = floor(q); vec2 f = fract(q) - vec2(.25 + .5 * h1(g + i), .25 + .5 * h1(g + 9. * i + 3.)); c += vec3(.85, .92, 1.1) * (1. - .17 * i) * ss(.17, .05, length(f)) * step(.38, h1(g + 21. * i)); } al = 1.;
`,
  ship: `// an airship that drifts through the clouds
    float f = fract(t * .0085 * s.w + r); vec2 p = vec2((u.x - .5) * s.z, .5 - u.y) - vec2(mix(-.5, .5, f) * (s.z + 1.6), .05 * sin(t * .3)); p /= .42; float tilt = .03 * sin(t * .23); p = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * p;
    vec2 e = (p - vec2(0., .32)) / vec2(1.02, .36); float l = length(e), hull = ss(1.02, .98, l), z = sqrt(max(0., 1. - l * l)), rib = .5 + .5 * cos(asin(clamp(e.y / max(.05, sqrt(max(.0, 1. - e.x * e.x))), -1., 1.)) * 9.), hoop = ss(.45, .48, abs(fract(p.x * 3.) - .5));
    vec3 b = vec3(.8, .4, .32) * (.6 + 1.0 * max(0., dot(vec3(e, z), normalize(vec3(.55, .25, .5))))) * (.8 + .2 * rib) + col * .5 * pow(1. - z, 3.) * ss(-.3, .8, e.x); b *= 1. - .35 * hoop; c = b * hull; al = hull;
    vec2 v = vec2(-p.x - .86, abs(p.y - .32)); float fin = ss(.0, .03, v.x) * ss(.36, .33, v.x) * ss(.12 + v.x * .85, .09 + v.x * .85, v.y) * (1. - hull); c += vec3(.62, .2, .18) * fin; al = max(al, fin);
    vec2 g = p - vec2(.05, -.27); float keel = ss(.46, .44, abs(g.x) + .5 * max(0., -g.y)) * ss(.1, .085, abs(g.y)); c = mix(c, vec3(.26, .13, .08) * (1. + ss(-.02, .09, g.y)), keel); al = max(al, keel); float win = ss(.035, .025, abs(fract(g.x * 7.) - .5) * .14) * ss(.03, .02, abs(g.y - .02)) * keel * step(abs(g.x), .38); c += vec3(2.2, 1.2, .4) * win;
    float rope = ss(.012, .0, abs(abs(p.x - .05) - (.36 + .18 * (p.y + .17) / .2))) * step(-.18, p.y) * step(p.y, .06); c = mix(c, vec3(.06, .04, .04), rope * (1. - hull)); al = max(al, rope * .8); vec2 h = p - vec2(-.52, -.27); float prop = ss(.17, .15, abs(h.y)) * ss(.03, .01, abs(h.x)) * (.35 + .3 * sin(t * 31.)); c = mix(c, vec3(.3, .2, .12), prop); al = max(al, prop);
    float mist = ss(.42, .75, fbm(vec2(u.x * s.z * 1.3 - t * .02, u.y * 3.) + 4.)), rim = ss(0., .08, min(u.x, 1. - u.x)) * ss(0., .06, min(u.y, 1. - u.y)); c *= (1. - .5 * mist) * rim; al *= (1. - .5 * mist) * rim;
`,
  steam: `// a valve lets go: steam shoots up and rolls away; all of them after a great hit
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y); float w = t * .11 * s.w + r * 7., f = fract(w) / .34, k = max(step(f, 1.) * step(.35, h1(vec2(floor(w), r))) * ss(0., .08, f) * ss(1., .55, f), max(omen.x, 2.4 * ss(0., .1, P) * ss(3., .8, P))), head = max(min(1.2, f * 2.6), max(omen.x, step(P, 2.6) * ss(0., .5, P)) * 1.2);
    float W = (.03 + .3 * p.y * p.y + .1 * p.y) * (1. + .7 * ss(0., .3, P) * ss(3., 1., P)), n = fbm(vec2(p.x * 6. / (.4 + p.y), p.y * 4.5 - t * 2.6) + 1.3 * fbm(vec2(p.x * 4., p.y * 3. - t * 1.7) + r * 5.)); float m = exp(-p.x * p.x / (W * W)) * ss(.0, .04, p.y) * ss(head, head - .3, p.y) * ss(1., .45, p.y) * ss(.22, .7, n + .35 * ss(.3, 0., p.y)) * k; m *= ss(0., .1, min(u.x, 1. - u.x)); c = col * m * (.55 + .6 * n); al = .6 * m;
`,
  stag: `// a stag of light steps out between the trees, looks about and is gone
    float w = t * .026 * s.w + r, f = fract(w), a = floor(w), way = h1(vec2(a, 2.)) < .5 ? -1. : 1.; if (f > .56) discard; float e = f / .56, goes = ss(.0, .42, e) * .5 + ss(.6, 1., e) * .5, walks = ss(0., .06, e) * ss(.46, .4, e) + ss(.58, .66, e), ph = goes * 34., looks = ss(.42, .5, e) * ss(.62, .56, e);
    vec2 p = vec2((u.x - .5) * s.z * way - mix(-.3, .3, goes) * s.z, 1. - u.y - .02) / .74; p.y -= .012 * abs(sin(ph)) * walks; float d = 9.; 
    d = blend(d, limb(p, vec2(-.2, .56), vec2(.0, .555), .1, .092), .03); d = blend(d, limb(p, vec2(.0, .555), vec2(.18, .575), .092, .112), .05); vec2 nk = vec2(.36 - .03 * looks, .84 + .03 * looks + .008 * sin(ph)); d = blend(d, limb(p, vec2(.2, .62), nk, .07, .036), .06);
    vec2 hd = nk + vec2(.115, -.05 + .05 * looks); d = blend(d, limb(p, nk, hd, .04, .019), .02); d = min(d, limb(p, nk + vec2(-.015, .02), nk + vec2(-.075, .065), .016, .004)); d = blend(d, limb(p, vec2(-.29, .6), vec2(-.335, .53), .022, .01), .03);
    for (float i = 0.; i < 4.; i++) { bool fore = i > 1.5; float q = ph + (i == 1. || i == 2. ? 3.14159 : 0.) + (fore ? .6 : 0.), sw = sin(q) * walks, lift = max(0., cos(q)) * walks; vec2 hip = vec2(fore ? .17 : -.2, .5), kn = hip + vec2(.07 * sw + (fore ? .012 : -.015), -.2 + .02 * lift), ft = hip + vec2(.14 * sw - .05 * lift + (fore ? 0. : -.03), -.48 + .07 * lift); d = blend(d, limb(p, hip, kn, fore ? .045 : .062, .02), .03); d = blend(d, limb(p, kn, ft, .02, .012), .012); }
    for (float i = 0.; i < 2.; i++) { vec2 b = nk + vec2(-.005 - .02 * i, .032), m1 = b + vec2(-.07 - .02 * i, .1), m2 = m1 + vec2(.015 - .03 * i, .11), m3 = m2 + vec2(.06, .05); d = min(d, limb(p, b, m1, .011, .009)); d = min(d, limb(p, m1, m2, .009, .007)); d = min(d, limb(p, m2, m3, .007, .003)); d = min(d, limb(p, b + vec2(-.015, .03), b + vec2(.05, .085), .008, .003)); d = min(d, limb(p, m1, m1 + vec2(.065, .06), .008, .003)); d = min(d, limb(p, m2, m2 + vec2(-.035, .065), .007, .003)); }
    float show = ss(0., .12, e) * ss(1., .86, e), n = fbm(p * vec2(9., 5.) + vec2(-t * .25 * way, t * .3)), in_ = ss(.006, -.006, d); c = col * (in_ * (.22 + .55 * n + .5 * ss(-.05, .0, d)) + .8 * exp(-abs(d) * 90.) + .2 * exp(-max(d, 0.) * 13.)) * show; al = .35 * in_ * show;
    float rim = ss(0., .1, min(u.x, 1. - u.x)) * ss(0., .05, u.y); c *= rim; al *= rim;
`,
} as const

/** what some of them need besides */
const LIMB = `// how far it is to a limb that tapers, and two bodies that grow together
float limb(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 q = b - a; float h = clamp(dot(p - a, q) / dot(q, q), 0., 1.); return length(p - a - q * h) - mix(ra, rb, h); }
float blend(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
`
/** where the stag of light is on its way, for the shaders of the 3D room: how far through its visit, how far along, which way, and its stride */
export const STAG_WAY = `// how tall one of the stag's own units is in the room, and how far from the middle it walks
const float TALL = 2.15, WALK = 1.57;
vec4 stagWay(float t, float seed, float pace) { float w = t * .026 * pace + seed, e = fract(w) / .56, a = floor(w); vec3 q = fract(vec3(a, 2., a) * .1031); q += dot(q, q.yzx + 33.33); float way = fract((q.x + q.y) * q.z) < .5 ? -1. : 1.;
  float goes = smoothstep(.0, .42, e) * .5 + smoothstep(.6, 1., e) * .5, walks = smoothstep(0., .06, e) * smoothstep(.46, .4, e) + smoothstep(.58, .66, e); return vec4(e, goes, way, walks); }
`
/** The stag as a body: the 2D look's limbs, with a left and a right side, felt along the line of sight. */
const STAG_BODY = `${STAG_WAY}
float limb3(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 q = b - a; float h = clamp(dot(p - a, q) / dot(q, q), 0., 1.); return length(p - a - q * h) - mix(ra, rb, h); }
float stagBody(vec3 p, float ph, float walks, float looks) {
  float d = blend(limb3(p, vec3(-.2, .56, 0.), vec3(0., .555, 0.), .1, .092), limb3(p, vec3(0., .555, 0.), vec3(.18, .575, 0.), .092, .112), .05), z = abs(p.z);
  vec3 nk = vec3(.36 - .03 * looks, .84 + .03 * looks + .008 * sin(ph), .02 * looks), hd = nk + vec3(.115, -.05 + .05 * looks, .05 * looks);
  d = blend(d, limb3(p, vec3(.2, .62, 0.), nk, .07, .036), .06); d = blend(d, limb3(p, nk, hd, .04, .019), .02); d = blend(d, limb3(p, vec3(-.29, .6, 0.), vec3(-.335, .53, 0.), .022, .01), .03);
  for (float i = 0.; i < 4.; i++) { bool fore = i > 1.5; float left = i == 1. || i == 2. ? 1. : -1., q = ph + (left > 0. ? 3.14159 : 0.) + (fore ? .6 : 0.), sw = sin(q) * walks, lift = max(0., cos(q)) * walks;
    vec3 hip = vec3(fore ? .17 : -.2, .5, .055 * left), kn = hip + vec3(.07 * sw + (fore ? .012 : -.015), -.2 + .02 * lift, .005 * left), ft = hip + vec3(.14 * sw - .05 * lift + (fore ? 0. : -.03), -.48 + .07 * lift, 0.);
    d = blend(d, limb3(p, hip, kn, fore ? .045 : .062, .02), .03); d = blend(d, limb3(p, kn, ft, .02, .012), .012); }
  // ears and antlers, the same on both sides
  vec3 s = vec3(p.xy, z), b = nk + vec3(-.01, .032, .012), m1 = b + vec3(-.075, .1, .07), m2 = m1 + vec3(.0, .11, .05), m3 = m2 + vec3(.06, .05, -.02);
  d = min(d, limb3(s, nk + vec3(-.015, .02, .02), nk + vec3(-.06, .06, .075), .016, .004)); d = min(d, limb3(s, b, m1, .011, .009)); d = min(d, limb3(s, m1, m2, .009, .007)); d = min(d, limb3(s, m2, m3, .007, .003));
  d = min(d, limb3(s, b + vec3(-.02, .03, .02), b + vec3(.05, .085, .03), .008, .003)); d = min(d, limb3(s, m1, m1 + vec3(.065, .06, .01), .008, .003)); return min(d, limb3(s, m2, m2 + vec3(-.035, .065, .03), .007, .003)); }
`
const STAG_3D = `// the stag of light as a body in the room: what you see of it depends on where you stand
    vec4 g = stagWay(t, s.y, s.w); if (g.x > 1.) discard; float ph = g.y * 34., looks = ss(.42, .5, g.x) * ss(.62, .56, g.x);
    vec3 way = vec3(g.z, 1., 1.), ro = eye * way / TALL, rd = normalize(spot * way / TALL - ro); vec3 oc = ro - vec3(.04, .62, 0.); float hb = dot(oc, rd), off = sqrt(max(0., dot(oc, oc) - hb * hb)); if (off > .86) discard;
    float reach = sqrt(.86 * .86 - off * off), z = max(0., -hb - reach), end = -hb + reach, near = 9.; bool hit = false; vec3 p = ro;
    for (int i = 0; i < 40; i++) { p = ro + rd * z; float d = stagBody(p, ph, g.w, looks); near = min(near, d); if (d < .002) { hit = true; break; } z += d * .9; if (z > end) break; }
    float show = ss(0., .12, g.x) * ss(1., .86, g.x), body = 0., edge = exp(-max(near, 0.) * 90.);
    if (hit) { vec2 h = vec2(.004, -.004); vec3 n = normalize(h.xyy * stagBody(p + h.xyy, ph, g.w, looks) + h.yyx * stagBody(p + h.yyx, ph, g.w, looks) + h.yxy * stagBody(p + h.yxy, ph, g.w, looks) + h.xxx * stagBody(p + h.xxx, ph, g.w, looks));
      body = 1.; edge = pow(1. - abs(dot(n, rd)), 2.2); }
    c = col * (body * (.24 + .5 * fbm(p.xy * vec2(9., 5.) + vec2(p.z * 6. - t * .25, t * .3))) + .85 * edge + .2 * exp(-max(near, 0.) * 13.) * ss(.86, .55, off)) * show; al = .35 * body * show;
`
const BONE = `// one bone, thicker at its ends: keeps the nearest of all in z, with the way it faces
void bone(vec2 p, vec2 a, vec2 b, float ra, float rb, float lift, inout float z, inout vec3 n, inout float knob) { vec2 q = b - a; float h = clamp(dot(p - a, q) / dot(q, q), 0., 1.), e = abs(h - .5) * 2., R = mix(ra, rb, h) * (.72 + .42 * e * e * e); vec2 d = (p - a - q * h) / R; float l = dot(d, d); if (l > 1.) return; float y = lift + R * sqrt(1. - l); if (y > z) { z = y; n = vec3(d, sqrt(1. - l)); knob = e; } }
`
const HAND = `// a hand of bones digs itself out of a grave, gropes about and is drawn back down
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
`

/** how many clicks in a 3D room go on at once */
export const POKES = 6
/** The rings of every click on water or lava that still run: one more click adds its own. `swim`: how much farther the fish are, for being startled. */
const RIPPLES = `uniform vec4 poke[${POKES}]; uniform float felt[${POKES}], swim;
float ripples(vec3 at) { float sum = 0.; for (int i = 0; i < ${POKES}; i++) if (felt[i] == 1.) sum += rings(length(at.xz - poke[i].xz), poke[i].w); return max(0., sum); }`

export const KINDS = Object.keys(LOOKS) as Mark['kind'][]

/** The marks' shader for a room with these marks, `solid` for one you can walk round. In w: the place on the quad; in s: kind, seed, width over height, speed. */
export function markShader(marks: { kind: Mark['kind'] }[], solid = false): string {
  const has = new Set(marks.map((m) => m.kind))
  // a flame in a bowl is drawn as a fire
  if (has.has('flame')) has.add('fire')
  const looks = (Object.entries(LOOKS) as [Mark['kind'], string][]).filter(([kind]) => has.has(kind))
  return `${LIB} in vec3 w; in vec2 pic; flat in vec4 s; flat in vec3 col; ${solid ? 'in vec3 spot, eye; flat in vec2 since; flat in vec3 tap; ' : ''}out vec4 o;
${solid ? RIPPLES : 'const float swim = 0.; float ripples(vec3 at) { return 0.; }'}
${has.has('ships') ? SHIP : ''}
${has.has('hand') ? BONE + HAND : ''}${has.has('stag') ? LIMB + (solid ? STAG_BODY : '') : ''}
void main() { vec2 u = w.xy / w.z; float r = s.y; int k = int(s.x + .5); vec3 c = vec3(0); float al = 0.;
  float P = ${solid ? 'since.x' : '99.'}, way = ${solid ? 'since.y' : '1.'}, far = ${solid ? 'length(spot.xz - tap.xz)' : '99.'}; ${solid ? '' : 'vec3 spot = vec3(0);'} // when it was clicked in a 3D room, which way that blows it, and how far from there this is
  vec3 hot = col.r == 1. ? vec3(3.2, 1.9, .7) : col * 1.3; // a flame's own color
  ${looks.map(([kind, look]) => `if (k == ${KINDS.indexOf(kind)}) { ${solid && kind === 'stag' ? STAG_3D : look} }`).join(' else ')}
  if (k < 2 || k == ${KINDS.indexOf('pulse')} || k == ${KINDS.indexOf('spout')}) c *= LIVE;
  o = vec4((1. - exp(-c)) * dim, al); }`
}
