"""A lord's hall in the far north: long fires in the floor, a stone seat under the beams, snow behind the windows."""
import random
from kit import *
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
    for y in (3.2, -0.4, -4.0):
        model('kite_shield', (k * 10.0, y, 1.6), k * -math.pi / 2, 1.5, tint=(0.6, 0.65, 0.75))
    # fires in long stone troughs
    box((k * 7.45, -0.6, 0), (1.15, 7.4, 0.42), stone, bevel=0.08); box((k * 7.45, -0.6, 0.36), (0.8, 7.0, 0.1), lava(), group='live', bevel=0)
    for i in range(15):
        y = -3.9 + i * 0.47; pipe([(k * 7.45 - 0.3, y, 0.5), (k * 7.45 + 0.3, y + r.uniform(-0.35, 0.35), 0.62)], 0.085, dark)
        if i % 2 == 0:
            mark('flame', (k * 7.45 + r.uniform(-0.15, 0.15), y, 0.45), (k * 7.45, y, 1.25 + 0.4 * r.random()))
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
    mark('window', (x - 0.55, B - 0.05, 1.8), (x + 0.55, B - 0.05, 1.8), (x + 0.55, B - 0.05, 5.4), (x - 0.55, B - 0.05, 5.4))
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
    tube((k * 5.42, B - 0.18, 4.0), 0.42, 0.06, iron, rot=(math.pi / 2, 0, 0), n=6)
    candles((k * 2.9, 5.0, 0), 1.5, 6, 0.36)
box((0, 5.45, 1.24), (1.35, 1.0, 0.12), fur, bevel=0.05); box((0, 5.0, 0.95), (1.3, 0.14, 0.45), fur, bevel=0.05)
# ---- the floor: a runner of wool with a border of iron, a star of eight points let into the stone
box((0, -0.6, 0.0), (11.4, 7.6, 0.03), grey, bevel=0.01)
for w, h in ((11.1, 7.3), (10.8, 7.0)):
    pipe([(-w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 - h / 2, 0.035)], 0.02, plain((0.55, 0.58, 0.64), 0.35, 1))
silver = plain((0.55, 0.58, 0.64), 0.35, 1)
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
lamp((0, 3.4, 5.4), 210, (0.8, 0.88, 1), 'steady', 1.4, 'AREA', to=(0, 5.9, 1.4)); lamp((0, -3, 9), 330, (0.66, 0.78, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-7, 12, 11), 1.3, (0.6, 0.76, 1), 'steady', 0.05, 'SUN', to=(1, -1, 0))
save('winterhold', '/w/rooms')
