"""A mage's sanctum above the clouds: a polished floor with the paths of five moons, a doorway to another land behind the red
crystal, bookcases bent along the edge, an alchemist's bench at one side and a place to read at the other."""
import random
from kit import *
from kit import _done, _solid, bmesh
reset()
world((0.05, 0.045, 0.14), 0.7)
r = random.Random(33)
pale = tex('marble_01', 0.4, (0.62, 0.58, 0.72), 0.35)
night, dusk, plum = tex('marble_01', 0.3, (0.075, 0.085, 0.2), 0.16), tex('marble_01', 0.34, (0.3, 0.27, 0.42), 0.24), tex('marble_01', 0.27, (0.2, 0.15, 0.29), 0.3)
dark, wood = tex('rock_wall_10', 0.35, (0.2, 0.18, 0.28), bump=1.5), tex('dark_wood', 0.5, (0.3, 0.2, 0.2))
gold = plain((0.85, 0.6, 0.25), 0.24, 1)
HAZE = (0.0078, 0.0051, 0.0210)  # where the clouds end and the sky begins
box((0, 24, -14), (90, 0.2, 60), sky([(0.42, (0.002, 0.002, 0.012)), (0.56, (0.02, 0.015, 0.09)), (0.66, (0.09, 0.03, 0.2)), (0.78, (0.3, 0.12, 0.42))], 0.085, 1.2, (1, 1, 1.5), ('Z', -2.5, -8.5, HAZE)), bevel=0)
for i in range(420):
    k = r.random() ** 3; ball((r.uniform(-26, 26), 23.5, r.uniform(-9, 22)), 0.018 + 0.04 * k, plain((0, 0, 0), 1, glow=(0.75, 0.82, 1), k=round(2 + 6 * k)))
# a banded planet with its ring, half in shadow
ball((-11.5, 22, 0.4), 2.7, sky([(0.36, (0.012, 0.006, 0.03)), (0.5, (0.09, 0.035, 0.1)), (0.6, (0.3, 0.13, 0.16)), (0.72, (0.55, 0.32, 0.22))], 0.5, 0.5, (0.35, 0.35, 2.6), ('X', -10.5, -14.2, (0.004, 0.003, 0.012))))
for q, k in ((3.6, 0.32), (3.85, 0.2), (4.15, 0.4), (4.4, 0.16)):
    ring((-11.5, 22, 0.4), q, 0.05, plain((0, 0, 0), 1, glow=(0.8, 0.55, 0.45), k=k), rot=(1.25, 0.35, 0))
# a sea of clouds far below, its tops in the moonlight
box((0, 8, -9), (90, 34, 0.2), sky([(0.4, (0.001, 0.001, 0.007)), (0.53, (0.007, 0.004, 0.032)), (0.63, (0.05, 0.014, 0.09)), (0.72, (0.05, 0.09, 0.2)), (0.84, (0.3, 0.2, 0.36))], 0.12, 1.3, (1, 1.7, 1), ('Y', 7, 23.5, HAZE)), bevel=0)
C = -0.4
at = lambda q, a, z=0.0: (q * math.cos(a), C + q * math.sin(a), z)
def sector(q0, q1, a0, a1, h, mat, z=0.0, group=None):
    """a piece of a round slab between two circles and two angles, its top at `z`"""
    n = max(2, round((a1 - a0) * 16)); A = np.linspace(a0, a1, n + 1)
    def make(b):
        v = [[b.verts.new(at(q, a, z - d)) for q, d in ((q0, 0), (q1, 0), (q1, h), (q0, h))] for a in A]
        for i in range(n):
            for k in range(4):
                b.faces.new((v[i][k], v[i][(k + 1) % 4], v[i + 1][(k + 1) % 4], v[i + 1][k]))
        b.faces.new(v[0][::-1]); b.faces.new(v[-1]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    _solid(make, (0, 0, 0)); return _done(mat, group)
bend = lambda q, a0, a1, z=0.0, n=40: [at(q, a, z) for a in np.linspace(a0, a1, n)]
TAU = 2 * math.pi
AETHER = (0.22, 0.45, 1)
aether, glyph = plain((0.01, 0.02, 0.06), 0.2, glow=AETHER, k=0.26), plain((0, 0, 0), 1, glow=(0.45, 0.65, 1), k=1.1)
# ---- the floor: night in the middle, a round of dusk-colored slabs, a narrow run of liquid light, a walk of plum stone
tube((0, C, -0.5), 3.95, 0.5, night, n=96)
for i in range(24):
    a = i * TAU / 24; sector(3.95, 5.9, a + 0.004, a + TAU / 24 - 0.004, 0.5, dusk if i % 2 else pale if i % 6 == 0 else tex('marble_01', 0.31, (0.25, 0.23, 0.37), 0.24))
tube((0, C, -0.6), 6.4, 0.12, dark, n=96)
sector(5.9, 6.12, 0, TAU, 0.5, aether, -0.07, 'live')
for i in range(36):
    a = i * TAU / 36; sector(6.12, 7.6, a + 0.0025, a + TAU / 36 - 0.0025, 0.5, plum if i % 2 else tex('marble_01', 0.29, (0.165, 0.135, 0.25), 0.32)); sector(7.6, 9.4, a + 0.0875 + 0.002, a + 0.0875 + TAU / 36 - 0.002, 0.5, plum if i % 3 else tex('marble_01', 0.26, (0.24, 0.19, 0.34), 0.3))
for q, w in ((3.95, 0.035), (5.9, 0.04), (6.12, 0.04), (7.6, 0.02)):
    ring((0, C, 0), q, w, gold)
tube((0, C, -1.4), 7.5, 0.95, dark, top=9.3, n=24); tube((0, C, -6), 1.2, 4.7, dark, top=7.6, n=14); ring((0, C, -0.02), 9.38, 0.09, gold)
# a line of writing in the walk, in letters of its own
for i in range(72):
    a = i * TAU / 72; f = lambda u, v: at(6.86 + 0.13 * v, a + 0.0115 * u, 0.002); R = random.Random(i * 7 % 19)
    if i % 9 == 0:
        tube(at(6.86, a, -0.01), 0.05, 0.016, gold, n=16); continue
    pts = [(-1, -1), (-1, 1), (0, 0), (1, 1), (1, -1), (0, 1), (0, -1)]; p = R.sample(pts, 4); pipe([f(*q) for q in p], 0.0105, gold); R.random() < 0.4 and ball(f(1.6, 0), 0.016, gold, 0.5)
# ---- five crystals, each a grown cluster in a claw of gold
COL = [('white', (1, 0.86, 0.55)), ('blue', (0.12, 0.42, 1)), ('black', (0.5, 0.16, 0.9)), ('red', (1, 0.2, 0.06)), ('green', (0.16, 0.85, 0.25))]
spots = [(-4.0, 6.05, 0.0), (4.0, 6.05, 0.0), (7.75, 2.0, 0.0), (-7.75, 2.0, 0.0), (0, 7.2, 0.55)]
order = [0, 1, 2, 4, 3]
for (x, y, z0), n in zip(spots, order):
    c = COL[n][1]; mid = x == 0; k = 1.15 if mid else 1.0; R = random.Random(n + 5)
    stone, edge = cut(c), plain((0, 0, 0), 1, glow=tuple(0.2 + 0.7 * v for v in c), k=0.26)
    if not mid:  # a foot of eight sides in three steps
        for q, h, z in ((0.92, 0.16, 0.0), (0.74, 0.16, 0.16), (0.5, 0.42, 0.32)):
            tube((x, y, z), q, h, pale, n=8, top=q * (0.82 if h > 0.3 else 0.97), bevel=0.025)
        ring((x, y, 0.33), 0.72, 0.022, gold); ring((x, y, 0.74), 0.43, 0.04, gold); z0 = 0.72
        for i in range(8):
            a = i * math.pi / 4 + math.pi / 8; pipe([(x + 0.8 * math.cos(a), y + 0.8 * math.sin(a), 0.163), (x + 0.86 * math.cos(a), y + 0.86 * math.sin(a), 0.163)], 0.03, gold)
        for i in range(5):  # the claw
            a = i * TAU / 5 + 0.3; pipe(smooth([(x + q * math.cos(a), y + q * math.sin(a), z) for q, z in ((0.38, 0.7), (0.62, 0.9), (0.64, 1.18), (0.45, 1.42))], 6), 0.032, gold); ball((x + 0.45 * math.cos(a), y + 0.45 * math.sin(a), 1.43), 0.05, gold)
    gem((x, y, z0 + 0.45), 0.36 * k, 0.62 * k, 1.5 * k, stone, edge, group='live')
    if not mid:
        for i in range(6):  # its sisters lean outward
            a = i * TAU / 6 + 0.5 * R.random(); t = 0.32 + 0.2 * R.random(); gem((x + 0.2 * math.cos(a), y + 0.2 * math.sin(a), z0 + 0.12), 0.13 + 0.05 * R.random(), 0.16, 0.62 + 0.55 * R.random(), stone, edge, (-t * math.sin(a), t * math.cos(a), 0), 'live')
    Z = z0 + 1.15
    for i in range(3):
        a = i * 2.1 + x; gem((x + 0.86 * math.cos(a), y + 0.86 * math.sin(a), Z - 0.1 + 0.28 * i), 0.08, 0.12, 0.22, stone, edge, group='live')
        if WHOLE:
            q = (x + 0.86 * math.cos(a), y + 0.86 * math.sin(a), Z + 0.08 + 0.28 * i); mark('turn', (x, y, q[2]), (x, y, q[2] + 1), q, (q[0], q[1], q[2] + 0.28), speed=0.22, thing=1)
    ring((x, y, Z), 0.8 * k, 0.022, gold, rot=(0.5, 0.3 * (1 if x > 0 else -1), 0)); ring((x, y, Z), 0.96 * k, 0.018, gold, rot=(-0.6, 0.5, 0))
    lamp((x * 0.93, y - 0.95, Z), 150, c, 'live', 0.35)
    if WHOLE:  # walked around, the rings and the small stones circle the crystal: middle, axis, from how far to how far out
        for a, b, v in ((0.75, 0.85, 0.5), (0.91, 1.01, -0.36)):
            mark('turn', (x, y, Z), (x, y, Z + 1), (x + a * k, y, Z), (x + b * k, y, Z), speed=v)
    mark('crystal', (x - 1.4, y, z0 - 0.1), (x + 1.4, y, z0 - 0.1), (x + 1.4, y, z0 + 2.7), (x - 1.4, y, z0 + 2.7), color=[0.5 * v for v in c], speed=n)
# ---- the gate: a pointed doorway of three bows on steps, a crescent at its top, an evening in another land inside it
G = (0, 7.95, 2.0)
for i, (w, y, h) in enumerate(((3.1, 6.6, 0.16), (2.7, 6.95, 0.32), (2.3, 7.3, 0.48))):
    box((0, (y + 8.9) / 2, 0), (2 * w, 8.9 - y, h), pale if i % 2 else dusk, bevel=0.03); pipe([(-w + 0.06, y, h - 0.02), (w - 0.06, y, h - 0.02)], 0.018, gold)
def bow(w, h, top, n=22):
    """the outline of a pointed doorway, from the foot at the left over the point to the foot at the right"""
    side = [(-w, 0.48), (-w, h)] + [(-w * math.cos(u) ** 0.8, h + (top - h) * math.sin(u) ** 0.9) for u in np.linspace(0, math.pi / 2, n)[1:]]
    return side + [(-x, z) for x, z in side[-2::-1]]
for i, (w, h, top, t, m) in enumerate(((1.5, 2.3, 4.45, 0.13, pale), (1.72, 2.36, 4.8, 0.17, dusk), (2.0, 2.44, 5.2, 0.2, pale))):
    d = -0.12 * i
    pipe([(x, G[1] + d + 0.3, z) for x, z in bow(w, h, top)], t, m); pipe([(x, G[1] + d + 0.3 - t, z) for x, z in bow(w, h, top)], 0.022, gold)
    for k in (-1, 1):
        box((k * w, G[1] + d + 0.3, 0.48), (t * 2.5, t * 2.5, 0.22), pale, bevel=0.03); box((k * w, G[1] + d + 0.3, h - 0.08), (t * 2.4, t * 2.4, 0.14), pale, bevel=0.03)
for k in (-1, 1):  # a slim tower at each side, and letters that shine up its front
    x, y = k * 2.42, G[1] + 0.1; tube((x, y, 0.3), 0.3, 3.0, dusk, n=8, bevel=0.03); tube((x, y, 3.3), 0.36, 0.16, pale, n=8, bevel=0.03); tube((x, y, 3.46), 0.26, 1.5, pale, top=0.02, n=8); ball((x, y, 5.0), 0.07, gold)
    for i in range(5):
        R = random.Random(i + 9 * (k > 0)); e = lambda u, v: (x + 0.075 * u, y - 0.295, 0.95 + 0.48 * i + 0.13 * v); pipe([e(*p) for p in R.sample([(-1, -1), (-1, 1), (0, 0), (1, 1), (1, -1), (0, 1)], 4)], 0.016, glyph, 'live')
T = lambda q, ox, a0, a1: [(q * math.cos(a), G[1] - 0.05, 5.75 + ox + q * math.sin(a)) for a in np.linspace(a0, a1, 30)]
pipe(T(0.46, 0, math.pi / 2 + 0.72, math.pi * 2.5 - 0.72), 0.05, gold); pipe(T(0.35, 0.125, math.pi / 2 + 1.06, math.pi * 2.5 - 1.06), 0.04, gold)
o = plate([(x, z - 2.4) for x, z in bow(1.5, 2.3, 4.45)], 0.02, sky([(0.36, (0.012, 0.004, 0.03)), (0.5, (0.12, 0.03, 0.16)), (0.62, (0.5, 0.17, 0.2)), (0.76, (1.0, 0.62, 0.3))], 0.7, 1.4, (1, 1, 2.2)), 0.05); o.location = (0, G[1] + 0.32, 2.4); lamps['live'].append(o)
mark('gate', (-1.3, G[1] + 0.2, 0.9), (1.3, G[1] + 0.2, 0.9), (1.3, G[1] + 0.2, 3.9), (-1.3, G[1] + 0.2, 3.9), color=[1.0, 0.5, 0.34])
lamp((0, 6.7, 2.6), 130, (1, 0.6, 0.5), 'live', 0.9)
def book(at, turn, tip, size, color):
    """an open book: pages that swell from the spine, one of them turning, lines of writing, a ribbon and corners of gold"""
    page, inkm, hide, silk = plain((0.72, 0.62, 0.43), 0.85), plain((0.09, 0.05, 0.04), 0.9), plain(color, 0.45), plain((0.4, 0.02, 0.03), 0.5)
    swell = lambda u: 0.012 + 0.105 * math.sin(math.pi * min(1, u) ** 0.55) * (1 - 0.5 * u) + 0.03 * u

    def sheet(f, xs, ys, m):  # a soft surface through f(x, y)
        g = bpy.data.meshes.new('sheet'); n = len(xs); g.from_pydata([f(x, y) for y in ys for x in xs], [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)]); g.materials.append(m)
        [setattr(q, 'use_smooth', True) for q in g.polygons]; o = bpy.data.objects.new('sheet', g); bpy.context.scene.collection.objects.link(o); return o
    if WHOLE:  # the page that turns: a point of the spine, its axis, the middle of the page, its outer corner
        from mathutils import Euler
        f = lambda p: tuple(Vector(at) + Euler((tip, 0, turn)).to_matrix() @ (Vector(p) * size)); mark('turn', f((0, 0, 0.02)), f((0, -1, 0.02)), f((0.17, 0, 0.17)), f((0.307, 0.285, 0.268)), speed=0.16 + 0.05 * r.random(), page=1)
    with placed(at, (tip, 0, turn), size):
        us = np.linspace(0, 1, 15)
        for k in (-1, 1):
            sheet(lambda u, y: (k * 0.4 * u, y, swell(u)), us, (-0.29, 0.29), page); o = sheet(lambda u, y: (k * (0.44 * u + 0.012), y, 0.03 * u - 0.012), us, (-0.32, 0.32), hide); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = 0.022
            for e in (-0.29, 0.29):  # the cut edges: many thin leaves
                for i in range(5):
                    pipe([(k * 0.4 * u, e, 0.03 * u + (swell(u) - 0.03 * u) * (i + 0.5) / 5) for u in us[1:]], 0.0085, page)
            for i in range(5):
                pipe([(k * 0.402, -0.29, 0.032 + i * 0.012), (k * 0.402, 0.29, 0.032 + i * 0.012)], 0.0075, page)
            for i in range(8):  # what is written there
                if k > 0 and i in (2, 3, 4):
                    continue
                y, a, b = 0.21 - i * 0.06, 0.16, 0.86 - 0.3 * (i == 7) - 0.07 * r.random(); sheet(lambda u, q: (k * 0.4 * u, y + q, swell(u) + 0.003), np.linspace(a, b, 9), (-0.009, 0.009), inkm)
            for y in (-0.31, 0.31):
                box((k * 0.43, y, 0.006), (0.05, 0.05, 0.03), gold, bevel=0.008)
        with placed((0.2, 0.0, swell(0.5) + 0.004)):  # a drawing in a ring of gold
            ring((0, 0, 0), 0.085, 0.006, gold); ring((0.012, 0, 0.001), 0.05, 0.005, inkm)
        sheet(lambda u, y: (0.33 * math.sin(1.0 * u - 0.75) + 0.225, y, 0.02 + 0.33 * u * (1 - 0.25 * u)), np.linspace(0, 1, 10), (-0.285, 0.285), page).location = (-0.0, 0, 0)
        tube((0, 0, -0.03), 0.03, 0.66, hide, rot=(math.pi / 2, 0, 0), n=12).location = (0, 0, -0.012)
        sheet(lambda x, u: (x + 0.03 * math.sin(4 * u), -0.27 - 0.3 * u, 0.05 - 0.02 * math.sin(5 * u) - 0.28 * u * u), (-0.014, 0.014), np.linspace(0, 1, 10), silk).modifiers.new('t', 'SOLIDIFY').thickness = 0.004


# ---- a round of slender columns, pointed arches between them; some have fallen
def column(a, h, q=9.0):
    x, y, _ = at(q, a); tube((x, y, 0), 0.4, 0.2, pale, n=8, bevel=0.025); tube((x, y, 0.2), 0.3, 0.14, pale, top=0.22, n=24)
    for i in range(6):
        b = i * TAU / 6; pipe([(x + 0.13 * math.cos(b), y + 0.13 * math.sin(b), 0.3), (x + 0.13 * math.cos(b), y + 0.13 * math.sin(b), h)], 0.075, pale)
    ring((x, y, h * 0.5), 0.2, 0.03, gold)
    return x, y
def arch(a0, a1, h, rise=1.35, q=9.0):
    for d, w, m in ((0, 0.13, pale), (-0.11, 0.03, gold)):
        pipe([at(q + d, a0 + (a1 - a0) * u, h + rise * (1 - abs(2 * u - 1) ** 1.9) - (0.12 if d else 0)) for u in np.linspace(0, 1, 26)], w, m)
    for u0, u1 in ((0.0, 0.5), (0.5, 1.0)):  # a smaller pair inside, and a ring that rests on it
        pipe([at(q, a0 + (a1 - a0) * (u0 + (u1 - u0) * u), h + 0.62 * (1 - abs(2 * u - 1) ** 1.9)) for u in np.linspace(0, 1, 16)], 0.055, pale)
    m = (a0 + a1) / 2; f = lambda b: at(q, m + 0.26 / q * math.cos(b), h + 0.86 + 0.26 * math.sin(b)); pipe([f(b) for b in np.linspace(0, TAU, 30)], 0.045, pale); pipe([at(q, m, h - 0.05), at(q, m, h + 0.6)], 0.05, pale)
H = 3.7
for k in (-1, 1):
    A = [math.pi / 2 - k * v for v in (0.42, 0.79, 1.16)]
    for i, a in enumerate(A):
        x, y = column(a, H); tube((x, y, H - 0.02), 0.2, 0.22, pale, top=0.34, n=8, bevel=0.02)
    for a, b in zip(A, A[1:]):
        arch(a, b, H + 0.2)
    b = math.pi / 2 - k * 1.53  # half of the next arch still stands
    pipe([at(9.0, A[2] + (b - A[2]) * u, H + 0.2 + 1.35 * (1 - abs(2 * u - 1) ** 1.9)) for u in np.linspace(0, 0.36, 12)], 0.13, pale)
    for v, h in ((2.06, 1.5), (2.42, 0.75)):
        x, y = column(math.pi / 2 - k * v, h); o = ball((x, y, h), 0.22, pale, 0.5)
    for i, (q, v, z) in enumerate(((9.9, 1.62, 3.1), (10.3, 1.76, 2.4), (9.8, 2.2, 2.6))):  # and pieces of it hang in the air
        x, y, _ = at(q, math.pi / 2 - k * v); box((x, y, z), (0.55, 0.3, 0.24), pale, turn=i + k, tilt=(0.4 * i, 0.5), bevel=0.05); box((x + 0.4, y + 0.5, z + 0.5), (0.22, 0.2, 0.18), pale, turn=2 * i, tilt=(0.6, 0.2 * i), bevel=0.04)
# ---- bookcases bent along the edge, full of books and stranger things
SPINES = [plain(c, 0.55) for c in ((0.3, 0.045, 0.06), (0.05, 0.1, 0.28), (0.05, 0.19, 0.13), (0.3, 0.19, 0.06), (0.17, 0.06, 0.24), (0.42, 0.34, 0.24), (0.06, 0.05, 0.06))]
flask = {i: plain(tuple(0.5 * v for v in c), 0.06, glow=c, k=0.24) for i, c in enumerate(((0.2, 0.9, 0.5), (0.3, 0.5, 1), (0.9, 0.35, 0.7), (1, 0.6, 0.15)))}
def bottle(p, s, n):
    x, y, z = p; loft([(x, y, z + s * u, s * w, s * w) for u, w in ((0, 0.2), (0.05, 0.3), (0.25, 0.36), (0.45, 0.28), (0.58, 0.1), (0.85, 0.09), (0.87, 0.13), (0.92, 0.13))], flask[n], 18, group='live'); tube((x, y, z + 0.9 * s), 0.09 * s, 0.12 * s, wood, n=10)
def bookcase(a0, a1, h, rows, q=8.55, deep=0.42):
    for a in np.linspace(a0, a1, 1 + round((a1 - a0) * q / 1.15)):
        x, y, _ = at(q + deep / 2, a); box((x, y, 0), (deep + 0.04, 0.08, h), wood, turn=a, bevel=0.015)
    sector(q + deep - 0.04, q + deep, a0, a1, h, wood, h)
    for i in range(rows + 1):
        z = 0.1 + (h - 0.12) * i / rows; sector(q - 0.02, q + deep, a0 - 0.004, a1 + 0.004, 0.05, wood, z); pipe(bend(q - 0.03, a0, a1, z - 0.025), 0.012, gold)
    for i in range(rows):
        z, room = 0.1 + (h - 0.12) * i / rows, (h - 0.12) / rows - 0.09; a = a0 + 0.014
        while a < a1 - 0.012:
            w = r.uniform(0.045, 0.1); t = r.random()
            if t < 0.045:
                bottle(at(q + 0.18, a + 0.014, z), room * 0.8, r.randrange(4)); a += 0.036; continue
            if t < 0.075:  # a pile that lies
                x, y, _ = at(q + 0.17, a + 0.02); [box((x, y, z + 0.055 * n), (0.24, 0.31 - 0.03 * n, 0.05), r.choice(SPINES), turn=a + r.uniform(-0.2, 0.2), bevel=0.006) for n in range(4)]; a += 0.044; continue
            if t < 0.12:
                a += w * 1.6 / q; continue
            g, d = room * r.uniform(0.66, 0.96), r.uniform(0.22, 0.3); x, y, _ = at(q + 0.03 + d / 2, a + w / 2 / q); m = r.choice(SPINES); box((x, y, z), (d, w * 0.94, g), m, turn=a + w / 2 / q, bevel=0.008)
            if w > 0.066:
                x, y, _ = at(q + 0.024, a + w / 2 / q); [box((x, y, z + g * u), (0.014, w * 0.95, 0.014), gold, turn=a + w / 2 / q, bevel=0) for u in (0.18, 0.8)]
            a += w / q
for k in (-1, 1):
    f = lambda v: math.pi / 2 - k * v; a, b = sorted((f(0.7), f(1.13))); bookcase(a, b, 2.75, 5)
    a, b = sorted((f(1.98), f(2.33))); bookcase(a, b, 1.05, 2, 8.4)  # low ones in front, things stand on them
    for i, v in enumerate((2.02, 2.1, 2.29)):
        x, y, _ = at(8.6, f(v)); bottle((x, y, 1.05), 0.42 - 0.06 * i, (i + (k > 0)) % 4)
    x, y, _ = at(8.62, f(2.2)); (model('brass_vase_03', (x, y, 1.05), 0.4, 0.55) if k > 0 else model('marble_bust_01', (x, y, 1.05), 0.7, 0.62))
    x, y, _ = at(8.0, f(0.8)); L = at(8.5, f(0.8))  # a ladder leans on the tall one
    for d in (-0.2, 0.2):
        pipe([(x - d * math.sin(f(0.8)), y + d * math.cos(f(0.8)), 0), (L[0] - d * math.sin(f(0.8)), L[1] + d * math.cos(f(0.8)), 2.8)], 0.03, wood)
    for i in range(8):
        u = (i + 0.7) / 8.6; X, Y = x + (L[0] - x) * u, y + (L[1] - y) * u; pipe([(X - d * math.sin(f(0.8)), Y + d * math.cos(f(0.8)), 2.8 * u) for d in (-0.2, 0.2)], 0.02, wood)
# ---- left: the alchemist's bench, a copper still, a cauldron that never cools
copper, iron = plain((0.62, 0.27, 0.14), 0.26, 1), plain((0.035, 0.035, 0.045), 0.4, 0.9)
a0, a1 = math.pi - 0.16, math.pi + 0.3
sector(7.75, 8.75, a0, a1, 0.09, wood, 0.95); sector(7.85, 8.7, a0 + 0.02, a1 - 0.02, 0.05, wood, 0.32); pipe(bend(7.74, a0, a1, 0.905), 0.018, gold)
for a in np.linspace(a0 + 0.02, a1 - 0.02, 4):
    for q in (7.85, 8.65):
        x, y, _ = at(q, a); tube((x, y, 0), 0.055, 0.88, wood, top=0.07, n=10)
x, y, _ = at(8.3, math.pi + 0.06); model('chemistry_set', (x, y, 0.95), 1.45, width=1.35)
x, y, _ = at(8.35, math.pi + 0.24)  # the still
loft([(x, y, 0.95 + z, q, q) for z, q in ((0, 0.16), (0.04, 0.26), (0.2, 0.3), (0.36, 0.22), (0.44, 0.1), (0.62, 0.07), (0.7, 0.09), (0.76, 0.02))], copper, 26); ring((x, y, 1.31), 0.225, 0.018, gold)
c = [(x + 0.02 + 0.5 * u, y + 0.75 * u, 1.68 - 0.1 * u) for u in (0, 0.35, 0.7)]; X, Y = x + 0.36, y + 0.56; pipe(smooth(c, 5) + [(X + 0.13 * math.cos(b), Y + 0.13 * math.sin(b), 1.58 - 0.024 * b) for b in np.linspace(0, 4 * TAU, 90)], 0.02, copper); bottle((X + 0.13, Y, 0.72 + 0.23), 0.3, 0)
for i, (q, a, z) in enumerate(((7.95, -0.1, 0.95), (8.5, -0.12, 0.95), (7.95, 0.16, 0.95), (8.6, 0.13, 0.95), (8.2, 0.05, 0.32), (8.4, 0.16, 0.32), (8.3, 0.24, 0.32))):
    bottle(at(q, math.pi + a, z), 0.3 + 0.05 * (i % 3), i % 4)
for i in range(3):  # papers with drawings
    x, y, _ = at(7.98, math.pi + 0.02 + 0.045 * i); box((x, y, 0.952 + 0.002 * i), (0.26, 0.34, 0.004), plain((0.66, 0.57, 0.4), 0.9), turn=0.3 * i, bevel=0); ring((x, y, 0.962 + 0.002 * i), 0.07, 0.004, iron); pipe([(x - 0.08, y - 0.1, 0.962), (x + 0.07, y + 0.12, 0.962)], 0.004, iron)
K = at(7.35, math.pi + 0.5)
loft(smooth([(*K[:2], z, q, q) for z, q in ((0.28, 0.12), (0.33, 0.34), (0.55, 0.52), (0.82, 0.5), (0.95, 0.42), (1.0, 0.47))], 5), iron, 36, cap=False); ring((*K[:2], 1.0), 0.46, 0.04, iron); tube((*K[:2], 0.86), 0.45, 0.03, flask[0], n=36, group='live')
for i in range(3):
    a = i * TAU / 3 + 0.4; pipe(smooth([(K[0] + q * math.cos(a), K[1] + q * math.sin(a), z) for q, z in ((0.36, 0.45), (0.5, 0.25), (0.52, 0.0))], 5), 0.04, iron)
for i in range(9):  # coals under it
    a = i * 2.4; ball((K[0] + 0.05 * i ** 0.8 * math.cos(a), K[1] + 0.05 * i ** 0.8 * math.sin(a), 0.05), 0.07, plain((0.05, 0.012, 0.01), 0.9, glow=(1, 0.28, 0.05), k=1.6), 0.7, 'live')
lamp((K[0] + 0.2, K[1], 1.7), 55, (0.25, 1, 0.5), 'live', 0.4)
mark('bubbles', (K[0] - 0.4, K[1], 0.9), (K[0] + 0.4, K[1], 0.9), (K[0] + 0.4, K[1], 2.3), (K[0] - 0.4, K[1], 2.3), color=[0.2, 0.8, 0.42])
lamp((-7.7, -1.4, 2.7), 70, (1, 0.78, 0.5), 'steady', 0.5)
# ---- right: a rug, a chair, a lamp, a globe of the stars in a frame of gold
rug, trim = tex('quatrefoil_jacquard_fabric', 0.6, (0.22, 0.08, 0.3), rough=1), plain((0.5, 0.36, 0.14), 0.7)
x, y, _ = at(7.85, 0.02 - 0.12); tube((x, y, 0), 1.3, 0.02, rug, n=64); [ring((x, y, 0.018), q, w, trim) for q, w in ((1.27, 0.03), (1.05, 0.012))]
model('ArmChair_01', (x + 0.42, y + 0.1, 0.02), -1.75, 1.45, tint=(0.42, 0.22, 0.6)); model('round_wooden_table_01', (x + 0.2, y - 0.95, 0), 0.4, 0.62, tint=(0.5, 0.38, 0.42)); model('tea_set_01', (x + 0.2, y - 0.95, 0.62), 0.9, width=0.45)
for n, (dx, dy, h) in enumerate(((-0.55, 0.85, 7), (-0.2, 1.12, 4), (0.95, -0.85, 9))):  # books that wait on the floor
    [box((x + dx, y + dy, 0.02 + 0.062 * i), (0.3 + 0.05 * r.random(), 0.4, 0.056), r.choice(SPINES), turn=r.uniform(-0.35, 0.35) + n, bevel=0.008) for i in range(h)]
g = at(7.2, 0 - 0.47); ball((*g[:2], 1.0), 0.44, tex('marble_01', 0.8, (0.03, 0.05, 0.16), 0.15)); R = random.Random(4)
for i in range(46):  # its stars, and lines between some
    v = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * 0.443; ball((g[0] + v[0], g[1] + v[1], 1.0 + v[2]), 0.009 + 0.012 * R.random(), plain((0, 0, 0), 1, glow=(0.9, 0.9, 1), k=1.6), 1, 'steady')
for rot in ((0, 0, 0), (math.pi / 2, 0, 0.6), (math.pi / 2, 0, 2.2)):
    ring((*g[:2], 1.0), 0.45, 0.007, gold, rot=rot)
ring((*g[:2], 1.0), 0.56, 0.03, gold); ring((*g[:2], 1.0), 0.53, 0.022, gold, rot=(math.pi / 2, 0, 0.3))
for i in range(4):
    a = i * math.pi / 2 + 0.3; pipe(smooth([(g[0] + q * math.cos(a), g[1] + q * math.sin(a), z) for q, z in ((0.56, 1.0), (0.5, 0.55), (0.2, 0.3), (0.42, 0.0))], 6), 0.032, wood)
lamp((7.9, -1.6, 2.7), 85, (1, 0.76, 0.48), 'steady', 0.5)
# ---- candles that float, books that read themselves
for i, (q, v, z) in enumerate(((7.1, 0.62, 2.5), (7.4, 0.86, 3.0), (6.9, 1.02, 2.2), (8.1, 1.68, 2.3), (7.7, 1.86, 2.7), (8.5, 2.02, 2.1), (7.5, 2.3, 2.4))):
    for k in (-1, 1):
        x, y, _ = at(q, math.pi / 2 - k * (v + 0.05 * (k > 0))); tube((x, y, z), 0.045, 0.26 + 0.05 * (i % 3), plain((0.8, 0.74, 0.62), 0.5), n=14, bevel=0.006); candle((x, y, z + 0.26 + 0.05 * (i % 3)), 7)
for q, v, z, t in ((6.6, 1.03, 1.75, 0.5), (6.7, 2.2, 1.7, 1.7)):
    for k in (-1, 1):
        x, y, _ = at(q + (0.15 if k > 0 else 0), math.pi / 2 - k * v); c = r.choice([(0.3, 0.04, 0.07), (0.05, 0.09, 0.3), (0.05, 0.2, 0.12)])
        book((x, y, z), -k * t * 0.8, 0.75, 1.1, c); lamp((x * 0.97, y - 0.4, z + 0.7), 9, (1, 0.8, 0.5), 'steady', 0.2)  # open toward the table, in a little light of its own
# ---- islands around it, with slabs that lead there
moss, leafy = tex('forest_leaves_02', 0.6, (0.22, 0.16, 0.42), rough=1), plain((0.24, 0.12, 0.42), 0.7)
for k in (-1, 1):
    for i in range(4):
        x, y, _ = at(9.95 + 0.72 * i, math.pi / 2 - k * (1.66 + 0.03 * i)); box((x, y, -0.32 + 0.12 * i), (0.6, 1.1 - 0.08 * i, 0.16), pale if i % 2 else dusk, turn=0.1 * i * k, bevel=0.04)
    x, y, _ = at(13.6, math.pi / 2 - k * 1.76)
    o = loft([(x, y, 0.1, 1.5, 1.7), (x, y, -0.25, 1.62, 1.8), (x + 0.1, y, -1.1, 1.0, 1.1), (x, y, -2.1, 0.45, 0.5), (x + 0.1, y, -2.9, 0.06, 0.06)], dark, 22); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.7; d.texture, d.strength, d.texture_coords = t, 0.35, 'GLOBAL'
    tube((x, y, 0.06), 1.5, 0.12, moss, n=30, bevel=0.05); c = COL[4 if k < 0 else 2][1]; stone, edge = cut(c), plain((0, 0, 0), 1, glow=tuple(0.2 + 0.7 * v for v in c), k=0.26)
    for i in range(7):
        a = i * 0.9; q = 0.35 + 0.12 * i; t = 0.35; gem((x + q * math.cos(a), y + q * math.sin(a), 0.15), 0.12 + 0.03 * (i % 3), 0.2, 0.5 + 0.22 * (i % 4), stone, edge, (-t * math.sin(a), t * math.cos(a), 0), 'live')
    lamp((x - k * 0.3, y - 0.4, 1.4), 60, c, 'live', 0.4)
    for i in range(5):  # stones that float
        o = ball((k * r.uniform(11, 15), r.uniform(-7, 8), r.uniform(-2.2, 2.6)), r.uniform(0.18, 0.5), dark, 0.75); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.5; d.texture, d.strength, d.texture_coords = t, 0.6, 'GLOBAL'
# ---- the paths of five colored moons in the floor, around a crescent
Y = C
for q in (3.55, 2.95, 2.3, 1.65):
    ring((0, Y, 0.0), q, 0.05 if q > 3.5 else 0.022, gold)
for q, a, n in ((3.6, 2.55, 0), (2.95, 0.5, 1), (2.3, 3.75, 2), (2.95, 5.05, 3), (3.6, 5.85, 4)):
    x, y, c = q * math.cos(a), q * math.sin(a) + Y, COL[n][1]
    ball((x, y, -0.02), 0.27, cut(c, 0.8), 0.45, 'live'); ring((x, y, 0), 0.3, 0.035, gold); ring((x, y, 0), 0.42, 0.014, gold)
arc = lambda q, ox, a0, a1: [(ox + q * math.cos(a), q * math.sin(a) + Y, 0.0) for a in np.linspace(a0, a1, 40)]
pipe(arc(1.0, 0.0, 0.72, 2 * math.pi - 0.72), 0.04, gold); pipe(arc(0.76, 0.27, 1.06, 2 * math.pi - 1.06), 0.04, gold)
for i in range(48):
    a = i * math.pi / 24; f = lambda u: (u * math.cos(a), u * math.sin(a) + Y, 0.0); pipe([f(3.32), f(3.52 if i % 4 else 3.2)], 0.014, gold)
for x, y in ((-5.7, -6.1), (5.7, -6.1)):
    candles((x, y, 0), 1.4, 3, 0.26, gold, color=(0.5, 0.7, 1))
lamp((0, -3, 10), 520, (0.76, 0.74, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-8, 14, 12), 1.2, (0.7, 0.72, 1), 'steady', 0.05, 'SUN', to=(1, 0, 0))
age(0.4, 0.5, (0.26, 0.24, 0.32))
sys.modules['kit'].CLOSE = 2.2
save('sanctum', '/w/rooms')
