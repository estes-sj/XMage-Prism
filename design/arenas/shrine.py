"""A garden before a shrine at night: a red gate, cherry trees in bloom, a pond with carp under an arched bridge, a tea house with paper walls."""
import random
from kit import *
from mathutils import noise
reset()
world((0.045, 0.06, 0.13), 0.75)
r = random.Random(23)
stage, wood = tex('japanese_cedar_planks', 0.3, (0.42, 0.27, 0.18), rough=0.42), tex('dark_wood', 0.4, (0.34, 0.22, 0.15))
gravel, moss, stone = tex('gravel_floor_02', 0.3, (0.5, 0.52, 0.58), rough=0.9), tex('mossy_rock', 0.5, (0.3, 0.42, 0.2), rough=1), tex('japanese_stone_wall', 0.5, (0.62, 0.64, 0.64), rough=0.85)
red, black, gold = plain((0.42, 0.03, 0.015), 0.32), plain((0.012, 0.011, 0.014), 0.3), plain((0.8, 0.54, 0.2), 0.28, 1)
rope, bark = plain((0.6, 0.5, 0.33), 0.9), tex('japanese_cedar_bark', 0.8, (0.3, 0.22, 0.2), rough=0.9)
WARM, MOON = (1, 0.58, 0.24), (0.5, 0.66, 1)
B = 5.7
petals = {}


def leaf(at, size, m, q):
    """like kit's leaf, but gathered: a tree in bloom has thousands, and each color becomes one mesh"""
    e = np.array(__import__('mathutils').Euler((q.uniform(-0.9, 0.9), q.uniform(-0.9, 0.9), q.uniform(0, 6.3))).to_matrix())
    petals.setdefault(m, []).append(np.array([(0, 0, 0), (0.28, 0.4, 0.09), (0, 1, 0), (-0.28, 0.4, 0.09)]) * size * q.uniform(0.7, 1.2) @ e.T + np.array(at))


box((0, 4, -0.5), (60, 44, 0.42), gravel, bevel=0)
# ---- behind the garden: dark hills in mist, and the moon over them
box((0, 34, -2), (130, 0.2, 60), sky([(0.38, (0.004, 0.008, 0.03)), (0.55, (0.012, 0.022, 0.07)), (0.7, (0.05, 0.06, 0.14)), (0.84, (0.16, 0.14, 0.26))], 0.08, 0.7, (1, 1, 2.6), ('Z', 10, 0, (0.07, 0.09, 0.17))), bevel=0)
stars(240, lambda: (r.uniform(-38, 38), 33.6, r.uniform(8, 34)), r, 0.05); moon((-9, 33.5, 12), 3.4)
for d, c, h0 in ((30, (0.035, 0.05, 0.1), 5.5), (24, (0.02, 0.032, 0.065), 3.6), (18, (0.01, 0.018, 0.034), 2.0)):
    n = 90; top = [(-45 + i, d, h0 * (0.6 + 0.9 * noise.noise((i * 0.09, d, 0)) + 0.25 * noise.noise((i * 0.31, d, 4)))) for i in range(n + 1)]
    g = bpy.data.meshes.new('hill'); g.from_pydata([(x, y, -1) for x, y, _ in top] + top, [], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]); g.materials.append(plain((0, 0, 0), 1, glow=c, k=1.0)); bpy.context.scene.collection.objects.link(bpy.data.objects.new('hill', g))
# ---- the stage of cedar where the table lies, edged with black lacquer, and its ring of waves
box((0, -0.7, -0.12), (12.8, 9.4, 0.12), stage, bevel=0.02)
for w, d, x, y in ((13.1, 0.16, 0, 4.05), (13.1, 0.16, 0, -5.45), (0.16, 9.6, 6.47, -0.7), (0.16, 9.6, -6.47, -0.7)):
    box((x, y, -0.12), (w, d, 0.17), plain((0.012, 0.01, 0.012), 0.65), bevel=0.03)  # no mirror: the moon would turn it white
for x in (-6.47, 6.47):
    for y in (-5.45, 4.05):
        box((x, y, -0.12), (0.34, 0.34, 0.2), gold, bevel=0.03)
ring((0, -0.7, 0), 3.5, 0.04, gold); ring((0, -0.7, 0), 3.32, 0.016, gold); ring((0, -0.7, 0), 1.25, 0.03, gold)
def wave(x, y, q):
    for k in (1, 0.66, 0.33):
        p = [(x + q * k * math.cos(a * math.pi / 10), y - 0.7 + q * k * math.sin(a * math.pi / 10), 0.004) for a in range(11)]
        p = [v for v in p if 1.32 < math.hypot(v[0], v[1] + 0.7) < 3.28]
        if len(p) > 2:
            pipe(p, 0.012, gold)
for j in range(-9, 8):
    for i in range(-5, 6):
        wave(i * 0.8 + (j % 2) * 0.4, j * 0.36, 0.4)
for a in range(5):  # a blossom of five round petals in the middle
    t = a * 2 * math.pi / 5 + math.pi / 2; c, s = math.cos(t), math.sin(t)
    pipe([(c * u - s * w, s * u + c * w - 0.7, 0.004) for u, w in [(0.18, 0)] + [(0.62 - 0.44 * math.cos(q * math.pi / 8), 0.3 * math.sin(q * math.pi / 8) * (1.15 - 0.15 * (q > 8))) for q in range(1, 16)] + [(0.18, 0)]], 0.018, gold)
ring((0, -0.7, 0), 0.14, 0.02, gold)
# ---- raked lines in the gravel around stones
for x, y, n in ((8.0, -5.4, 4), (-3.2, 6.3, 3), (3.4, 6.4, 3)):
    for i in range(n):
        ring((x, y, -0.09), 0.75 + i * 0.24, 0.035, gravel)
    model('rock_moss_set_02', (x, y, -0.1), x, width=1.5, tint=(0.75, 0.8, 0.72))


def beam(x0, x1, y, z, d, h, mat, lift, lean=0.0, n=24):
    """a beam that rises to both ends"""
    v, f = [], []
    for i in range(n + 1):
        u = 2 * i / n - 1; x, q = x0 + (x1 - x0) * i / n, z + lift * abs(u) ** 2.6
        v += [(x, y - d / 2, q), (x, y + d / 2, q), (x + lean * u, y + d / 2, q + h), (x + lean * u, y - d / 2, q + h)]
    for i in range(n):
        f += [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for j in range(4)]
    g = bpy.data.meshes.new('beam'); g.from_pydata(v, [], f + [(0, 1, 2, 3), tuple(4 * n + j for j in (3, 2, 1, 0))]); g.materials.append(mat); g.update(calc_edges=True)
    o = bpy.data.objects.new('beam', g); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('b', 'BEVEL'); m.width = 0.02; return o


# ---- the gate on its steps, a rope with paper streamers
for i in range(3):
    box((0, B + 0.55 + i * 0.4, -0.1 + i * 0.16), (6.4 - i * 0.5, 1.6 - i * 0.2, 0.16), stone, bevel=0.04)
for k in (-1, 1):
    tube((k * 2.35, B + 0.3, 0), 0.42, 0.34, black, top=0.36); tube((k * 2.35, B + 0.3, 0.3), 0.25, 3.6, red, top=0.21, rot=(0, -k * 0.035, 0))
beam(-2.95, 2.95, B + 0.3, 2.72, 0.24, 0.28, red, 0.0); beam(-3.5, 3.5, B + 0.3, 3.55, 0.4, 0.26, red, 0.16, 0.1); beam(-3.75, 3.75, B + 0.3, 3.83, 0.56, 0.16, black, 0.2, 0.16)
box((0, B + 0.26, 3.0), (0.56, 0.12, 0.56), black, bevel=0.02); box((0, B + 0.19, 3.06), (0.4, 0.02, 0.43), gold, bevel=0.01)
pipe(smooth([(-2.3, B + 0.1, 2.6), (-1.1, B + 0.05, 2.28), (0, B + 0.03, 2.16), (1.1, B + 0.05, 2.28), (2.3, B + 0.1, 2.6)]), 0.09, rope)
for x in (-1.5, -0.5, 0.5, 1.5):
    z = 2.18 + 0.09 * x * x
    for i in range(4):
        box((x + 0.07 * (-1) ** i, B + 0.0, z - 0.2 - i * 0.17), (0.17, 0.012, 0.19), plain((0.85, 0.85, 0.88), 0.8, glow=(0.6, 0.65, 0.8), k=0.12), bevel=0)
    mark('sway', (x - 0.2, B, z), (x + 0.2, B, z), (x + 0.2, B, z - 0.8), (x - 0.2, B, z - 0.8), speed=1.1)
for k in (-1, 1):  # two stone cats keep the gate
    box((k * 3.55, B - 0.35, 0), (0.95, 0.95, 0.6), stone, bevel=0.05); model('concrete_cat_statue', (k * 3.55, B - 0.35, 0.6), -k * 0.45, height=1.15, tint=(0.8, 0.82, 0.86))


def lantern(x, y, k=1.0):
    """a lantern of stone: a foot, a post, a chamber with fire in it, a wide roof"""
    lit = plain((0.3, 0.12, 0.03), 0.5, glow=(1, 0.5, 0.16), k=3.2)
    with placed((x, y, -0.1), (0, 0, 0.3), k):
        tube((0, 0, 0), 0.42, 0.18, stone, n=6, bevel=0.03); tube((0, 0, 0.18), 0.3, 0.12, stone, top=0.2, n=6); tube((0, 0, 0.28), 0.15, 0.85, stone, n=20); ring((0, 0, 0.7), 0.16, 0.04, stone)
        tube((0, 0, 1.1), 0.2, 0.16, stone, top=0.4, n=6, bevel=0.02); tube((0, 0, 1.3), 0.23, 0.4, lit, n=6, group='live')
        for i in range(6):
            a = i * math.pi / 3; box((0.27 * math.cos(a), 0.27 * math.sin(a), 1.26), (0.09, 0.09, 0.46), stone, turn=a, bevel=0.01)
        tube((0, 0, 1.7), 0.62, 0.1, stone, top=0.58, n=6, bevel=0.02); tube((0, 0, 1.8), 0.56, 0.26, stone, top=0.12, n=6); ball((0, 0, 2.14), 0.11, stone, 1.2); ball((0.1, -0.1, 1.86), 0.3, moss, 0.5)
    lamp((x, y - 0.5 * k, 1.5 * k), 34, WARM, 'live', 0.25)


for x, y, k in ((-6.9, 4.7, 1.0), (6.7, 5.0, 1.0), (-7.4, -6.0, 1.05), (7.3, -3.9, 0.8)):
    lantern(x, y, k)
# ---- the pond on the left, its rocks, lilies, and the bridge
water = plain((0.006, 0.03, 0.04), 0.04)
pond = [(-8.9 + 2.15 * math.cos(a) * (1 + 0.12 * math.sin(3 * a)), -0.7 + 4.4 * math.sin(a) * (1 + 0.08 * math.cos(2 * a + 1)), -0.075) for a in [i * math.pi / 30 for i in range(60)]]
g = bpy.data.meshes.new('pond'); g.from_pydata(pond, [], [tuple(range(60))]); g.materials.append(water); bpy.context.scene.collection.objects.link(bpy.data.objects.new('pond', g))
for i in range(0, 60, 2):
    x, y, _ = pond[i]
    if abs(y + 0.9) > 0.75 or x < -9:
        model('boulder_01' if i % 4 else 'rock_moss_set_02', (x, y, -0.2), i, width=r.uniform(0.45, 0.85), tint=(0.62, 0.68, 0.6))
pad = plain((0.05, 0.16, 0.05), 0.5)
for x, y, q in ((-8.4, 2.2, 0.26), (-8.9, 2.5, 0.2), (-8.2, 1.7, 0.18), (-9.6, -3.2, 0.26), (-8.8, -3.7, 0.22), (-9.1, -3.1, 0.16), (-9.9, 1.2, 0.24)):
    tube((x, y, -0.07), q, 0.015, pad, n=22)
    if q > 0.21:
        for i in range(9):
            a = i * 2.4; leaf((x + 0.03 * math.cos(a), y + 0.03 * math.sin(a), -0.04), 0.17, plain((0.9, 0.5, 0.62), 0.5, glow=(0.9, 0.3, 0.45), k=0.08), r)
for y0, y1 in ((-4.9, -1.9), (1.0, 3.5)):  # on both sides of the bridge
    mark('koi', (-10.8, y0, -0.07), (-7.1, y0, -0.07), (-7.1, y1, -0.07), (-10.8, y1, -0.07), speed=1)
mark('water', (-10.4, -4.4, -0.06), (-7.4, -4.4, -0.06), (-7.4, 3.0, -0.06), (-10.4, 3.0, -0.06), color=[0.07, 0.1, 0.17])
arch = lambda u: 0.78 * (1 - (2 * u - 1) ** 2)
for i in range(22):
    u = (i + 0.5) / 22; box((-10.9 + 4.3 * u, -0.9, arch(u) - 0.06), (0.2, 1.25, 0.06), wood, bevel=0.01, tilt=(0, math.atan(0.78 * 4 * (2 * u - 1) / 4.3)))
for y in (-1.5, -0.3):
    pipe([(-10.9 + 4.3 * i / 20, y, arch(i / 20) - 0.12) for i in range(21)], 0.08, red); pipe([(-10.9 + 4.3 * i / 20, y, arch(i / 20) + 0.62) for i in range(21)], 0.055, red); pipe([(-10.9 + 4.3 * i / 20, y, arch(i / 20) + 0.32) for i in range(21)], 0.03, red)
    for i in range(6):
        u = i / 5; tube((-10.9 + 4.3 * u, y, arch(u) - 0.1), 0.065, 0.86, red, n=16); ball((-10.9 + 4.3 * u, y, arch(u) + 0.8), 0.085, gold, 1.2)


# ---- cherry trees
bloom = [plain(c, 0.8, glow=c, k=0.05) for c in ((0.86, 0.42, 0.52), (0.93, 0.6, 0.68), (0.72, 0.26, 0.4))]


def cherry(x, y, h, lean, seed):
    q = random.Random(seed)
    def grow(p, d, l, w, n):
        a = p + d * l * 0.5 + Vector((q.uniform(-0.1, 0.1), q.uniform(-0.1, 0.1), 0)) * l; e = p + d * l
        pipe([tuple(p), tuple(a), tuple(e)], w, bark)
        if n <= 2:
            for _ in range(110 if n else 170):
                c = p.lerp(e, q.uniform(0.2, 1.15)) + Vector((q.gauss(0, 0.3), q.gauss(0, 0.3), q.gauss(0, 0.17))); leaf(tuple(c), 0.13, q.choice(bloom), q)
        if n:
            for i in range(3 if n > 1 else 2):
                b = i * 2.1 + q.uniform(0, 1.5); t = Vector((d.x * 0.6 + 0.75 * math.cos(b), d.y * 0.6 + 0.6 * math.sin(b), d.z * 0.55 + q.uniform(0.0, 0.35))).normalized(); grow(e, t, l * q.uniform(0.62, 0.8), w * 0.62, n - 1)
    grow(Vector((x, y, -0.2)), Vector((lean, -0.05, 1)).normalized(), h, 0.24, 4)
    for i in range(6):  # roots
        a = i * 1.05; pipe([(x, y, 0.15), (x + 0.45 * math.cos(a), y + 0.45 * math.sin(a), 0.0), (x + 0.9 * math.cos(a), y + 0.9 * math.sin(a), -0.16)], 0.09, bark)
    ball((x, y, -0.1), 1.25, moss, 0.14)


cherry(-6.2, 7.0, 1.7, -0.16, 3); cherry(6.0, 7.4, 1.8, 0.2, 8); cherry(-10.4, 5.0, 1.8, 0.1, 12)
for x0, z0, x1, z1 in ((-8.6, 3.9, -3.7, 4.0), (3.7, 4.0, 8.5, 4.0)):  # paper lanterns on a line
    y = B - 0.2; line = [(x0 + (x1 - x0) * i / 16, y, z0 + (z1 - z0) * i / 16 - 1.0 * (i / 16) * (1 - i / 16) * 2) for i in range(17)]; pipe(line, 0.014, black)
    for i in (3, 6.5, 10, 13.5):
        a = line[int(i)]; c = (1, 0.24, 0.1) if int(i) % 2 else (1, 0.66, 0.34); z = a[2] - 0.36
        ball((a[0], y, z), 0.25, plain(tuple(v * 0.5 for v in c), 0.7, glow=c, k=0.42), 1.1, 'live'); tube((a[0], y, z + 0.24), 0.11, 0.05, black); tube((a[0], y, z - 0.3), 0.11, 0.05, black)
        for j in range(-3, 4):
            ring((a[0], y, z + j * 0.065), 0.252 * math.sqrt(max(0.05, 1 - (j * 0.065 / 0.29) ** 2)), 0.006, wood)
        lamp((a[0], y - 0.4, z - 0.1), 9, c, 'live', 0.2)
# ---- the tea house on the right: a porch, paper walls with light behind them, a roof of tiles
P = 7.5
box((9.5, 0.6, -0.1), (4.0, 7.2, 0.45), tex('japanese_cedar_planks', 0.3, (0.5, 0.33, 0.21), rough=0.4), bevel=0.03); box((P - 0.35, 0.6, -0.1), (0.5, 2.2, 0.22), stone, bevel=0.05)
paper = plain((0.5, 0.4, 0.26), 0.9, glow=(1, 0.66, 0.34), k=0.62)
box((9.4, 0.6, 0.35), (0.05, 7.0, 2.9), paper, group='steady', bevel=0)
for i in range(8):
    box((9.33, -2.9 + i, 0.35), (0.1, 0.1 if i % 2 else 0.14, 2.9), wood, bevel=0.01)
for i in range(7):
    box((9.34, -2.4 + i, 0.35), (0.03, 0.96, 0.62), wood, bevel=0)
    for j in range(5):
        box((9.35, -2.4 + i, 1.2 + j * 0.42), (0.025, 0.96, 0.02), wood, bevel=0)
    for d in (-0.17, 0.17):
        box((9.35, -2.4 + i + d, 0.95), (0.025, 0.02, 2.3), wood, bevel=0)
for y in (-2.9, 0.6, 4.1):
    tube((P + 0.2, y, 0.3), 0.09, 3.1, wood, n=20)
box((P + 0.2, 0.6, 3.3), (0.2, 7.4, 0.22), wood); box((10.3, 0.6, 3.35), (2.5, 8.2, 0.14), tex('grey_roof_tiles', 0.5, (0.32, 0.36, 0.44), rough=0.5), tilt=(0, -0.3), bevel=0.02)
model('chinese_tea_table', (8.35, 1.7, 0.35), 0.3, width=1.25); model('tea_set_01', (8.3, 1.7, 0.83), 1.0, width=0.75)
for x, y, c in ((8.3, 2.75, (0.32, 0.03, 0.04)), (8.45, 0.7, (0.05, 0.08, 0.24))):
    box((x, y, 0.35), (0.7, 0.7, 0.13), tex('quatrefoil_jacquard_fabric', 1.2, c, rough=1), turn=0.2, bevel=0.06)
for y in (-1.9, -1.1):
    box((8.75, y, 0.35), (0.3, 0.08, 0.42), black)
model('antique_katana_01', (8.7, -1.5, 0.82), math.pi / 2, width=1.5)
lamp((8.3, 0.6, 2.7), 70, WARM, 'steady', 0.6); lamp((8.9, 0.6, 1.6), 60, (1, 0.7, 0.4), 'steady', 2.4, 'AREA', to=(5, 0, 0))
# ---- moss, shrubs, stepping stones, petals on the ground
for x, y, w in ((-7.0, -7.2, 1.1), (-6.9, 6.4, 1.5), (8.3, 6.0, 1.4), (9.6, -5.9, 1.5), (-4.6, 7.0, 1.0), (4.7, 7.2, 1.1)):
    ball((x, y, -0.12), w, moss, 0.16)
for x, y in ((-8.1, 5.5), (8.0, 5.7), (9.3, -5.0), (-6.8, -7.3), (-9.6, 4.6)):
    model('shrub_02', (x, y, -0.05), x, width=r.uniform(1.0, 1.5), tint=(0.7, 0.85, 0.62))
for i in range(6):
    tube((6.95 + 0.14 * math.sin(i * 2), -7.4 + i * 0.75, -0.1), 0.3, 0.07, stone, n=9, bevel=0.02)
for i in range(520):
    x, y = r.uniform(-10.5, 10.5), r.uniform(-7.4, 8.0)
    if abs(x) > 5.4 or y > 3.4 or (abs(x) > 4.2 and r.random() < 0.3):
        leaf((x, y, 0.06 if abs(x) < 6.4 and y < 4 else -0.05), 0.085, r.choice(bloom), r)
for m, all_ in petals.items():
    k = len(all_); g = bpy.data.meshes.new('petals'); g.from_pydata(np.concatenate(all_).tolist(), [], [(4 * i, 4 * i + a, 4 * i + a + 1) for i in range(k) for a in (1, 2)]); g.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('petals', g))
print('petals', sum(len(a) for a in petals.values()))
# ---- moonlight from behind the gate, a soft light over the stage
lamp((-6, 15, 13), 2.2, MOON, 'steady', 0.03, 'SUN', to=(0, 0, 0)); lamp((0, -2.5, 9), 250, (0.72, 0.78, 1), 'steady', 7, 'AREA', to=(0, 0, 0)); lamp((0, B - 0.6, 1.4), 60, (1, 0.4, 0.2), 'steady', 1.2, 'AREA', to=(0, B + 1, 2.6))
lamp((-6.4, 5.4, 1.0), 40, (1, 0.62, 0.62), 'steady', 1, 'AREA', to=(-6.2, 7, 4)); lamp((6.2, 5.8, 1.0), 40, (1, 0.62, 0.62), 'steady', 1, 'AREA', to=(6, 7.4, 4))
mark('shaft', (-9, 3, 0), (0, 3, 0), (-3, 8, 7), (-12, 8, 7), color=[0.05, 0.075, 0.14])
mark('petals', (-9.8, 1.5, 0), (9.8, 1.5, 0), (9.8, 6.5, 5.6), (-9.8, 6.5, 5.6), speed=1)
save('shrine', '/w/rooms')
