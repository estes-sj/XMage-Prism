"""A lord's hall in the far north: long fires in the floor, a stone seat under the beams, snow behind the windows."""
import random
from kit import *
from wolf import wolf
reset()
world((0.2, 0.3, 0.45), 0.35)
r = random.Random(8)
floor, wall = tex('monastery_stone_floor', 0.22, (0.34, 0.35, 0.38), bump=1.5), tex('rock_wall_08', 0.3, (0.42, 0.46, 0.54), bump=1.6)
wood, dark = tex('medieval_wood', 0.4, (0.34, 0.27, 0.22)), tex('dark_wood', 0.4, (0.3, 0.24, 0.2))
snow, iron = tex('snow_02', 0.3, (0.75, 0.82, 0.95)), plain((0.05, 0.05, 0.06), 0.45, 0.85)
grey, stone = plain((0.055, 0.075, 0.105), 0.95), tex('rock_wall_10', 0.4, (0.42, 0.43, 0.47), bump=1.3)
fur = tex('forest_leaves_02', 1.6, (0.42, 0.38, 0.35), 1.0, bump=2.5)
B = 6.4
box((0, 0, -0.4), (24, 20, 0.4), floor, bevel=0)
box((0, B + 0.5, 0), (24, 1.0, 7.5), wall, bevel=0)
for k in (-1, 1):
    box((k * 10.6, 0, 0), (1.0, 20, 7), wall, bevel=0)
    # posts and braces along the sides, with shields between them
    for y in (5.0, 1.4, -2.2, -5.8):
        box((k * 8.9, y, 0), (0.55, 0.55, 6.6), wood, bevel=0.05); box((k * 8.9, y, 0), (0.85, 0.85, 0.5), stone, bevel=0.06); box((k * 8.9, y, 3.0), (0.72, 0.72, 0.14), iron, bevel=0.02)
        pipe([(k * 8.9, y, 3.6), (k * 7.5, y, 5.6)], 0.17, wood)
    # fires in long stone troughs
    box((k * 7.45, -0.6, 0), (1.15, 7.4, 0.42), stone, bevel=0.08); embers(k * 7.45 - 0.42, -4.1, k * 7.45 + 0.42, 2.9, 0.44, size=0.13, seed=k + 3)
    for i in range(15):
        y = -3.9 + i * 0.47; pipe([(k * 7.45 - 0.3, y, 0.5), (k * 7.45 + 0.3, y + r.uniform(-0.35, 0.35), 0.62)], 0.085, dark)
        if i % 2 == 0:
            mark('fire', (k * 7.45 - 0.4, y, 0.44), (k * 7.45 + 0.4, y, 0.44), (k * 7.45, y, 1.35 + 0.35 * r.random()))
    for y in (-3.2, -0.6, 2.0):
        lamp((k * 7.3, y, 1.2), 135, (1, 0.46, 0.16), 'live', 0.4)
    # benches with furs
    model('painted_wooden_bench', (k * 9.4, 0.4, 0), k * -math.pi / 2, width=2.2, tint=(0.4, 0.33, 0.28)); model('painted_wooden_bench', (k * 9.4, -3.4, 0), k * -math.pi / 2, width=2.2, tint=(0.4, 0.33, 0.28))
for x in (-7.1, -3.75, 3.75, 7.1):  # tall windows, the night and the snow behind
    box((x, B + 0.02, 1.7), (1.1, 0.12, 3.4), plain((0.02, 0.03, 0.05), 1, glow=(0.32, 0.55, 0.95), k=1.1), bevel=0); tube((x, B + 0.03, 5.1), 0.55, 0.12, plain((0.02, 0.03, 0.05), 1, glow=(0.32, 0.55, 0.95), k=1.1), rot=(math.pi / 2, 0, 0))
    for d in (-0.62, 0.62):
        box((x + d, B - 0.05, 1.6), (0.18, 0.3, 3.6), stone, bevel=0.03)
    box((x, B - 0.1, 1.5), (1.6, 0.5, 0.2), stone, bevel=0.03); box((x, B - 0.12, 1.69), (1.4, 0.42, 0.09), snow, bevel=0.04)
    for z in (2.5, 3.3, 4.1):
        box((x, B - 0.06, z), (1.1, 0.06, 0.05), iron, bevel=0)
    box((x, B - 0.06, 1.7), (0.05, 0.06, 3.7), iron, bevel=0); lamp((x, B - 0.7, 3.2), 70, (0.5, 0.72, 1), 'steady', 1.2, 'AREA', to=(x * 0.7, 0, 0))
    mark('snow', (x - 0.55, B - 0.05, 1.8), (x + 0.55, B - 0.05, 1.8), (x + 0.55, B - 0.05, 5.4), (x - 0.55, B - 0.05, 5.4), color=[0.5, 0.72, 1.0])
# ---- the seat: raw stone, antlers of iron, furs over it, plain banners beside
for i, (w, d) in enumerate(((5.0, 2.4), (4.0, 1.9), (3.0, 1.5))):
    box((0, 5.3 + 0.15 * i, 0.22 * i), (w, d, 0.22), stone, bevel=0.05)
box((0, 5.7, 0.66), (1.5, 1.0, 0.6), stone, bevel=0.09); box((0, 6.1, 0.66), (1.7, 0.35, 2.6), stone, bevel=0.12)
for k in (-1, 1):
    box((k * 0.82, 5.65, 0.66), (0.28, 1.05, 1.05), stone, bevel=0.07)
    pts = [(k * 0.55, 6.0, 3.1), (k * 1.0, 5.95, 3.6), (k * 1.6, 5.9, 3.9), (k * 2.0, 5.85, 4.6)]; pipe(pts, 0.07, iron)
    for p, q in (((k * 1.0, 5.95, 3.6), (k * 0.9, 5.9, 4.3)), ((k * 1.6, 5.9, 3.9), (k * 1.45, 5.85, 4.7)), ((k * 1.75, 5.9, 4.15), (k * 2.35, 5.85, 4.3))):
        pipe([p, q], 0.045, iron)
    box((k * 5.42, B - 0.12, 1.9), (1.5, 0.07, 3.9), grey, bevel=0.01); pipe([(k * 4.55, B - 0.2, 5.85), (k * 6.3, B - 0.2, 5.85)], 0.05, iron)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.87, radius2=0.87, depth=0.07, location=(k * 5.42, B - 0.12, 1.62), rotation=(math.pi / 2, math.pi, 0)); bpy.context.object.data.materials.append(grey)
    candles((k * 2.9, 5.0, 0), 1.5, 6, 0.36)
box((0, 5.45, 1.24), (1.35, 1.0, 0.12), fur, bevel=0.05); box((0, 5.0, 0.95), (1.3, 0.14, 0.45), fur, bevel=0.05)
# ---- the lord's wolf, asleep by the end of the fire
box((-4.75, 4.3, 0), (2.9, 1.9, 0.05), plain((0.085, 0.014, 0.014), 0.95), turn=0.12, bevel=0.02)
with placed((-4.75, 4.35, 0.04), (0, 0, 0.12), 1.35):
    wolf()
mark('nap', (-4.75, 4.35, 0.04), (-4.75, 4.35, 1.05), (-3.7, 4.35, 0.04)); lamp((-5.6, 3.0, 1.9), 30, (1, 0.7, 0.42), 'live', 0.4)
# ---- the floor: a runner of wool with a border of iron, a star of eight points let into the stone
box((0, -0.6, 0.0), (11.4, 7.6, 0.03), grey, bevel=0.01)
for w, h in ((11.1, 7.3), (10.8, 7.0)):
    pipe([(-w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 - h / 2, 0.035)], 0.02, plain((0.55, 0.58, 0.64), 0.35, 1))
silver = plain((0.55, 0.58, 0.64), 0.35, 1)
# a braid of two strands woven between the lines, and a fringe at both ends
wool = [tex('quatrefoil_jacquard_fabric', 0.4, c, rough=1) for c in ((0.34, 0.38, 0.46), (0.05, 0.1, 0.24))]
for k in (0, 1):
    wave = lambda u: 0.13 * math.sin(u * math.pi * 2 / 0.9 + k * math.pi)
    for e in (-1, 1):
        pipe([(-4.95 + i * 0.075, -0.6 + e * 3.12 + wave(i * 0.075), 0.03) for i in range(133)], 0.032, wool[k])
        pipe([(e * 5.05 + wave(i * 0.075), -3.6 + i * 0.075, 0.03) for i in range(81)], 0.032, wool[k])
for e in (-1, 1):
    for i in range(76):
        y = -4.35 + i * 0.1
        pipe([(e * 5.68, y, 0.02), (e * r.uniform(5.86, 5.95), y + r.uniform(-0.03, 0.03), 0.012)], 0.014, wool[0])
ring((0, -0.6, 0.035), 2.9, 0.035, silver); ring((0, -0.6, 0.035), 1.0, 0.03, silver)
for i in range(8):
    a, n = i * math.pi / 4, 2.75 if i % 2 == 0 else 2.0
    f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) - 0.6 + w * math.cos(a), 0.035)
    pipe([f(1.05, 0.28), f(n, 0), f(1.05, -0.28)], 0.022, silver)
for x, y, t in ((-8.4, 5.3, 0.4), (8.5, 5.2, -0.4)):
    model('wine_barrel_01', (x, y, 0), t, 1.4, tint=(0.6, 0.5, 0.45)); model('wine_barrel_01', (x * 1.12, y - 1.0, 0), t + 1, 1.3, tint=(0.6, 0.5, 0.45))
model('wooden_axe', (6.4, -6.0, 0.08), 0.6, 1.4, tilt=(math.pi / 2, 0)); model('antique_estoc', (0, 4.95, 1.0), 0, 1.9, tilt=(-0.35, 0))
for i in range(9):  # snow blown in by the walls
    k = r.choice((-1, 1)); o = ball((k * r.uniform(9.6, 10.1), r.uniform(-7, 5), 0), r.uniform(0.4, 0.8), snow, 0.22)
# ---- coats of arms of houses that never were
TINT = {'blue': (0.02, 0.06, 0.2), 'red': (0.24, 0.02, 0.02), 'green': (0.02, 0.11, 0.05), 'black': (0.012, 0.013, 0.016), 'white': (0.62, 0.64, 0.68), 'gold': (0.62, 0.38, 0.09), 'violet': (0.1, 0.03, 0.18)}
paint = lambda c: plain(TINT[c], 0.42, 0.75 if c == 'gold' else 0.1)
half = [(0.5, 1.2), (0.5, 0.66), (0.46, 0.42), (0.36, 0.22), (0.2, 0.07), (0, 0)]
SHIELD = [(-x, z) for x, z in half[::-1]][1:][::-1]; SHIELD = [(x, z) for x, z in half] + [(-x, z) for x, z in half[-2::-1]]


def charge(kind, m):
    """what a shield shows, inside -0.4..0.4 by 0.1..1.1"""
    y, t = -0.05, 0.035
    if kind == 'pine':
        for z, w, h in ((0.78, 0.17, 0.3), (0.56, 0.24, 0.34), (0.34, 0.31, 0.38)):
            plate([(-w, z), (w, z), (0, z + h)], t, m, y)
        plate([(-0.045, 0.2), (0.045, 0.2), (0.045, 0.36), (-0.045, 0.36)], t, m, y)
    elif kind == 'peaks':
        plate([(-0.4, 0.38), (0.4, 0.38), (0.24, 0.66), (0.15, 0.56), (-0.05, 0.96), (-0.22, 0.62), (-0.29, 0.7)], t, m, y); ball((0.24, y - 0.02, 0.95), 0.075, m, 1)
    elif kind == 'tower':
        plate([(-0.2, 0.25), (0.2, 0.25), (0.17, 0.78), (0.25, 0.84), (0.25, 1.02), (0.13, 1.02), (0.13, 0.93), (0.06, 0.93), (0.06, 1.02), (-0.06, 1.02), (-0.06, 0.93), (-0.13, 0.93), (-0.13, 1.02), (-0.25, 1.02), (-0.25, 0.84), (-0.17, 0.78)], t, m, y)
        plate([(-0.06, 0.25), (0.06, 0.25), (0.06, 0.42), (0, 0.5), (-0.06, 0.42)], t + 0.012, paint('black'), y)
    elif kind == 'axes':
        for k in (-1, 1):
            pipe([(k * 0.3, y - 0.03 - 0.02 * k, 0.25), (-k * 0.27, y - 0.03 - 0.02 * k, 1.03)], 0.024, m)
            plate([(-k * 0.16, 0.83), (-k * 0.25, 0.97), (-k * 0.41, 0.93), (-k * 0.4, 0.72), (-k * 0.31, 0.68)][::k], t + 0.03, m, y)
    elif kind == 'flake':
        for i in range(6):
            a = math.pi / 2 + i * math.pi / 3; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), y - 0.02, 0.66 + u * math.sin(a) + w * math.cos(a)); pipe([f(0, 0), f(0.34, 0)], 0.022, m)
            for u in (0.17, 0.26):
                pipe([f(u + 0.07, 0.085), f(u, 0), f(u + 0.07, -0.085)], 0.017, m)
    elif kind == 'key':
        ring((0, y - 0.02, 0.92), 0.12, 0.03, m, rot=(math.pi / 2, 0, 0)); pipe([(0, y - 0.02, 0.8), (0, y - 0.02, 0.26)], 0.03, m)
        for z in (0.29, 0.41):
            plate([(0, z), (0.17, z), (0.17, z + 0.07), (0, z + 0.07)], t, m, y)
    else:  # a hammer over an anvil
        plate([(-0.32, 0.6), (0.2, 0.6), (0.36, 0.55), (0.2, 0.47), (0.08, 0.45), (0.07, 0.36), (0.18, 0.28), (-0.18, 0.28), (-0.07, 0.36), (-0.08, 0.45), (-0.32, 0.47)], t, m, y)
        pipe([(-0.24, y - 0.02, 0.72), (0.12, y - 0.02, 0.92)], 0.022, m); plate([(0.04, 0.98), (0.12, 0.8), (0.24, 0.86), (0.16, 1.04)], t + 0.02, m, y)


def arms(at, turn, high, field, second, kind, mark_, split='none', crossed=False):
    with placed(at, (0.06, 0, turn), high / 1.2):
        if crossed:
            for k in (-1, 1):
                with placed((-k * 0.62, 0.0, -0.12), (0, k * 0.72, 0)):
                    pipe([(0, 0.03, 0), (0, 0.03, 1.75)], 0.02, plain((0.55, 0.58, 0.64), 0.3, 1)); pipe([(-0.13, 0.03, 0.3), (0.13, 0.03, 0.3)], 0.024, paint('gold')); ball((0, 0.03, -0.02), 0.045, paint('gold'))
        plate(SHIELD, 0.05, paint(field))
        if split == 'pale':
            plate([(x, z) for x, z in SHIELD if x >= 0] + [(0, 1.2)], 0.056, paint(second))
        elif split == 'chief':
            plate([(-0.5, 0.8), (0.5, 0.8), (0.5, 1.2), (-0.5, 1.2)], 0.056, paint(second))
        elif split == 'bend':
            plate([(-0.5, 1.2), (-0.5, 0.98), (0.3, 0.16), (0.42, 0.33), (-0.28, 1.2)][::-1], 0.056, paint(second))
        pipe([(x, -0.03, z) for x, z in SHIELD] + [(0.5, -0.03, 1.2), (0.5, -0.03, 1.1)], 0.032, plain((0.4, 0.42, 0.47), 0.32, 1))
        charge(kind, paint(mark_))


arms((-5.42, B - 0.2, 1.75), 0, 1.75, 'blue', 'white', 'pine', 'white', crossed=True); arms((5.42, B - 0.2, 1.75), 0, 1.75, 'red', 'black', 'tower', 'gold', crossed=True)
arms((-2.05, B - 0.1, 1.95), 0, 1.35, 'green', 'black', 'peaks', 'white', 'pale'); arms((2.05, B - 0.1, 1.95), 0, 1.35, 'black', 'violet', 'axes', 'gold', 'pale')
for k, row in ((-1, ('flake', 'key', 'anvil', 'pine')), (1, ('anvil', 'peaks', 'flake', 'key'))):
    for i, (y, kind) in enumerate(zip((5.0, 1.4, -2.2, -5.8), row)):  # on the posts, turned to who sits at the table
        a, b, m = (('violet', 'black', 'white'), ('red', 'white', 'gold'), ('green', 'gold', 'white'), ('blue', 'black', 'gold'))[(i + (k > 0) * 2) % 4]
        arms((k * 8.56, y - 0.22, 1.35), -k * 0.75, 1.25, a, b, kind, m, ('none', 'chief', 'pale', 'none')[i])
        if y < 5:
            lamp((k * 7.2, y - 1.4, 2.7), 16, (1, 0.72, 0.5), 'live', 0.3)
lamp((-4.6, 3.6, 3.2), 55, (1, 0.85, 0.7), 'steady', 0.5, 'SPOT', to=(-4.4, B, 2.4), spread=1.1); lamp((4.6, 3.6, 3.2), 55, (1, 0.85, 0.7), 'steady', 0.5, 'SPOT', to=(4.4, B, 2.4), spread=1.1)
lamp((0, 3.4, 5.4), 210, (0.8, 0.88, 1), 'steady', 1.4, 'AREA', to=(0, 5.9, 1.4)); lamp((0, -3, 9), 330, (0.66, 0.78, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-7, 12, 11), 1.3, (0.6, 0.76, 1), 'steady', 0.05, 'SUN', to=(1, -1, 0))
save('winterhold', '/w/rooms')
