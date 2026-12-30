import { type Creature, JOINT_VERTEX, LAMPS, SEEN } from './creature'

/*
 * Anything in a room that is not four-legged: it brings how far a point is from its body (`float body(vec3 p)`, over its joints J) and what
 * the body looks like there (`vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light)`: its color, how much of a gloss, what glows).
 */
const TOOLS = (joints: number) => `precision highp float; uniform vec3 J[${joints}], foot; uniform float open, t, glow;
float limb(vec3 p, vec3 a, vec3 b, float r, float q) { vec3 d = b - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.); return length(p - a - d * h) - mix(r, q, h); }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float dd(vec3 a) { return dot(a, a); }
// a sheet between three points
float sheet(vec3 p, vec3 a, vec3 b, vec3 c, float thick) { vec3 ba = b - a, pa = p - a, cb = c - b, pb = p - b, ac = a - c, pc = p - c, m = cross(ba, ac);
  return sqrt(sign(dot(cross(ba, m), pa)) + sign(dot(cross(cb, m), pb)) + sign(dot(cross(ac, m), pc)) < 2.
    ? min(min(dd(ba * clamp(dot(ba, pa) / max(dd(ba), 1e-7), 0., 1.) - pa), dd(cb * clamp(dot(cb, pb) / max(dd(cb), 1e-7), 0., 1.) - pb)), dd(ac * clamp(dot(ac, pc) / max(dd(ac), 1e-7), 0., 1.) - pc))
    : dot(m, pa) * dot(m, pa) / max(dd(m), 1e-9)) - thick; }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
// a cylinder along y: how wide, half how tall
float drum(vec3 p, float r, float h, float e) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
float h1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float ns(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + 1.), f.x), f.y), f.z); }`

/** `pad`: how far the body reaches beyond its joints */
export function figure(one: { kind: string; size: number; sound: Creature['sound']; joints: number; pad?: number; body: string; paint: string; life: Creature['life']; starts?: boolean; middle?: Creature['middle'] }): Creature {
  const { joints, pad = 0.075, body, paint, ...rest } = one
  const head = `${TOOLS(joints)}\n${body}`
  return {
    ...rest, joints, coat: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], vertex: JOINT_VERTEX(joints, pad),
    look: `${head}
${SEEN}
uniform mat4 modelMatrix; uniform float size, dim; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampOf[${LAMPS}], ambient; in vec3 at, eye; flat in float deep; out vec4 o;
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
${paint}
void main() { vec3 rd = normalize(at - eye), p = at; float z = 0., near = 9., nearZ = 0., px = length(dFdx(at)) + 1e-5; bool hit = false;
  for (int i = 0; i < 48; i++) { p = at + rd * z; float d = body(p); if (d < near) { near = d; nearZ = z; } if (d < .0012) { hit = true; break; } z += d * .92; if (z > deep * 1.2) break; }
  float edge = 1. - smoothstep(0., max(px * 1.1, .0015), near); if (!hit && edge < .03) discard; if (!hit) p = at + rd * nearZ;
  vec2 h = vec2(.0022, -.0022); vec3 n = normalize(h.xyy * body(p + h.xyy) + h.yyx * body(p + h.yyx) + h.yxy * body(p + h.yxy) + h.xxx * body(p + h.xxx));
  float shine = 0.; vec3 light = vec3(0); vec3 c = paint(p, n, shine, light);
  float close = body(p + n * .03) / .03, low = smoothstep(-.02, .14, p.y), rim = pow(1. - max(0., dot(n, -rd)), 3.); vec3 lit = ambient * (.45 + .55 * n.y * .5 + .28) * mix(.45, 1., low), spark = vec3(0), where = p * size + foot, back = reflect(rd, n);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 l = lampAt[i].xyz - where; float d2 = dot(l, l); l /= sqrt(d2); vec3 of = lampOf[i] * (1. + lampAt[i].w * .08 * sin(t * 9. + sin(t * 5.3) * 2.)) / (d2 + .9);
    lit += of * (max(0., (dot(n, l) + .25) / 1.25) + .5 * rim * max(0., dot(rd, l) + .35)); spark += of * (pow(max(0., dot(back, l)), 24.) * 3. + pow(max(0., dot(back, l)), 4.) * .16); }
  c = (c * lit * mix(1., .45, step(.65, shine)) + mix(vec3(.05), c, step(.5, shine)) * shine * (spark + ambient * .6 * (.5 + .5 * back.y))) * mix(.35, 1., clamp(close, 0., 1.)) + light;
  float al = hit ? 1. : edge; o = vec4(tone(c) * dim, 1.) * al * seen(p * size + foot);
  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(p * size + foot, 1.); gl_FragDepth = clamp(clip.z / clip.w * .5 + .5, 0., 1.); }`,
    shade: `${head}
${SEEN}
uniform float dim, size; in vec3 at, eye; out vec4 o; void main() { float d = max(0., body(vec3(at.x, .02, at.z))), a = max(0., .74 * exp(-d * 26.) - .1); o = vec4(0., 0., 0., min(a, .8) * seen(at * size + foot)); }`,
  }
}
