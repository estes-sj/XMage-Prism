"""A garden before a shrine at night: a red gate, cherry trees in bloom, a pond with carp under an arched bridge, a tea house with paper walls."""
import random
from kit import *
import kit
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
kit.BACK = 26
petals = {}


def leaf(at, size, m, q):
    """like kit's leaf, but gathered: a tree in bloom has thousands, and each color becomes one mesh"""
    e = np.array(__import__('mathutils').Euler((q.uniform(-0.9, 0.9), q.uniform(-0.9, 0.9), q.uniform(0, 6.3))).to_matrix())
    petals.setdefault(m, []).append(np.array([(0, 0, 0), (0.28, 0.4, 0.09), (0, 1, 0), (-0.28, 0.4, 0.09)]) * size * q.uniform(0.7, 1.2) @ e.T + np.array(at))


box((0, 4, -0.5), (60, 44, 0.42), gravel, bevel=0)
# ---- behind the garden: dark hills in mist, and the moon over them
box((0, 34, -2), (130, 0.2, 60), sky([(0.38, (0.004, 0.008, 0.03)), (0.55, (0.012, 0.022, 0.07)), (0.7, (0.05, 0.06, 0.14)), (0.84, (0.16, 0.14, 0.26))], 0.08, 0.7, (1, 1, 2.6), ('Z', 10, 0, (0.07, 0.09, 0.17))), bevel=0)
stars(240, lambda: (r.uniform(-38, 38), 33.6, r.uniform(8, 34)), r, 0.05)
if not kit.WHOLE:  # around the walkable room the client has its own sky, with its own moon
    moon((9.2, 25.6, 9.6), 1.55)
for d, c, h0 in ((25, (0.05, 0.07, 0.135), 6.4), (21.5, (0.028, 0.043, 0.088), 4.4), (18, (0.013, 0.023, 0.044), 2.6)):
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
for x, y, n in ((-3.2, 6.3, 3), (3.4, 6.4, 3)):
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
    tube((k * 2.35, B + 0.3, 0), 0.42, 0.34, black, top=0.36); tube((k * 2.35, B + 0.3, 2.08), 0.25, 3.6, red, top=0.21, rot=(0, -k * 0.035, 0))
    ring((k * 2.4, B + 0.3, 0.36), 0.262, 0.03, gold); ring((k * 2.31, B + 0.3, 3.5), 0.225, 0.028, gold); box((k * 2.29, B + 0.3, 3.76), (0.62, 0.5, 0.08), black, bevel=0.02)
    for s in (-1, 1):  # wedges hold the lower beam
        box((k * 2.33 + s * 0.3, B + 0.3, 2.68), (0.14, 0.16, 0.36), black, bevel=0.02)
    box((k * 2.98, B + 0.3, 2.69), (0.05, 0.28, 0.34), gold, bevel=0.01)
beam(-2.95, 2.95, B + 0.3, 2.72, 0.24, 0.28, red, 0.0); beam(-3.5, 3.5, B + 0.3, 3.55, 0.4, 0.26, red, 0.16, 0.1); beam(-3.75, 3.75, B + 0.3, 3.83, 0.56, 0.16, black, 0.2, 0.16)
box((0, B + 0.26, 3.0), (0.56, 0.12, 0.56), black, bevel=0.02); box((0, B + 0.19, 3.06), (0.4, 0.02, 0.43), gold, bevel=0.01)
for q in range(5):  # a blossom on its board
    a = q * 1.2566 + 1.571; ball((0.09 * math.cos(a), B + 0.175, 3.27 + 0.09 * math.sin(a)), 0.05, red, 1.0)
ball((0, B + 0.165, 3.27), 0.035, black)
hang = smooth([(-2.33, B - 0.0, 2.56), (-1.1, B + 0.02, 2.3), (0, B + 0.02, 2.2), (1.1, B + 0.02, 2.3), (2.33, B - 0.0, 2.56)], 40)
for s in range(3):  # three strands laid around each other, thickest in the middle
    pipe([(x, y + 0.075 * w * math.cos(i * 0.21 + s * 2.094), z + 0.075 * w * math.sin(i * 0.21 + s * 2.094)) for i, (x, y, z) in enumerate(hang) for w in (0.55 + 0.45 * math.cos(x / 2.33 * 1.45),)], 0.072, rope)
for k in (-1, 1):
    for i in range(4):
        ring((k * 2.335, B + 0.3, 2.44 + 0.075 * i), 0.275, 0.042, rope)
for x in (-1.0, 0.0, 1.0):  # tassels of straw
    z = 2.2 + 0.07 * x * x
    tube((x, B + 0.02, z - 0.14), 0.05, 0.1, red); tube((x, B + 0.02, z - 0.56), 0.13, 0.44, rope, top=0.045, n=18)
    for i in range(12):
        a = i * 0.5236; pipe([(x + 0.05 * math.cos(a), B + 0.02 + 0.05 * math.sin(a), z - 0.16), (x + 0.142 * math.cos(a), B + 0.02 + 0.142 * math.sin(a), z - 0.6)], 0.012, rope)
washi = plain((0.86, 0.85, 0.82), 0.95, glow=(0.75, 0.78, 0.9), k=0.05)


def streamer(x, y, z, k):
    """one sheet of paper, cut from both sides and folded forward at every cut, so that it falls in steps to one side"""
    for back, s in ((0, 1),):
        v, f = [], []
        for i in range(4):  # each step hangs from the fold of the one above and leans the other way
            cx, top, w, h = x + s * k * (0.075 * i - 0.11), z - 0.1 - i * 0.15, 0.08, 0.2
            tilt, slope = 0.02 * (-1) ** i, -0.03 * s * k
            for u in (0, 0.5, 1):
                for q in (-1, 0, 1):
                    v.append((cx + q * w + slope * u, y + back - 0.012 * i + tilt * (u - 0.5) + 0.008 * (1 - q * q), top - h * u - 0.012 * q * s * k))
            b = 9 * i; f += [(b + j * 3 + q, b + j * 3 + q + 1, b + j * 3 + q + 4, b + j * 3 + q + 3) for j in range(2) for q in range(2)]
            if i:  # the fold itself
                f.append((b - 9 + 6 + 1, b - 9 + 6 + 2, b + 2, b + 1) if s * k > 0 else (b - 9 + 6, b - 9 + 6 + 1, b + 1, b))
        g = bpy.data.meshes.new('paper'); g.from_pydata(v, [], f); g.materials.append(washi); o = bpy.data.objects.new('fused paper', g); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = 0.006
    pipe([(x, y + 0.01, z + 0.06), (x, y + 0.01, z - 0.12)], 0.012, rope)


for x in (-1.5, -0.5, 0.5, 1.5):
    z = 2.18 + 0.09 * x * x
    streamer(x, B - 0.02, z, 1 if x > 0 else -1)
    mark('sway', (x - 0.2, B, z), (x + 0.2, B, z), (x + 0.2, B, z - 0.8), (x - 0.2, B, z - 0.8), speed=1.1)
for k in (-1, 1):  # two stone cats keep the gate
    box((k * 3.55, B - 0.35, 0), (0.95, 0.95, 0.6), stone, bevel=0.05); model('concrete_cat_statue', (k * 3.55, B - 0.35, 0.6), -k * 0.45, height=1.15, tint=(0.8, 0.82, 0.86))


# ---- behind the gate: a path of slabs, lanterns beside it, and the main hall with its doors lit
def roof(x, y, z, w, d, h, ridge, lift, mat, ribs=0):
    """four slopes that swing up to their corners; `ribs` rows of round tiles run down them"""
    rim = [(-1 + 2 * i / 24, -1) for i in range(24)] + [(1, -1 + 2 * i / 12) for i in range(12)] + [(1 - 2 * i / 24, 1) for i in range(24)] + [(-1, 1 - 2 * i / 12) for i in range(12)]
    def spot(u, v, t, up=0.0):
        s = 1 - t; corner = (abs(u) * abs(v)) ** 5
        return (x + (u * w * s + max(-ridge, min(ridge, u * w)) * t), y + v * d * s, z + h * (0.35 * t + 0.65 * t ** 2.2) + lift * corner * s ** 2 + up)
    rows = [[spot(u, v, t / 8) for u, v in rim] for t in range(9)]
    n = len(rim); g = bpy.data.meshes.new('roof'); g.from_pydata([p for q in rows for p in q], [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(8) for i in range(n)]); g.materials.append(mat)
    o = bpy.data.objects.new('roof', g); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.13; m.offset = -1
    pipe([spot(u, v, 0, 0.02) for u, v in rim + rim[:1]], 0.05, gold)
    for i in range(ribs):
        u = -1 + 2 * (i + 0.5) / ribs; pipe([spot(u, -1, t / 8, 0.03) for t in range(9)], 0.045, mat)
    for i in range(ribs // 2 if ribs else 0):
        for k in (-1, 1):
            pipe([spot(k, -1 + 4 * (i + 0.5) / ribs, t / 8, 0.03) for t in range(9)], 0.045, mat)
    for u in (-1, 1):
        for v in (-1, 1):
            pipe([spot(u, v, t / 8, 0.06) for t in range(9)], 0.09 if ribs else 0.05, black)
    if ribs:
        box((x, y, z + h - 0.03), (2 * ridge + 0.5, 0.26, 0.3), black, bevel=0.04)
        for k in (-1, 1):  # horns of gold at both ends
            pipe(smooth([(x + k * (ridge + 0.2), y, z + h + 0.1), (x + k * (ridge + 0.38), y, z + h + 0.42), (x + k * (ridge + 0.22), y, z + h + 0.72)], 6), 0.07, gold)


tiles, lacquer = plain((0.085, 0.125, 0.185), 0.4), plain((0.045, 0.02, 0.012), 0.45)
glow = plain((0.5, 0.36, 0.2), 0.9, glow=(1, 0.58, 0.24), k=1.15)
for i in range(8):
    for j in (-1, 0, 1):
        box((j * 0.92 + r.uniform(-0.03, 0.03), 7.45 + i * 0.52, 0.02), (0.86, 0.47, 0.22 + r.uniform(-0.015, 0.015)), stone, turn=r.uniform(-0.02, 0.02), bevel=0.03)
H = 14.2
box((0, H, -0.1), (9.0, 4.6, 0.85), stone, bevel=0.05); box((0, H, 0.75), (8.6, 4.2, 0.12), stage, bevel=0.02)
for i in range(4):
    box((0, H - 2.2 - 0.3 * (3 - i), -0.1), (3.4, 0.32, 0.22 * (i + 1)), stone, bevel=0.03)
for i, x in enumerate((-4.0, -2.4, -1.15, 1.15, 2.4, 4.0)):
    tube((x, H - 1.9, 0.87), 0.15, 2.6, wood, n=24); tube((x, H - 1.9, 0.87), 0.19, 0.14, black, n=24); box((x, H - 1.9, 3.3), (0.62, 0.34, 0.12), gold if abs(x) < 2 else lacquer, bevel=0.02); box((x, H - 1.9, 3.42), (0.95, 0.4, 0.12), lacquer, bevel=0.02)
box((0, H - 1.9, 3.08), (8.5, 0.16, 0.2), wood, bevel=0.02); box((0, H - 1.9, 3.54), (9.0, 0.26, 0.2), lacquer, bevel=0.02)
box((0, H - 1.1, 0.87), (8.2, 0.06, 2.7), glow, bevel=0)  # paper doors, light behind them
for i in range(9):
    box((-4.0 + i, H - 1.16, 0.87), (0.13, 0.1, 2.7), lacquer, bevel=0.01)
for i in range(8):
    x = -3.5 + i; box((x, H - 1.15, 0.87), (0.9, 0.06, 0.6), lacquer, bevel=0)
    for d in (-0.22, 0, 0.22):
        box((x + d, H - 1.15, 1.45), (0.025, 0.03, 2.1), wood, bevel=0)
    for j in range(6):
        box((x, H - 1.15, 1.7 + j * 0.3), (0.9, 0.03, 0.022), wood, bevel=0)
for k in (-1, 1):  # a railing with gold caps on both sides of the steps
    for z in (1.15, 1.42):
        pipe([(k * 1.75, H - 2.0, z), (k * 4.25, H - 2.0, z), (k * 4.25, H + 1.5, z)], 0.035, red)
    for x in (1.75, 2.6, 3.4, 4.25):
        tube((k * x, H - 2.0, 0.87), 0.055, 0.66, red, n=14); ball((k * x, H - 2.0, 1.57), 0.075, gold, 1.25)
    ball((k * 1.78, H - 2.25, 2.62), 0.27, plain((0.5, 0.1, 0.04), 0.7, glow=(1, 0.3, 0.1), k=0.6), 1.25, 'live'); tube((k * 1.78, H - 2.25, 2.94), 0.13, 0.06, black); tube((k * 1.78, H - 2.25, 2.24), 0.13, 0.06, black); pipe([(k * 1.78, H - 2.25, 3.0), (k * 1.78, H - 2.25, 3.4)], 0.012, black)
    lamp((k * 1.78, H - 2.6, 2.4), 26, WARM, 'live', 0.25); lamp((k * 3.4, H - 2.7, 1.2), 22, WARM, 'steady', 0.5)
# the box for coins, and the bell with its rope
box((0, H - 1.95, 0.87), (1.1, 0.5, 0.5), wood, bevel=0.03); [box((-0.42 + i * 0.14, H - 1.95, 1.36), (0.05, 0.46, 0.04), wood, bevel=0.005) for i in range(7)]
ball((0, H - 2.2, 2.92), 0.2, gold, 0.95); ring((0, H - 2.2, 2.9), 0.2, 0.02, gold); pipe([(0, H - 2.2, 2.75), (0.02, H - 2.22, 1.6)], 0.05, plain((0.5, 0.04, 0.03), 0.8)); pipe([(0.035, H - 2.24, 2.75), (0.055, H - 2.26, 1.6)], 0.03, plain((0.75, 0.72, 0.66), 0.8))
roof(0, H, 3.55, 5.6, 3.3, 2.5, 2.6, 0.5, tiles, 34); box((0, H, 3.4), (8.6, 4.0, 0.2), black, bevel=0)
# a small gable over the steps
roof(0, H - 2.6, 3.5, 2.1, 1.05, 0.95, 0.9, 0.24, tiles, 14)


def pagoda(x, y, k):
    """five floors, each smaller than the one below, under a spire of rings"""
    with placed((x, y, -0.2), (0, 0, 0.2), k):
        z = 0.0; lit = plain((0.3, 0.16, 0.06), 0.9, glow=(1, 0.55, 0.22), k=0.9)
        for i in range(5):
            w = 1.5 - 0.2 * i; box((0, 0, z), (2 * w, 2 * w, 1.15), lacquer, bevel=0); [box((q * w * 0.62, -w - 0.01, z + 0.25), (w * 0.42, 0.03, 0.62), lit, bevel=0) for q in (-1, 0, 1)]
            [box((q * w, -w, z), (0.1, 0.1, 1.15), black, bevel=0) for q in (-1, -0.33, 0.33, 1)]
            roof(0, 0, z + 1.1, w + 0.85, w + 0.85, 0.62, 0.12, 0.26, tiles); z += 1.45
        tube((0, 0, z), 0.07, 1.9, gold, n=12); [ring((0, 0, z + 0.4 + 0.17 * i), 0.2 - 0.016 * i, 0.025, gold) for i in range(8)]


pagoda(-9.6, 16.5, 0.95)


def cedar(x, y, h, seed):
    """a tall dark tree, its boughs in drooping layers"""
    q = random.Random(seed); tube((x, y, -0.2), 0.05 * h, h * 0.95, bark, top=0.03, n=12); m = plain((0.012, 0.04 + 0.012 * q.random(), 0.026), 0.95)
    for i in range(11):
        u = i / 10; w = h * (0.23 - 0.19 * u); z = h * (0.2 + 0.78 * u); n = 13; v = [(x, y, z + w * 0.75)]
        for j in range(2 * n):
            a = math.pi * j / n + i; s = w * (1.12 if j % 2 else 0.68) * q.uniform(0.85, 1.12); v.append((x + s * math.cos(a), y + s * math.sin(a), z - (0.16 * w if j % 2 else -0.02) + q.uniform(-0.04, 0.04)))
        g = bpy.data.meshes.new('bough'); g.from_pydata(v, [], [(0, 1 + j, 1 + (j + 1) % (2 * n)) for j in range(2 * n)]); g.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('bough', g))


for i, (x, y, h) in enumerate(((-6.6, 12.2, 7.4), (-8.6, 10.4, 6.0), (6.9, 12.6, 7.9), (9.4, 11.2, 6.6), (-11.8, 12.5, 7.2), (12.4, 13.5, 8.2), (-5.4, 16.0, 6.6), (5.6, 16.4, 7.0), (10.0, 16.8, 7.6), (-13.6, 16.0, 8.4), (15.0, 17.0, 8.0))):
    cedar(x, y, h, i)
# ---- wooden tablets with wishes on a rack, and a basin of stone with a bamboo spout
with placed((-4.95, 5.55, -0.1), (0, 0, 0.35)):
    for x in (-0.75, 0.75):
        box((x, 0, 0), (0.09, 0.09, 1.65), wood, bevel=0.01)
    for z in (0.62, 1.02, 1.42):
        box((0, 0, z), (1.6, 0.05, 0.06), wood, bevel=0.01)
    for k in (-1, 1):
        box((0, k * 0.17, 1.66), (1.95, 0.4, 0.05), tiles, tilt=(-k * 0.5, 0), bevel=0.01)
    for z in (0.62, 1.02, 1.42):
        for i in range(6):
            x = -0.6 + i * 0.24 + r.uniform(-0.02, 0.02); q = 0.1; a = r.uniform(-0.12, 0.12)
            with placed((x, -0.05, z - 0.04), (0, a, 0)):
                plate([(-q, -0.2), (q, -0.2), (q, -0.06), (0, 0.0), (-q, -0.06)], 0.015, plain((0.6, 0.42, 0.24), 0.8)); [box((0, -0.022, -0.17 + 0.045 * j), (0.12 - 0.02 * j, 0.004, 0.01), black if j else red, bevel=0) for j in range(3)]
with placed((4.95, 5.6, -0.1), (0, 0, -0.3)):
    tube((0, 0, 0), 0.52, 0.55, stone, top=0.58, n=10, bevel=0.04); tube((0, 0, 0.552), 0.44, 0.012, plain((0.02, 0.07, 0.09), 0.04), n=28); bamboo = plain((0.32, 0.4, 0.14), 0.45)
    tube((0.05, 0.72, 0), 0.07, 1.15, bamboo, n=14); [ring((0.05, 0.72, 0.3 * i + 0.2), 0.072, 0.012, bamboo) for i in range(4)]; pipe([(0.05, 0.8, 1.06), (0.0, 0.12, 0.86)], 0.055, bamboo); pipe(smooth([(0.0, 0.12, 0.84), (0.0, 0.03, 0.74), (0.0, 0.0, 0.57)], 5), 0.014, plain((0.6, 0.75, 0.85), 0.08))
    pipe([(-0.5, -0.1, 0.6), (0.52, -0.22, 0.6)], 0.018, bamboo); tube((-0.36, -0.12, 0.6), 0.075, 0.09, bamboo, n=16)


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
            for _ in range((110 if n else 170) // (3 if getattr(kit, 'WHOLE', False) else 1)):
                c = p.lerp(e, q.uniform(0.2, 1.15)) + Vector((q.gauss(0, 0.3), q.gauss(0, 0.3), q.gauss(0, 0.17))); leaf(tuple(c), 0.23 if getattr(kit, 'WHOLE', False) else 0.13, q.choice(bloom), q)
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
model('antique_katana_01', (8.7, -0.9, 0.82), 0, height=1.3, tilt=(math.pi / 2, 0))  # the model stands on its tip
lamp((8.3, 0.6, 2.7), 70, WARM, 'steady', 0.6); lamp((8.9, 0.6, 1.6), 60, (1, 0.7, 0.4), 'steady', 2.4, 'AREA', to=(5, 0, 0))
# ---- moss, shrubs, stepping stones, petals on the ground
for x, y, w in ((-6.9, 6.4, 1.5), (8.3, 6.0, 1.4), (-4.6, 7.0, 1.0), (4.7, 7.2, 1.1)):
    ball((x, y, -0.12), w, moss, 0.16)
for x, y in ((-8.1, 5.5), (8.0, 5.7), (-6.8, -7.3), (-9.6, 4.6)):
    model('shrub_02', (x, y, -0.05), x, width=r.uniform(1.0, 1.5), tint=(0.7, 0.85, 0.62))
for i in range(6):
    tube((6.95 + 0.14 * math.sin(i * 2), -7.4 + i * 0.75, -0.1), 0.3, 0.07, stone, n=9, bevel=0.02)
for i in range(520):
    x, y = r.uniform(-10.5, 10.5), r.uniform(-7.4, 8.0)
    if abs(x) > 5.4 or y > 3.4 or (abs(x) > 4.2 and r.random() < 0.3):
        leaf((x, y, 0.06 if abs(x) < 6.4 and y < 4 else -0.05), 0.085, r.choice(bloom), r)
# ---- the garden's outer edge, seen from above: a bamboo grove, raked waves, clipped azaleas, a path of flat stones, a maple
q = random.Random(77)
cane, joint = plain((0.2, 0.32, 0.09), 0.4), plain((0.34, 0.4, 0.18), 0.5); blade = [plain(c, 0.7) for c in ((0.1, 0.24, 0.05), (0.16, 0.32, 0.08), (0.07, 0.17, 0.05))]
def bamboo_at(x, y, h):
    dx, dy = q.uniform(-0.3, 0.3), q.uniform(-0.3, 0.3); f = lambda u: (x + dx * u * u, y + dy * u * u, -0.1 + h * u); w = q.uniform(0.045, 0.075)
    pipe([f(i / 6) for i in range(7)], w, cane)
    for i in range(1, int(h / 0.42)):
        ring(f(i * 0.42 / h), w, 0.014, joint)
    for i in range(int(h * 9)):
        u = q.uniform(0.35, 1.03); a = q.uniform(0, 6.3); d = q.uniform(0.1, 0.55); p = f(u); leaf((p[0] + d * math.cos(a), p[1] + d * math.sin(a), p[2] + q.uniform(-0.15, 0.2)), 0.36, q.choice(blade), q)
for i in range(26):
    y = -6.6 + 11.0 * i / 25; bamboo_at(-12.25 + q.uniform(-0.45, 0.35), y + q.uniform(-0.2, 0.2), q.uniform(1.6, 3.1))
for x in (-11.45,):  # the low fence that holds it back
    for z in (0.12, 0.42):
        pipe([(x, -7.0, z), (x, 4.6, z)], 0.035, cane)
    for i in range(24):
        y = -7 + i * 0.5; pipe([(x, y - 0.22, -0.1), (x, y + 0.22, 0.56)], 0.025, cane); pipe([(x, y + 0.22, -0.1), (x, y - 0.22, 0.56)], 0.025, cane)
def azalea(x, y, w, c):
    ball((x, y, -0.14), w, plain((0.045, 0.12, 0.04), 0.9), 0.62); m = [plain(k, 0.7) for k in c]
    for _ in range(int(260 * w * w)):
        a, b = q.uniform(0, 6.3), math.acos(q.uniform(0.05, 1)); p = (x + w * math.sin(b) * math.cos(a), y + w * math.sin(b) * math.sin(a), -0.14 + 0.64 * w * math.cos(b)); leaf(p, 0.17, q.choice(blade), q)
        if q.random() < 0.42:
            leaf(p, 0.13, q.choice(m), q); leaf(p, 0.13, q.choice(m), q)
PINK, WHITE, WINE = ((0.8, 0.2, 0.4), (0.9, 0.4, 0.55)), ((0.8, 0.76, 0.74), (0.9, 0.82, 0.84)), ((0.45, 0.03, 0.1), (0.62, 0.08, 0.16))
for x, y, w, c in ((-7.15, -5.0, 0.62, PINK), (-10.6, -6.4, 0.8, WHITE), (-6.95, 2.2, 0.5, WINE), (-10.9, 3.9, 0.7, PINK), (-7.0, 3.4, 0.42, WHITE), (11.3, -4.4, 0.85, PINK), (9.7, -3.9, 0.55, WHITE), (7.2, -5.6, 0.5, WINE), (11.9, -6.1, 0.7, WHITE), (7.1, 4.0, 0.5, PINK)):
    azalea(x, y, w, c)
for i in range(9):  # stepping stones from the bridge along the pond
    x, y = -6.98 + 0.13 * math.sin(i * 1.9), -4.2 + i * 0.62
    if abs(y + 0.9) > 0.5:
        tube((x, y, -0.1), q.uniform(0.24, 0.31), 0.07, stone, n=8, bevel=0.02)
for i in range(8):  # and to the tea house
    tube((7.15 + i * 0.62, -4.55 + 0.25 * math.sin(i * 1.3), -0.1), q.uniform(0.26, 0.34), 0.07, stone, n=9, bevel=0.02)
rake = tex('gravel_floor_02', 0.3, (0.78, 0.8, 0.86), rough=0.9)
box((10.4, -5.6, -0.095), (4.9, 3.6, 0.02), rake, bevel=0)
for i in range(16):  # waves in the sand, and rings round the stone
    y = -7.2 + i * 0.22; pipe([(8.0 + j * 0.24, y + 0.09 * math.sin(j * 0.8), -0.075) for j in range(20)], 0.022, rake)
for i in range(4):
    ring((10.3, -5.7, -0.07), 0.62 + i * 0.2, 0.03, rake)
model('namaqualand_boulder_02', (10.3, -5.7, -0.12), 0.7, width=1.1, tint=(0.6, 0.66, 0.6))
model('wooden_bucket_01', (7.0, 3.1, -0.08), 0.5, 0.4); model('wooden_lantern_01', (7.35, -2.7, -0.08), 0.3, 0.55); lamp((7.35, -2.9, 0.5), 18, WARM, 'live', 0.2)
lamp((-12, -2.5, 6), 190, (0.6, 0.74, 1), 'steady', 4, 'AREA', to=(-9.6, -1.2, 0)).visible_glossy = False  # or the pond mirrors it
lamp((10.2, -4.6, 6), 110, (0.6, 0.74, 1), 'steady', 4, 'AREA', to=(10, -4.8, 0))
for m, all_ in petals.items():
    k = len(all_); g = bpy.data.meshes.new('petals'); g.from_pydata(np.concatenate(all_).tolist(), [], [(4 * i, 4 * i + a, 4 * i + a + 1) for i in range(k) for a in (1, 2)]); g.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('coins petals', g))  # real.py thins what is not named so
print('petals', sum(len(a) for a in petals.values()))
# ---- moonlight from behind the gate, a soft light over the stage
lamp((-6, 15, 13), 2.2, MOON, 'steady', 0.03, 'SUN', to=(0, 0, 0)); lamp((0, -2.5, 9), 250, (0.72, 0.78, 1), 'steady', 7, 'AREA', to=(0, 0, 0)); lamp((0, B - 0.6, 1.4), 60, (1, 0.4, 0.2), 'steady', 1.2, 'AREA', to=(0, B + 1, 2.6))
lamp((-6.4, 5.4, 1.0), 40, (1, 0.62, 0.62), 'steady', 1, 'AREA', to=(-6.2, 7, 4)); lamp((6.2, 5.8, 1.0), 40, (1, 0.62, 0.62), 'steady', 1, 'AREA', to=(6, 7.4, 4))
mark('shaft', (-9, 3, 0), (0, 3, 0), (-3, 8, 7), (-12, 8, 7), color=[0.05, 0.075, 0.14])
mark('petals', (-9.8, 1.5, 0), (9.8, 1.5, 0), (9.8, 6.5, 5.6), (-9.8, 6.5, 5.6), speed=1)
water['aged'] = True  # the pond is one thin sheet: age() would take all of it for an edge
age(0.4, 0.5, (0.26, 0.27, 0.28))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('japanese_cedar_planks', 0.3)
save('shrine', '/w/rooms')
