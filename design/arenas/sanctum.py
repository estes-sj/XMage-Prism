"""A mage's sanctum above the clouds: five crystals in five colors around the paths of five moons in the floor, rings that turn, stars behind."""
import random
from kit import *
reset()
world((0.05, 0.045, 0.14), 0.7)
r = random.Random(33)
floor, pale = tex('marble_tiles', 0.22, (0.17, 0.16, 0.24), 0.22), tex('marble_01', 0.4, (0.5, 0.48, 0.6), 0.35)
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
tube((0, -0.4, -0.5), 9.4, 0.5, floor, n=96, bevel=0.08); tube((0, -0.4, -1.4), 7.5, 0.95, dark, top=9.2, n=24); tube((0, -0.4, -6), 1.2, 4.7, dark, top=7.6, n=14)
ring((0, -0.4, 0.0), 9.2, 0.07, gold)
COL = [('white', (1, 0.86, 0.55)), ('blue', (0.12, 0.42, 1)), ('black', (0.5, 0.16, 0.9)), ('red', (1, 0.2, 0.06)), ('green', (0.16, 0.85, 0.25))]
spots = [(-3.6, 5.9), (3.6, 5.9), (8.0, 1.2), (-8.0, 1.2), (0, 7.0)]
order = [0, 1, 2, 4, 3]
for (x, y), n in zip(spots, order):
    c = COL[n][1]; k = 1.25 if x == 0 else 1.0
    tube((x, y, 0), 0.85, 0.22, pale, n=8, bevel=0.03); tube((x, y, 0.22), 0.55, 0.75, pale, n=8, top=0.4, bevel=0.03); ring((x, y, 0.98), 0.42, 0.05, gold)
    stone, edge = cut(c), plain((0, 0, 0), 1, glow=tuple(0.2 + 0.7 * v for v in c), k=0.26)
    gem((x, y, 1.2), 0.42 * k, 0.75 * k, 1.35 * k, stone, edge, group='live')
    for i in range(5):  # smaller ones that grew at its foot
        a = i * 1.26 + x; gem((x + 0.2 * math.cos(a), y + 0.2 * math.sin(a), 0.95), 0.1 + 0.03 * (i % 2), 0.12, 0.4 + 0.16 * (i % 3), stone, edge, (-0.6 * math.sin(a), 0.6 * math.cos(a), 0), 'live')
    for i in range(3):
        a = i * 2.1 + x; gem((x + 0.8 * math.cos(a), y + 0.8 * math.sin(a), 1.7 + 0.3 * i), 0.09, 0.14, 0.24, stone, edge, group='live')
    ring((x, y, 2.0), 0.78 * k, 0.025, gold, rot=(0.5, 0.3 * (1 if x > 0 else -1), 0)); ring((x, y, 2.0), 0.92 * k, 0.02, gold, rot=(-0.6, 0.5, 0))
    lamp((x * 0.93, y - 0.9, 2.1), 165, c, 'live', 0.35)
    if WHOLE:  # walked around, the rings and the small stones circle the crystal: middle, axis, from how far to how far out
        for a, b, v in ((0.73, 0.83, 0.5), (0.87, 0.97, -0.36)):
            mark('turn', (x, y, 2.0), (x, y, 3.0), (x + a * k, y, 2.0), (x + b * k, y, 2.0), speed=v)
        for i in range(3):
            a = i * 2.1 + x; q = (x + 0.8 * math.cos(a), y + 0.8 * math.sin(a), 1.88 + 0.3 * i); mark('turn', (x, y, q[2]), (x, y, q[2] + 1), q, (q[0], q[1], q[2] + 0.3), speed=0.22, thing=1)
    mark('crystal', (x - 1.5, y, 0.6), (x + 1.5, y, 0.6), (x + 1.5, y, 3.8), (x - 1.5, y, 3.8), color=[0.5 * v for v in c], speed=n)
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


# ---- pillars that stand free, broken arches between them
for k in (-1, 1):
    for x, y, h in ((6.3, 4.6, 4.6), (9.0, 3.5, 3.4), (9.3, -3.4, 1.7)):
        tube((k * x, y, 0), 0.42, 0.25, pale, n=32, bevel=0.03); tube((k * x, y, 0.25), 0.3, h, pale, top=0.26, n=20); box((k * x, y, h + 0.25), (0.8, 0.8, 0.22), pale, bevel=0.04); ring((k * x, y, h * 0.55), 0.3, 0.035, gold)
    for i in range(6):  # stones that float
        o = ball((k * r.uniform(10.2, 13), r.uniform(-4, 9), r.uniform(-0.8, 4.6)), r.uniform(0.25, 0.75), dark, 0.75); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.5; d.texture, d.strength, d.texture_coords = t, 0.7, 'GLOBAL'
# ---- the study: shelves, a desk with glass, books in the air
model('wooden_bookshelf_worn', (-6.9, 6.6, 0), 0.55, 2.7, tint=(0.6, 0.45, 0.5)); model('wooden_bookshelf_worn', (6.9, 6.6, 0), -0.55, 2.7, tint=(0.6, 0.45, 0.5))
for k in (-1, 1):  # books on the shelves
    for z in (0.35, 0.85, 1.35, 1.85):
        for i in range(7):
            a = 0.55 * -k; d = -0.45 + i * 0.15; box((k * 6.9 + d * math.cos(a), 6.55 + d * math.sin(a), z), (0.1, 0.3, r.uniform(0.28, 0.4)), plain(r.choice([(0.3, 0.05, 0.08), (0.05, 0.1, 0.3), (0.06, 0.2, 0.14), (0.3, 0.2, 0.06)]), 0.6), turn=a, bevel=0.01)
model('wooden_table_02', (-7.9, -2.4, 0), 1.35, width=2.0, tint=(0.5, 0.38, 0.4)); model('chemistry_set', (-7.9, -2.4, 0.95), 1.35, width=1.3); model('book_encyclopedia_set_01', (-7.7, -3.6, 0), 0.4, width=0.9)
model('ArmChair_01', (8.0, -1.9, 0), -2.0, 1.5, tint=(0.4, 0.3, 0.6)); model('book_encyclopedia_set_01', (8.3, -3.4, 0), 2.0, width=0.9)
for x, y, z, t in ((-5.9, 3.6, 2.2, 0.3), (-6.7, 0.2, 2.5, 1.0), (6.5, 3.2, 2.5, -0.4), (6.9, -0.4, 2.1, -1.2), (-1.9, 6.4, 3.3, 0.4), (1.8, 6.5, 3.6, -0.3)):
    c = r.choice([(0.3, 0.04, 0.07), (0.05, 0.09, 0.3), (0.05, 0.2, 0.12)])
    book((x, y, z), t * 0.5, 0.75, 1.15, c); lamp((x, y - 0.5, z + 0.7), 9, (1, 0.8, 0.5), 'steady', 0.2)  # open toward the table, in a little light of its own
# ---- the paths of five colored moons in the floor, around a crescent
Y = -0.6
for q in (3.6, 2.95, 2.3, 1.65):
    ring((0, Y, 0.0), q, 0.05 if q > 3.5 else 0.022, gold)
for q, a, n in ((3.6, 2.55, 0), (2.95, 0.5, 1), (2.3, 3.75, 2), (2.95, 5.05, 3), (3.6, 5.85, 4)):
    x, y, c = q * math.cos(a), q * math.sin(a) + Y, COL[n][1]
    ball((x, y, -0.02), 0.27, cut(c, 0.8), 0.45, 'live'); ring((x, y, 0), 0.3, 0.035, gold); ring((x, y, 0), 0.42, 0.014, gold)
arc = lambda q, ox, a0, a1: [(ox + q * math.cos(a), q * math.sin(a) + Y, 0.0) for a in np.linspace(a0, a1, 40)]
pipe(arc(1.0, 0.0, 0.72, 2 * math.pi - 0.72), 0.04, gold); pipe(arc(0.76, 0.27, 1.06, 2 * math.pi - 1.06), 0.04, gold)
for i in range(48):
    a = i * math.pi / 24; f = lambda u: (u * math.cos(a), u * math.sin(a) + Y, 0.0); pipe([f(3.32), f(3.52 if i % 4 else 3.2)], 0.014, gold)
for i in range(60):
    a = i * math.pi / 30; f = lambda u: (u * math.cos(a), u * math.sin(a) - 0.4, 0.0); pipe([f(8.5), f(8.95 if i % 5 else 8.2)], 0.018, gold)
for x, y in ((-5.9, -5.9), (5.9, -5.9)):
    candles((x, y, 0), 1.4, 5, 0.32, gold, color=(0.5, 0.7, 1))
lamp((0, -3, 10), 330, (0.72, 0.7, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-8, 14, 12), 1.2, (0.7, 0.72, 1), 'steady', 0.05, 'SUN', to=(1, 0, 0))
save('sanctum', '/w/rooms')
