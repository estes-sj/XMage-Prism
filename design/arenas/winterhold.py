"""A lord's hall in the far north: long fires in the floor, a stone seat under the beams, snow behind the windows."""
import random
from kit import *
from heraldry import arms  # after kit, which has a name like it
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
    y0 = -4.1 if k < 0 else -0.3  # the right one is short and makes room for a table
    box((k * 7.45, (y0 + 2.9) / 2, 0), (1.15, 3.2 - y0 + 0.2, 0.42), stone, bevel=0.08); embers(k * 7.45 - 0.42, y0, k * 7.45 + 0.42, 2.9, 0.44, size=0.13, seed=k + 3)
    for i in range(15):
        y = -3.9 + i * 0.47
        if y < y0:
            continue
        pipe([(k * 7.45 - 0.3, y, 0.5), (k * 7.45 + 0.3, y + r.uniform(-0.35, 0.35), 0.62)], 0.085, dark)
        if i % 2 == 0:
            mark('fire', (k * 7.45 - 0.4, y, 0.44), (k * 7.45 + 0.4, y, 0.44), (k * 7.45, y, 1.35 + 0.35 * r.random()))
    for y in (-3.2, -0.6, 2.0) if k < 0 else (0.2, 2.2):
        lamp((k * 7.3, y, 1.2), 135, (1, 0.46, 0.16), 'live', 0.4)
    # benches with furs
    model('painted_wooden_bench', (k * 9.4, 0.4, 0), k * -math.pi / 2, width=2.2, tint=(0.4, 0.33, 0.28)); model('painted_wooden_bench', (k * 9.4, -3.4, 0), k * -math.pi / 2, width=2.2, tint=(0.4, 0.33, 0.28))
_dusk, _far, _near = night(1.7, 5.6, (0.17, 0.26, 0.42), (0.012, 0.025, 0.07)), plain((0, 0, 0), 1, glow=(0.035, 0.06, 0.11), k=1.0), plain((0, 0, 0), 1, glow=(0.012, 0.022, 0.04), k=1.0)
for x in (-7.1, -3.75, 3.75, 7.1):  # tall windows: dusk over the mountains, firs in the snow
    plate([(x - 0.55, 1.7), (x - 0.55, 2.9 + 0.3 * math.sin(x)), (x - 0.25, 3.35 + 0.2 * math.sin(x * 3)), (x + 0.05, 2.95), (x + 0.3, 3.2 - 0.2 * math.sin(x)), (x + 0.55, 2.8), (x + 0.55, 1.7)][::-1], 0.004, _far, B - 0.042)
    for i in range(4):
        fx, fh = x - 0.45 + 0.3 * i, 0.75 + 0.3 * abs(math.sin(x * 5 + i * 2)); plate([(fx - 0.2, 1.75), (fx - 0.06, 1.75 + fh * 0.45), (fx - 0.12, 1.75 + fh * 0.45), (fx, 1.75 + fh), (fx + 0.12, 1.75 + fh * 0.45), (fx + 0.06, 1.75 + fh * 0.45), (fx + 0.2, 1.75)][::-1], 0.004, _near, B - 0.048)
    box((x, B + 0.02, 1.7), (1.1, 0.12, 3.4), _dusk, bevel=0); tube((x, B + 0.03, 5.1), 0.55, 0.12, _dusk, rot=(math.pi / 2, 0, 0))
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
# ---- the war table: a map of the north with the lord's stones on it, a candle, a knife, mead that went cold
tx, ty = 7.35, -3.0
box((tx, ty, 0.84), (1.35, 3.1, 0.1), wood, bevel=0.03)
for v in (-1.1, 1.1):
    box((tx, ty + v, 0), (0.95, 0.16, 0.1), wood, bevel=0.02); box((tx, ty + v, 0.76), (1.15, 0.16, 0.1), wood, bevel=0.02)
    for u in (-0.3, 0.3):
        pipe([(tx + u * 1.4, ty + v, 0.08), (tx - u * 0.8, ty + v, 0.78)], 0.06, wood)
pipe([(tx, ty - 1.1, 0.36), (tx, ty + 1.1, 0.36)], 0.05, wood)
paper, ink = plain((0.5, 0.39, 0.24), 0.85), plain((0.1, 0.05, 0.03), 0.9)
box((tx - 0.02, ty - 0.1, 0.942), (1.0, 1.75, 0.008), paper, turn=0.05, bevel=0); tube((tx - 0.02, ty + 0.82, 0.975), 0.04, 1.02, paper, rot=(0, math.pi / 2, 0.05), n=14)
for i in range(4):  # coasts and roads
    pipe(smooth([(tx - 0.42 + 0.21 * j, ty - 0.75 + i * 0.4 + 0.13 * math.sin(j * 1.9 + i * 2), 0.952) for j in range(5)], 4), 0.005, ink)
for i in range(7):  # mountains
    x, y = tx - 0.3 + 0.1 * i, ty + 0.35 + 0.1 * math.sin(i * 2.4); pipe([(x - 0.05, y, 0.952), (x, y + 0.09, 0.952), (x + 0.05, y, 0.952)], 0.006, ink)
for i, (u, v) in enumerate(((-0.25, -0.5), (-0.1, -0.62), (0.05, -0.45), (0.3, 0.1), (0.22, 0.28), (-0.3, 0.2))):  # his men and the others
    m = plain((0.05, 0.12, 0.3), 0.5) if i < 3 else plain((0.35, 0.04, 0.03), 0.5); tube((tx + u, ty + v, 0.95), 0.042, 0.1, m, top=0.02, n=12); ball((tx + u, ty + v, 1.07), 0.028, m)
model('antique_estoc', (tx + 0.42, ty - 0.75, 0.975), 0.35, 0.85, tilt=(math.pi / 2, 0)); model('brass_goblets', (tx - 0.4, ty - 1.2, 0.94), 0.6, width=0.42); model('jug_01', (tx + 0.36, ty + 1.12, 0.94), 0.4, 0.34)
model('wooden_candlestick', (tx - 0.45, ty + 1.15, 0.94), 0, 0.2); tube((tx - 0.45, ty + 1.15, 1.1), 0.035, 0.2, plain((0.8, 0.7, 0.52), 0.6), n=14); candle((tx - 0.45, ty + 1.15, 1.31), 34, 0.17)
model('wooden_stool_01', (tx - 1.15, ty + 0.35, 0), 0.4, 0.62, tint=(0.6, 0.48, 0.4)); model('wooden_stool_01', (tx - 1.05, ty - 0.95, 0), 1.4, 0.62, tint=(0.6, 0.48, 0.4))
# ---- the floor: a runner of wool with a border of iron, a star of eight points in its middle
box((0, -0.6, 0.0), (11.4, 7.6, 0.03), tex('quatrefoil_jacquard_fabric', 0.4, (0.11, 0.19, 0.4), rough=1), bevel=0.01)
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
# the star of the house, woven in: every ray has a light and a dark side, long rays over short ones, in a band of lozenges
light, dim, deep, amber = (plain(c, 1) for c in ((0.46, 0.43, 0.38), (0.17, 0.17, 0.2), (0.035, 0.05, 0.1), (0.5, 0.27, 0.08)))
def patch(points, mat, z):  # a flat piece of wool
    g = bpy.data.meshes.new('wool'); g.from_pydata([(x, y - 0.6, z) for x, y in points], [], [tuple(range(len(points)))]); g.materials.append(mat)
    o = bpy.data.objects.new('wool', g); bpy.context.scene.collection.objects.link(o)
polar = lambda q, a: (q * math.cos(a), q * math.sin(a))
patch([polar(3.05, i * math.pi / 48) for i in range(96)], deep, 0.032)
for long, wide, turn, z, m in ((1.75, 0.5, math.pi / 8, 0.0335, (amber, dim)), (2.0, 0.55, math.pi / 4, 0.035, (light, dim)), (2.72, 0.66, 0, 0.0365, (light, dim))):
    for i in range(4 if turn != math.pi / 8 else 8):
        a = turn + i * (math.pi / 2 if turn != math.pi / 8 else math.pi / 4); h = math.pi / (4 if turn != math.pi / 8 else 8)
        for k in (-1, 1):
            patch([(0, 0), polar(long, a), polar(wide, a + k * h)][::k], m[k > 0], z)
for i in range(32):
    a = i * math.pi / 16; patch([polar(2.78, a), polar(2.9, a - 0.05), polar(3.02, a), polar(2.9, a + 0.05)], amber if i % 2 else light, 0.034)
ring((0, -0.6, 0.032), 3.08, 0.02, plain((0.46, 0.43, 0.38), 1)); ring((0, -0.6, 0.032), 2.74, 0.012, plain((0.46, 0.43, 0.38), 1))
for x, y, t in ((-8.4, 5.3, 0.4), (8.5, 5.2, -0.4)):
    model('wine_barrel_01', (x, y, 0), t, 1.4, tint=(0.6, 0.5, 0.45)); model('wine_barrel_01', (x * 1.12, y - 1.0, 0), t + 1, 1.3, tint=(0.6, 0.5, 0.45))
model('wooden_axe', (6.4, -6.0, 0.08), 0.6, 1.4, tilt=(math.pi / 2, 0)); model('antique_estoc', (0, 4.95, 1.0), 0, 1.9, tilt=(-0.35, 0))
for i in range(9):  # snow blown in by the walls
    k = r.choice((-1, 1)); drift((k * r.uniform(9.6, 10.1), r.uniform(-7, 5), 0), r.uniform(0.6, 1.2), r.uniform(0.4, 0.7), r.uniform(0.15, 0.3), snow, k * 1.5)
# ---- coats of arms of houses that never were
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
for m in (light, dim, deep, amber): m['aged'] = True  # wool this thin is all edge to `age`
age(0.5, 0.6)
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('monastery_stone_floor', 0.22)
save('winterhold', '/w/rooms')
