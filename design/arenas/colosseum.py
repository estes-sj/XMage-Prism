"""An arena at sunset: sand, an imperial box under a canopy, tiers full of people, awnings, racks of arms, trophies."""
import random
from kit import *
from mathutils import noise
import roman
reset()
world((0.3, 0.22, 0.24), 0.55)
r = random.Random(31)
stone, trim = tex('sandstone_blocks_08', 0.3, (0.95, 0.74, 0.54), rough=0.85), tex('white_sandstone_bricks_03', 0.35, (0.98, 0.84, 0.66), rough=0.75)
sand, marble = tex('sand_03', 0.24, (1.4, 1.08, 0.74), rough=1), tex('marble_01', 0.35, (0.86, 0.78, 0.68), rough=0.35)
gold, iron, wood = plain((0.86, 0.56, 0.2), 0.26, 1), plain((0.1, 0.09, 0.085), 0.4, 0.9), tex('dark_wood', 0.4, (0.42, 0.26, 0.15))
crimson, purple = plain((0.42, 0.02, 0.025), 0.8), plain((0.2, 0.03, 0.22), 0.8)
SUN = (1, 0.6, 0.28)
RX, RY, CY = 9.4, 7.7, -0.6  # the oval of the sand
# ---- the sand, raked and trodden
bpy.ops.mesh.primitive_grid_add(x_subdivisions=170, y_subdivisions=140, size=1, location=(0, CY, 0)); g = bpy.context.object; g.scale = (22, 18, 1); bpy.ops.object.transform_apply(location=True, scale=True)
for v in g.data.vertices:
    v.co.z = -0.05 + 0.05 * noise.noise((v.co.x * 0.9, v.co.y * 0.9, 1)) + 0.03 * noise.noise((v.co.x * 3, v.co.y * 3, 5))
g.data.materials.append(sand); bpy.ops.object.shade_smooth()
# ---- the emblem of the arena let into the sand: a laurel of bronze round two crossed swords, a key pattern
at = lambda a, q, k=0.86: (q * math.cos(a), CY - 0.1 + q * math.sin(a), 0.02)
ring((0, CY - 0.1, 0.0), 3.6, 0.06, gold); ring((0, CY - 0.1, 0.0), 2.55, 0.03, gold)
for k in (-1, 1):
    stem = [at(math.pi * 1.5 + k * (0.12 + i * 0.145), 3.07) for i in range(20)]; pipe(stem, 0.022, gold)
    for i in range(1, 20):
        a = math.pi * 1.5 + k * (0.12 + i * 0.145)
        for d in (-1, 1):
            x, y, z = at(a, 3.07); t = a + k * math.pi / 2 + d * k * 0.6; c, s = math.cos(t), math.sin(t)
            pipe([(x, y, z), (x + 0.2 * c - 0.05 * d * s, y + 0.2 * s + 0.05 * d * c, z), (x + 0.38 * c, y + 0.38 * s, z)], 0.018, gold); pipe([(x, y, z), (x + 0.2 * c + 0.05 * d * s, y + 0.2 * s - 0.05 * d * c, z), (x + 0.38 * c, y + 0.38 * s, z)], 0.018, gold)
for k in (-1, 1):
    a = math.pi / 2 + k * 0.7; c, s = math.cos(a), math.sin(a); f = lambda u, w: (u * c - w * s, CY - 0.1 + u * s + w * c, 0.02)
    pipe([f(-0.95, 0.1), f(1.5, 0.09), f(1.85, 0), f(1.5, -0.09), f(-0.95, -0.1), f(-0.95, 0.1)], 0.026, gold); pipe([f(-0.95, 0.42), f(-0.95, -0.42)], 0.05, gold); pipe([f(-0.95, 0), f(-1.65, 0)], 0.045, gold); ball(f(-1.75, 0), 0.1, gold, 0.6)


def oval(q0, q1, z, h, mat, n=72, skip=None):
    """a wall or a step that follows the oval, q0 and q1 outside the sand"""
    v, f = [], []
    for i in range(n + 1):
        a = i * 2 * math.pi / n
        for q in (q0, q1):
            v += [((RX + q) * math.cos(a), CY + (RY + q) * math.sin(a), w) for w in (z, z + h)]
    for i in range(n):
        if skip and skip((i + 0.5) * 2 * math.pi / n):
            continue
        b = 4 * i; f += [(b, b + 1, b + 5, b + 4), (b + 1, b + 3, b + 7, b + 5), (b + 3, b + 2, b + 6, b + 7)]
    g = bpy.data.meshes.new('oval'); g.from_pydata(v, [], f); g.materials.append(mat); g.update(calc_edges=True); bpy.context.scene.collection.objects.link(bpy.data.objects.new('oval', g))


front = lambda a: a > math.pi * 1.16 and a < math.pi * 1.84  # open toward the players
box_ = lambda a: abs(a - math.pi / 2) < 0.34
oval(0, 0.55, -0.1, 1.75, stone, skip=front); oval(-0.08, 0.63, 1.65, 0.16, trim, skip=front); oval(-0.06, 0.1, -0.1, 0.32, trim, skip=front)
for i in range(8):
    oval(0.6 + i * 0.72, 1.4 + i * 0.72, 0.9 + i * 0.5, 0.52, stone, skip=lambda a: front(a) or box_(a))
# ---- the people of the still picture; those who move are the client's (webclient/src/components/game/arena/crowd.ts, with the same rows)
CLOTH = [plain(c, 0.95) for c in ((0.55, 0.5, 0.42), (0.55, 0.5, 0.42), (0.5, 0.44, 0.34), (0.46, 0.4, 0.3), (0.3, 0.1, 0.05), (0.38, 0.22, 0.07), (0.3, 0.03, 0.035), (0.1, 0.13, 0.2))]; SKIN = [plain(c, 0.7) for c in ((0.42, 0.24, 0.15), (0.26, 0.14, 0.08), (0.5, 0.32, 0.22), (0.13, 0.07, 0.045))]; HAIR = [plain(c, 0.8) for c in ((0.02, 0.014, 0.01), (0.08, 0.04, 0.02), (0.2, 0.13, 0.07), (0.3, 0.29, 0.27))]
heads = {}
# rings of (how far forward, half width, half depth, height): a seated body with a lap, shoulders and a neck; a head; hair
BODY = [(0.1, 0.16, 0.22, 0.0), (0.12, 0.17, 0.25, 0.14), (0.02, 0.135, 0.13, 0.22), (0.0, 0.15, 0.115, 0.38), (0.0, 0.2, 0.11, 0.5), (0.0, 0.17, 0.09, 0.56), (0.0, 0.055, 0.055, 0.6), (0.01, 0.05, 0.05, 0.66)]
HEAD = [(0.02, 0.04, 0.05, 0.63), (0.025, 0.075, 0.085, 0.69), (0.025, 0.088, 0.1, 0.77), (0.015, 0.07, 0.085, 0.85), (0.01, 0.02, 0.02, 0.885)]
CAP = [(-0.02, 0.093, 0.095, 0.74), (-0.02, 0.1, 0.105, 0.8), (-0.005, 0.08, 0.095, 0.87), (0.0, 0.02, 0.02, 0.91)]
N_ = 9
def person(rings, m, at, face, b):
    c, s = math.cos(face), math.sin(face)
    v = [(f + d * math.cos(2 * math.pi * i / N_), w * math.sin(2 * math.pi * i / N_), h) for f, w, d, h in rings for i in range(N_)]
    heads.setdefault((m, len(rings)), []).append(np.array([(at[0] + b * (x * c - y * s), at[1] + b * (x * s + y * c), at[2] + b * z) for x, y, z in v]))
people = 0

def seated(x, y, z):
    """somebody on the steps who looks at the sand"""
    b = r.uniform(0.92, 1.12); m, s = r.choice(CLOTH), r.choice(SKIN)
    up = r.random() < 0.18; at_, face = (x, y, z + (0.34 if up else 0)), math.atan2(CY - y, -x) + r.uniform(-0.3, 0.3)
    if up:  # this one has jumped up
        person([(0, 0.13, 0.12, -0.36), (0, 0.15, 0.13, 0.0), (0, 0.13, 0.11, 0.2)] + BODY[3:], m, at_, face, b)
    else:
        person(BODY, m, at_, face, b)
    person(HEAD, s, at_, face, b); person(CAP, r.choice(HAIR), at_, face, b)
    c, k = math.cos(face), math.sin(face); f = lambda u, w, h: (x + b * (u * c - w * k), y + b * (u * k + w * c), at_[2] + b * h)
    if m in CLOTH[:4]:  # a toga: folds from the hip over the left shoulder, in white, purple or red
        t = r.choice((CLOTH[3], CLOTH[6], crimson, purple)); pipe([f(-0.06, 0.17, 0.52), f(0.11, 0.1, 0.44), f(0.14, -0.06, 0.32), f(0.05, -0.17, 0.24)], 0.034, t)
    for d in (-1, 1):
        pipe([f(0, d * 0.19, 0.5), f(0.05, d * 0.27, 0.68), f(0.1, d * 0.2, 0.95)] if up else [f(0, d * 0.19, 0.5), f(0.06, d * 0.23, 0.3), f(0.24, d * 0.1, 0.22)], 0.034, s if up else m)


for row in range(8):
    q, z = 0.98 + row * 0.72, 1.42 + row * 0.5; n = int(2 * math.pi * (RX + q) / 0.5)
    for i in range(0 if WHOLE else n):
        a = (i + r.uniform(-0.22, 0.22)) * 2 * math.pi / n
        if front(a) or box_(a) or abs(math.sin(a * 6)) < 0.07 or r.random() < 0.12:
            continue
        people += 1
        seated((RX + q) * math.cos(a), CY + (RY + q) * math.sin(a), z)
if WHOLE:  # walked around, the sides go straight on to where the mirror image of the arena begins
    def onward(q0, q1, z, h, mat):
        for k in (-1, 1):
            xs = sorted(k * (RX + q) * math.cos(math.pi / 6) for q in (q0, q1)); y = CY - (RY + min(q0, q1)) / 2
            if y > -7.5:
                box((sum(xs) / 2, (y - 7.5) / 2, z), (xs[1] - xs[0], y + 7.5, h), mat, bevel=0)
    onward(0, 0.55, -0.1, 1.75, stone); onward(-0.08, 0.63, 1.65, 0.16, trim)
    for i in range(8):
        onward(0.6 + i * 0.72, 1.4 + i * 0.72, 0.9 + i * 0.5, 0.52, stone)
for (m, k), all_ in heads.items():
    f = [(j * N_ + i, j * N_ + (i + 1) % N_, (j + 1) * N_ + (i + 1) % N_, (j + 1) * N_ + i) for j in range(k - 1) for i in range(N_)]
    g = bpy.data.meshes.new('people'); g.from_pydata(np.concatenate(all_).tolist(), [], [tuple(k * N_ * i + j for j in q) for i in range(len(all_)) for q in f]); g.materials.append(m)
    g.polygons.foreach_set('use_smooth', [True] * len(g.polygons)); o = bpy.data.objects.new('people', g); bpy.context.scene.collection.objects.link(o); still.append(o)
print('people', people)
# ---- gates with bars in the wall, shields and banners between them
for a in (0.0, math.pi, 0.62, math.pi - 0.62):
    x, y = (RX - 0.04) * math.cos(a), CY + (RY - 0.04) * math.sin(a); t = math.atan2(math.sin(a) / RY, math.cos(a) / RX)
    with placed((x, y, 0), (0, 0, t - math.pi / 2)):
        box((0, -0.02, 0), (1.5, 0.1, 1.45), plain((0.012, 0.008, 0.006), 1), bevel=0); box((-0.88, -0.05, -0.05), (0.26, 0.34, 1.6), trim); box((0.88, -0.05, -0.05), (0.26, 0.34, 1.6), trim); box((0, -0.05, 1.42), (2.05, 0.4, 0.24), trim)
        for i in range(6):
            tube((-0.62 + i * 0.25, -0.1, 0), 0.03, 1.45, iron, n=10)
        for z in (0.45, 0.95):
            pipe([(-0.75, -0.1, z), (0.75, -0.1, z)], 0.025, iron)
for i, a in enumerate((0.3, 0.92, math.pi - 0.92, math.pi - 0.3, -0.28, math.pi + 0.28)):
    x, y = (RX - 0.1) * math.cos(a), CY + (RY - 0.1) * math.sin(a); n = Vector((math.cos(a) / RX, math.sin(a) / RY, 0)).normalized(); s = Vector((-n.y, n.x, 0)) * 0.5
    cloth(tuple(Vector((x, y, 1.72)) + s), tuple(Vector((x, y, 1.72)) - s), 1.15, crimson if i % 2 else purple, 3, 0.04, point=0.35, air=0.8); p = Vector((x, y, 1.12)) - n * 0.08
    ring(tuple(p), 0.2, 0.025, gold, rot=(math.pi / 2, 0, math.atan2(n.y, n.x) - math.pi / 2))
# ---- the emperor's box: marble, four columns, a canopy, a throne between golden lions
E_ = CY + RY
box((0, E_ + 1.0, -0.1), (6.3, 2.6, 2.0), marble, bevel=0.05); box((0, E_ - 0.32, 1.86), (6.5, 0.24, 0.12), gold, bevel=0.03); box((0, E_ - 0.31, -0.1), (6.5, 0.2, 0.3), trim)
for x in (-2.95, -1.5, 1.5, 2.95):
    tube((x, E_ - 0.05, 1.9), 0.15, 2.5, marble, top=0.13, n=28); ring((x, E_ - 0.05, 4.36), 0.16, 0.05, gold); ring((x, E_ - 0.05, 1.95), 0.17, 0.05, gold)
for i in range(9):  # rails
    for k in (-1, 1):
        tube((k * (0.95 + i * 0.24), E_ - 0.3, 1.95), 0.03, 0.5, gold, n=12)
for k in (-1, 1):
    pipe([(k * 0.9, E_ - 0.3, 2.47), (k * 3.1, E_ - 0.3, 2.47)], 0.05, gold)
cloth((-3.2, E_ - 0.3, 4.75), (3.2, E_ - 0.3, 4.75), 0.55, purple, 16, 0.05, sag=0.1, air=0.8); box((0, E_ + 1.0, 4.55), (6.5, 2.7, 0.14), purple, bevel=0.05); pipe([(-3.3, E_ - 0.35, 4.72), (3.3, E_ - 0.35, 4.72)], 0.06, gold)
for i in range(3):
    box((0, E_ + 0.6 + i * 0.25, 1.9 + i * 0.13), (2.2 - i * 0.3, 1.2 - i * 0.2, 0.13), crimson, bevel=0.02)
box((0, E_ + 1.1, 2.25), (1.0, 0.8, 0.5), gold, bevel=0.06); box((0, E_ + 1.05, 2.72), (0.82, 0.7, 0.1), crimson, bevel=0.05); box((0, E_ + 1.45, 2.3), (1.05, 0.16, 1.55), gold, bevel=0.06); box((0, E_ + 1.35, 2.85), (0.78, 0.06, 0.85), crimson, bevel=0.04); ball((0, E_ + 1.42, 3.98), 0.19, gold)
for k in (-1, 1):
    box((k * 0.52, E_ + 1.0, 2.75), (0.14, 0.75, 0.32), gold, bevel=0.05); model('lion_head', (k * 0.52, E_ + 0.58, 2.9), 0, height=0.42, tint=(1.3, 0.9, 0.4))
    box((k * 3.75, E_ - 0.62, -0.1), (1.3, 1.5, 0.95), trim, bevel=0.05); model('horse_statue_01', (k * 3.75, E_ - 0.62, 0.85), -k * 0.5, height=1.7, tint=(0.95, 0.7, 0.36))
    model('lion_head', (k * 1.6, E_ - 0.36, 0.75), 0, height=0.75, tint=(0.95, 0.8, 0.62))
model('bull_head', (0, E_ - 0.4, 0.65), 0, height=0.95, tint=(0.95, 0.8, 0.62))
# ---- fires on pillars, racks of arms, a chest of prizes, what a fight left behind
for x, y in ((-6.6, 4.3), (6.6, 4.3), (-8.0, -4.4), (8.0, -4.4)):
    tube((x, y, -0.1), 0.42, 0.2, trim, n=28, bevel=0.03); tube((x, y, 0.1), 0.24, 1.15, trim, top=0.2, n=28); ring((x, y, 1.22), 0.24, 0.06, gold); bowl((x, y, 1.5), 0.46, gold, None, 95, 2.2, x)
x, y = -8.1, 1.7  # on the left a rack of arms
for d in (-0.9, 0.9):
    box((x, y + d, 0), (0.12, 0.12, 1.35), wood); box((x, y + d, 0), (0.7, 0.12, 0.1), wood)
for z in (0.45, 1.2):
    box((x, y, z), (0.1, 2.0, 0.08), wood)
for i, (n, h) in enumerate((('antique_estoc', 1.5), ('ornate_medieval_mace', 1.15), ('antique_estoc', 1.5), ('wooden_axe', 1.1))):
    model(n, (x + 0.16, y - 0.68 + i * 0.45, 0.02), 0, height=h, tilt=(0, 0.12))
model('kite_shield', (x + 0.45, y - 1.35, 0.05), 1.2, 1.25, tilt=(-0.25, 0)); model('wine_barrel_01', (-8.3, -2.2, 0), 0, 0.95); model('wine_barrel_01', (-8.75, -3.1, 0), 1, 0.95)
# on the right the armorer's bench: helmets waiting for their fighters, a leaning shield, tridents in a jar, a bucket
W = roman.stuff(); box((8.35, 1.5, 0.72), (0.7, 2.6, 0.1), wood, bevel=0.02)
for d in (-1.1, 1.1):
    box((8.35, 1.5 + d, 0), (0.6, 0.12, 0.72), wood)
for y, m, c, g, t in ((0.55, 'bronze', 'red', True, -1.3), (1.35, 'steel', 'blue', True, -1.7), (2.2, 'bronze', 'linen', False, -1.45)):
    with placed((8.3, y, 1.07), (0, 0, t), 1.15):
        roman.helmet((0, 0, 0), W[m], W[c], W['gold'], g, 'fin' if g else 'hair')
with placed((7.85, 0.0, 0.02), (0, 0, -1.35)):
    roman.scutum((0, 0, 0), 0, W['blue'], W['gold'], W['bronze'], (-0.24, 0))
tube((8.5, 3.3, 0), 0.27, 0.62, W['leather'], top=0.33, n=24)
for i in range(4):
    a = 1.57 * i + 0.4; p = Vector((8.5 + 0.17 * math.cos(a), 3.3 + 0.17 * math.sin(a), 0.05)); q = Vector((8.5 + 0.34 * math.cos(a), 3.3 + 0.34 * math.sin(a), 1.75)); pipe([tuple(p), tuple(q)], 0.02, wood)
    for d in (-0.09, 0, 0.09):
        pipe([tuple(q), tuple(q + Vector((d, 0, 0.07))), tuple(q + Vector((d, 0, 0.36)))], 0.013, W['steel'])
tube((7.6, 2.9, 0), 0.2, 0.34, wood, top=0.24, n=20); ring((7.6, 2.9, 0.3), 0.235, 0.014, iron); tube((7.6, 2.9, 0.27), 0.21, 0.02, plain((0.02, 0.035, 0.04), 0.08), n=20)
model('treasure_chest', (-5.2, 5.4, 0), 0.25, 0.85); model('brass_vase_01', (-4.4, 5.65, 0), 0, 0.75); model('antique_ceramic_vase_01', (5.0, 5.5, 0), 1, 1.05, tint=(1, 0.72, 0.5)); model('antique_ceramic_vase_01', (5.65, 5.2, 0), 2.4, 0.8, tint=(1, 0.72, 0.5))
model('antique_estoc', (-7.0, -6.3, 0.05), 0.9, 1.5, tilt=(1.45, 0.3)); model('ornate_war_hammer', (-7.9, -2.0, 0.05), 0.3, 1.2, tilt=(0.0, 1.3))
for i in range(90):  # petals and laurel thrown from the tiers
    a = r.uniform(0, 6.28); q = r.uniform(0.74, 0.96); leaf((RX * q * math.cos(a), CY + RY * q * math.sin(a), 0.03), 0.12, r.choice((plain((0.6, 0.05, 0.06), 0.7), plain((0.75, 0.55, 0.16), 0.6))), r)
# ---- who fights today, who guards, who decides
with placed((-7.15, 3.35, -0.03), (0, 0, 0.62), 1.12):
    roman.murmillo(W)
with placed((7.1, 3.55, -0.03), (0, 0, -0.7), 1.12):
    roman.retiarius(W)
for k in (-1, 1):
    with placed((k * 2.25, E_ + 0.35, 1.9), (0, 0, -k * 0.15), 1.0):
        roman.guard(W, k)
with placed((0, E_ + 0.95, 2.32), (0, 0, 0), 1.04):
    roman.emperor(W)
for k in (-1, 1):  # standards of the legion: a wreath, a disk, a hand of gold on top
    x, y = k * 4.85, 5.9; pipe([(x, y, 0), (x, y, 3.3)], 0.035, wood); tube((x, y, 0), 0.24, 0.12, trim, n=20); ring((x, y - 0.03, 2.95), 0.2, 0.035, gold, rot=(math.pi / 2, 0, 0)); tube((x, y - 0.02, 2.5), 0.15, 0.03, gold, rot=(math.pi / 2, 0, 0), n=28); tube((x, y - 0.02, 2.15), 0.11, 0.03, gold, rot=(math.pi / 2, 0, 0), n=28); pipe([(x - 0.42, y - 0.03, 1.95), (x + 0.42, y - 0.03, 1.95)], 0.022, gold); cloth((x - 0.38, y - 0.05, 1.94), (x + 0.38, y - 0.05, 1.94), 0.85, crimson if k < 0 else purple, 3, 0.03, point=0.12, air=0.6)
    loft([(x, y, 3.28, 0.02, 0.02), (x, y, 3.36, 0.06, 0.03), (x, y, 3.5, 0.012, 0.012)], gold, 12)
lamp((-3.2, 1.0, 4.2), 75, (1, 0.74, 0.45), 'steady', 0.5, 'SPOT', to=(-7.1, 3.4, 1.1), spread=0.5); lamp((3.2, 1.2, 4.2), 90, (1, 0.74, 0.45), 'steady', 0.5, 'SPOT', to=(7.1, 3.6, 1.1), spread=0.5)
# ---- the last sun over the left tiers, the blue of the evening from above
lamp((-20, 6, 13), 5.0, SUN, 'steady', 0.02, 'SUN', to=(0, 0, 0)); lamp((0, -3, 10), 330, (0.8, 0.72, 0.85), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((0, E_ + 0.4, 4.2), 60, (1, 0.7, 0.42), 'steady', 1.5, 'AREA', to=(0, E_ + 1, 1.9))
crowd(12, 28)
mark('gust', (-9, -5.8, 0.0), (9, -5.8, 0.0), (8, 5.4, 0.9), (-8, 5.4, 0.9), color=[0.42, 0.26, 0.13], speed=0.7)
mark('shaft', (-9, 0, 0), (3, 0, 0), (-1, 7, 7), (-12, 7, 7), color=[0.2, 0.11, 0.04])
age(0.45, 0.6)
sys.modules['kit'].CLOSE = 2.2
sys.modules['kit'].CARE = [((-7.15, 3.35, 1.0), 1.2), ((7.1, 3.55, 1.0), 1.25), ((0, 8.0, 3.1), 0.9)]
save('colosseum', '/w/rooms')
