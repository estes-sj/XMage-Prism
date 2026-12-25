"""A mage's sanctum above the clouds: five crystals in five colors around a star in the floor, rings that turn, stars behind."""
import random
from kit import *
reset()
world((0.05, 0.045, 0.14), 0.7)
r = random.Random(33)
floor, pale = tex('marble_tiles', 0.22, (0.17, 0.16, 0.24), 0.22), tex('marble_01', 0.4, (0.5, 0.48, 0.6), 0.35)
dark, wood = tex('rock_wall_10', 0.35, (0.2, 0.18, 0.28), bump=1.5), tex('dark_wood', 0.5, (0.3, 0.2, 0.2))
gold = plain((0.85, 0.6, 0.25), 0.24, 1)
night = plain((0.004, 0.004, 0.02), 1)
box((0, 24, -14), (90, 0.2, 60), night, bevel=0)
for i in range(420):
    k = r.random() ** 3; ball((r.uniform(-26, 26), 23.5, r.uniform(-9, 22)), 0.035 + 0.07 * k, plain((0, 0, 0), 1, glow=(0.75, 0.82, 1), k=round(2 + 6 * k)))
for i in range(46):  # clouds far below
    o = ball((r.uniform(-24, 24), r.uniform(4, 21), r.uniform(-11, -7)), r.uniform(2, 4.4), plain((0.3, 0.26, 0.5), 1), 0.4)
tube((0, -0.4, -0.5), 9.4, 0.5, floor, n=96, bevel=0.08); tube((0, -0.4, -1.4), 7.5, 0.95, dark, top=9.2, n=24); tube((0, -0.4, -6), 1.2, 4.7, dark, top=7.6, n=14)
ring((0, -0.4, 0.0), 9.2, 0.07, gold)
COL = [('white', (1, 0.86, 0.55)), ('blue', (0.12, 0.42, 1)), ('black', (0.5, 0.16, 0.9)), ('red', (1, 0.2, 0.06)), ('green', (0.16, 0.85, 0.25))]
spots = [(-3.6, 5.9), (3.6, 5.9), (8.0, 1.2), (-8.0, 1.2), (0, 7.0)]
order = [0, 1, 2, 4, 3]
for (x, y), n in zip(spots, order):
    c = COL[n][1]; k = 1.25 if x == 0 else 1.0
    tube((x, y, 0), 0.85, 0.22, pale, n=8, bevel=0.03); tube((x, y, 0.22), 0.55, 0.75, pale, n=8, top=0.4, bevel=0.03); ring((x, y, 0.98), 0.42, 0.05, gold)
    stone = plain(tuple(v * 0.5 for v in c), 0.08, glow=c, k=1.5)
    tube((x, y, 1.25), 0.05, 0.85 * k, stone, top=0.42 * k, n=6, group='live'); tube((x, y, 1.25 + 0.85 * k), 0.42 * k, 1.25 * k, stone, top=0.0, n=6, group='live')
    for i in range(3):
        a = i * 2.1 + x; tube((x + 0.75 * math.cos(a), y + 0.75 * math.sin(a), 1.7 + 0.3 * i), 0.04, 0.3, stone, top=0.1, n=6, group='live')
    ring((x, y, 2.0), 0.78 * k, 0.025, gold, rot=(0.5, 0.3 * (1 if x > 0 else -1), 0)); ring((x, y, 2.0), 0.92 * k, 0.02, gold, rot=(-0.6, 0.5, 0))
    lamp((x * 0.93, y - 0.9, 2.1), 165, c, 'live', 0.35)
    mark('pulse', (x - 1.5, y, 0.6), (x + 1.5, y, 0.6), (x + 1.5, y, 3.8), (x - 1.5, y, 3.8), color=[0.5 * v for v in c], speed=0.4 + 0.07 * n)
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
    for k in (-1, 1):
        box((x + k * 0.2 * math.cos(t), y + k * 0.2 * math.sin(t), z), (0.42, 0.56, 0.05), plain(c, 0.6), turn=t, tilt=(0.25, k * -0.3), bevel=0.01); box((x + k * 0.19 * math.cos(t), y + k * 0.19 * math.sin(t), z + 0.05), (0.38, 0.5, 0.05), plain((0.75, 0.68, 0.52), 0.8), turn=t, tilt=(0.25, k * -0.3), bevel=0.01)
# ---- the star in the floor: five lines between five colored points
ring((0, -0.6, 0.0), 3.6, 0.05, gold); ring((0, -0.6, 0.0), 3.3, 0.018, gold)
p = [(3.3 * math.cos(math.pi / 2 + i * 2 * math.pi / 5), 3.3 * math.sin(math.pi / 2 + i * 2 * math.pi / 5) - 0.6, 0.0) for i in range(5)]
for i in range(5):
    pipe([p[i], p[(i + 2) % 5]], 0.022, gold); c = COL[[0, 4, 3, 2, 1][i]][1]
    tube((p[i][0], p[i][1], -0.02), 0.3, 0.035, plain(tuple(v * 0.3 for v in c), 0.3, glow=c, k=0.7), group='live'); ring(p[i], 0.33, 0.035, gold)
for i in range(60):
    a = i * math.pi / 30; f = lambda u: (u * math.cos(a), u * math.sin(a) - 0.4, 0.0); pipe([f(8.5), f(8.95 if i % 5 else 8.2)], 0.018, gold)
for x, y in ((-5.9, -5.9), (5.9, -5.9)):
    candles((x, y, 0), 1.4, 5, 0.32, gold, color=(0.5, 0.7, 1))
lamp((0, -3, 10), 330, (0.72, 0.7, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-8, 14, 12), 1.2, (0.7, 0.72, 1), 'steady', 0.05, 'SUN', to=(1, 0, 0))
save('sanctum', '/w/rooms')
