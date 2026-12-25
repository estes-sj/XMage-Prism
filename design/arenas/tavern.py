"""An adventurers' tavern at night: a great hearth, tables pushed to the walls, casks and a bar."""
import random
from kit import *
reset()
world((0.05, 0.05, 0.08), 0.4)
r = random.Random(21)
planks, wall = tex('wood_floor_deck', 0.3, (0.42, 0.3, 0.21)), tex('rock_wall_08', 0.3, (0.44, 0.38, 0.33), bump=1.4)
wood, dark = tex('medieval_wood', 0.45, (0.42, 0.29, 0.19)), tex('dark_wood', 0.4, (0.36, 0.24, 0.16))
plaster, brick = plain((0.42, 0.33, 0.23), 0.95), tex('church_bricks_03', 0.4, (0.45, 0.34, 0.28), bump=1.4)
iron, brass, wax = plain((0.05, 0.05, 0.055), 0.45, 0.85), plain((0.7, 0.45, 0.16), 0.3, 1), plain((0.8, 0.7, 0.52), 0.6)
B = 6.3
black_ = plain((0.006, 0.005, 0.005), 0.5)
box((0, 0, -0.4), (24, 20, 0.4), planks, bevel=0)
box((0, B + 0.5, 0), (24, 1, 1.5), wall, bevel=0.02); box((0, B + 0.55, 1.5), (24, 1, 6), plaster, bevel=0)
for k in (-1, 1):
    box((k * 10.6, 0, 0), (1, 20, 1.5), wall, bevel=0.02); box((k * 10.65, 0, 1.5), (1, 20, 6), plaster, bevel=0)
for x in (-9.8, -7.0, -2.9, 2.9, 7.0, 9.8):
    box((x, B, 0), (0.36, 0.3, 7), wood, bevel=0.04)
for a, b in ((-9.8, -7.0), (-7.0, -2.9), (2.9, 7.0), (7.0, 9.8)):
    pipe([(a, B - 0.02, 2.1), (b, B - 0.02, 5.2)], 0.12, wood)
box((0, B, 1.45), (24, 0.32, 0.3), wood, bevel=0.04); box((0, B, 5.1), (24, 0.32, 0.3), wood, bevel=0.04)
for k in (-1, 1):
    for y in (4.6, 0.8, -3.0, -6.8):
        box((k * 10.1, y, 0), (0.3, 0.36, 7), wood, bevel=0.04)
    box((k * 10.1, 0, 1.45), (0.32, 20, 0.3), wood, bevel=0.04)
# ---- the hearth
box((0, B - 0.35, 0), (4.4, 1.3, 0.3), brick, bevel=0.05)
for k in (-1, 1):
    box((k * 1.75, B - 0.3, 0.2), (0.75, 1.1, 2.5), brick, bevel=0.05)
box((0, B - 0.3, 2.5), (4.5, 1.2, 0.45), wood, bevel=0.06); box((0, B - 0.1, 2.9), (3.5, 0.9, 3.5), brick, bevel=0.06); box((0, B + 0.15, 0.2), (2.8, 0.2, 2.4), plain((0.02, 0.015, 0.012), 1), bevel=0)
embers(-1.1, B - 0.75, 1.1, B - 0.05, 0.36, size=0.12)
for i in range(5):
    pipe([(-0.95 + 0.12 * i, B - 0.62 + 0.1 * i, 0.46 + 0.05 * i), (0.95 - 0.16 * i, B - 0.35 - 0.07 * i, 0.5 + 0.07 * i)], 0.1, tex('bark_brown_02', 0.9, (0.05, 0.035, 0.028)))
mark('fire', (-1.05, B - 0.7, 0.36), (1.05, B - 0.7, 0.36), (0, B - 0.7, 2.1)); lamp((0, B - 1.5, 1.1), 470, (1, 0.46, 0.15), 'live', 0.5)
model('mantel_clock_01', (0, B - 0.55, 2.95), 0, 0.75); model('bull_head', (0, B - 0.75, 4.2), 0, 1.2); model('brass_goblets', (1.3, B - 0.6, 2.95), 0.4, 0.35); model('wine_bottles_01', (-1.4, B - 0.55, 2.95), 0.4, 0.55)
model('ornate_war_hammer', (-4.9, B - 0.35, 2.4), 0, 2.1, tilt=(0, 0.5)); model('kite_shield', (4.9, B - 0.25, 2.5), 0, 1.7)
# ---- the bar at the left, with casks behind it
box((-8.3, 1.4, 0), (0.7, 5.2, 1.15), wood, bevel=0.04); box((-8.3, 1.4, 1.15), (1.0, 5.5, 0.12), dark, bevel=0.03); pipe([(-7.75, -1.1, 0.25), (-7.75, 3.9, 0.25)], 0.045, brass)
for y in (3.6, 2.2, 0.8, -0.6):
    tube((-9.5, y, 1.75), 0.62, 1.0, tex('dark_wood', 0.6, (0.45, 0.3, 0.2)), rot=(0, math.pi / 2, 0), n=32, bevel=0.03)
    for d in (-0.38, 0.38):
        ring((-9.5 + d, y, 1.75), 0.62, 0.03, iron, rot=(0, math.pi / 2, 0))
    tube((-8.95, y, 1.45), 0.05, 0.2, brass, rot=(0, math.pi / 2, 0))
box((-9.5, 1.5, 0.95), (1.1, 5.6, 0.14), wood, bevel=0.03)
for i, y in enumerate((3.5, 2.7, 1.6, 0.4, -0.7)):
    model(('jug_01', 'brass_goblets', 'wine_bottles_01', 'jug_01', 'brass_goblets')[i], (-8.3 + r.uniform(-0.15, 0.15), y, 1.27), r.random() * 6, (0.42, 0.34, 0.55, 0.4, 0.34)[i])
for y in (3.0, 1.4, -0.2):
    model('wooden_stool_01', (-7.25, y, 0), r.random(), 0.8, tint=(0.7, 0.55, 0.45))
# ---- every table its own kind, with food and mead; stools
crust, meat, cheese, foam, mead, green, leather = plain((0.38, 0.17, 0.05), 0.6), plain((0.26, 0.075, 0.025), 0.28, clear=0.4), plain((0.72, 0.43, 0.09), 0.5), plain((0.86, 0.8, 0.66), 0.8), plain((0.62, 0.27, 0.03), 0.12, clear=0.5), plain((0.07, 0.17, 0.04), 0.6), plain((0.12, 0.06, 0.03), 0.6)
barrel = tex('dark_wood', 0.6, (0.5, 0.34, 0.22))


def mug(x, y, z, full=True):
    s = r.uniform(0.95, 1.15); a = r.random() * 6
    tube((x, y, z), 0.095 * s, 0.24 * s, barrel, top=0.085 * s, n=16)
    for h in (0.03, 0.18):
        ring((x, y, z + h * s), 0.095 * s, 0.012, iron)
    ring((x + 0.13 * s * math.cos(a), y + 0.13 * s * math.sin(a), z + 0.12 * s), 0.065 * s, 0.016, barrel, rot=(math.pi / 2, 0, a))
    if full:
        ball((x, y, z + 0.245 * s), 0.09 * s, foam, 0.42); ball((x + 0.05, y - 0.03, z + 0.27 * s), 0.045 * s, foam, 0.6)


def dish(x, y, z, kind, k=1.0):
    if kind in ('fowl', 'ham', 'rolls', 'fruit', 'fish'):
        model('carved_wooden_plate', (x, y, z), r.random() * 6, width=(0.75 if kind in ('fowl', 'ham', 'fish') else 0.55) * k); z += 0.05 * k
    if kind == 'fowl':  # a roast goose
        ball((x, y, z + 0.13 * k), 0.23 * k, meat, 0.72); ball((x - 0.13 * k, y, z + 0.15 * k), 0.17 * k, meat, 0.75)
        for s in (-1, 1):
            loft([(x + 0.05 * k, y + s * 0.16 * k, z + 0.1 * k, 0.09 * k, 0.09 * k), (x + 0.22 * k, y + s * 0.17 * k, z + 0.16 * k, 0.075 * k, 0.07 * k), (x + 0.33 * k, y + s * 0.12 * k, z + 0.23 * k, 0.025 * k, 0.025 * k), (x + 0.42 * k, y + s * 0.1 * k, z + 0.27 * k, 0.03 * k, 0.03 * k)], [meat, meat, foam], 12)
        for i in range(9):
            leaf((x + 0.33 * k * math.cos(i * 0.7), y + 0.33 * k * math.sin(i * 0.7), z + 0.02), 0.13, green, r)
    elif kind == 'ham':
        loft(smooth([(x - 0.3 * k, y, z + 0.13 * k, 0.05 * k, 0.05 * k), (x - 0.2 * k, y, z + 0.15 * k, 0.17 * k, 0.15 * k), (x + 0.02 * k, y, z + 0.16 * k, 0.2 * k, 0.17 * k), (x + 0.22 * k, y, z + 0.15 * k, 0.1 * k, 0.09 * k), (x + 0.32 * k, y, z + 0.15 * k, 0.035 * k, 0.035 * k)], 4), meat, 18); pipe([(x + 0.3 * k, y, z + 0.15 * k), (x + 0.45 * k, y, z + 0.17 * k)], 0.03 * k, foam); ball((x + 0.46 * k, y, z + 0.17 * k), 0.045 * k, foam)
        for i in range(3):
            tube((x - 0.32 * k + 0.05 * i, y - 0.27 * k, z + 0.02 + 0.015 * i), 0.11 * k, 0.02, plain((0.5, 0.17, 0.12), 0.45), n=18)
    elif kind == 'rolls':
        for i in range(5):
            ball((x + 0.12 * k * math.cos(i * 1.4), y + 0.12 * k * math.sin(i * 1.4), z + 0.05 * k + 0.07 * k * (i == 4)), 0.1 * k, crust, 0.65)
    elif kind == 'loaf':
        model('wooden_cutting_board', (x, y, z), r.random(), width=0.6 * k); loft(smooth([(x - 0.24 * k, y, z + 0.09, 0.03, 0.03), (x - 0.16 * k, y, z + 0.1, 0.11 * k, 0.09 * k), (x + 0.12 * k, y, z + 0.1, 0.11 * k, 0.09 * k), (x + 0.2 * k, y, z + 0.09, 0.03, 0.03)], 4), crust, 16)
        for i in range(4):
            pipe([(x - 0.15 * k + 0.09 * i, y - 0.05, z + 0.185 * k), (x - 0.11 * k + 0.09 * i, y + 0.05, z + 0.185 * k)], 0.012, foam)
    elif kind == 'cheese':
        n = 20; a0 = 0.7; v = [(x, y)] + [(x + 0.22 * k * math.cos(a0 + i * 5.4 / n), y + 0.22 * k * math.sin(a0 + i * 5.4 / n)) for i in range(n + 1)]; g = bpy.data.meshes.new('cheese'); m = len(v)
        g.from_pydata([(*p, z) for p in v] + [(*p, z + 0.15 * k) for p in v], [], [tuple(range(m))[::-1], tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)]); g.materials.append(cheese); bpy.context.scene.collection.objects.link(bpy.data.objects.new('cheese', g))
    elif kind == 'fruit':
        for i in range(6):
            model(('food_apple_01', 'food_pears_asian_01')[i % 2], (x + 0.13 * k * math.cos(i * 1.2), y + 0.13 * k * math.sin(i * 1.2), z + 0.1 * k * (i == 5)), i, 0.13 * k)
    elif kind == 'stew':
        model('wooden_bowl_01', (x, y, z), 0, width=0.36 * k); tube((x, y, z + 0.07 * k), 0.14 * k, 0.015, plain((0.3, 0.1, 0.02), 0.25), n=24)
        for i in range(5):
            ball((x + r.uniform(-0.09, 0.09) * k, y + r.uniform(-0.09, 0.09) * k, z + 0.085 * k), 0.03 * k, r.choice([green, crust, plain((0.6, 0.2, 0.02), 0.5)]))
    elif kind == 'fish':
        loft(smooth([(x - 0.3 * k, y, z + 0.05, 0.02, 0.03), (x - 0.15 * k, y, z + 0.06, 0.07 * k, 0.05 * k), (x + 0.1 * k, y, z + 0.06, 0.06 * k, 0.05 * k), (x + 0.24 * k, y, z + 0.05, 0.015, 0.02), (x + 0.33 * k, y, z + 0.05, 0.08 * k, 0.012)], 4), plain((0.3, 0.27, 0.24), 0.25, 0.5), 14)


def light(x, y, z, w=36):
    model('wooden_candlestick', (x, y, z), 0, 0.2); tube((x, y, z + 0.16), 0.035, 0.2, wax, n=14); candle((x, y, z + 0.37), w, 0.17)


def stool(x, y, a, h=0.62):
    model('wooden_stool_01', (x, y, 0), a, h, tint=(0.7, 0.55, 0.45))


# the long feast table at the right, its benches with it
h, size = model('wooden_picnic_table', (8.15, 2.1, 0), 0.04, width=4.6, tint=(0.62, 0.45, 0.34)); z = size.z
for y, kind, x in ((3.75, 'fowl', 8.15), (2.9, 'stew', 7.85), (2.75, 'loaf', 8.5), (2.0, 'ham', 8.1), (1.3, 'cheese', 8.5), (1.2, 'stew', 7.8), (0.5, 'fruit', 8.15)):
    dish(x, y, z, kind, 1.15)
for x, y in ((7.75, 3.4), (8.6, 3.35), (7.7, 2.35), (8.6, 2.25), (7.7, 1.75), (8.65, 0.85), (7.75, 0.55), (8.55, 0.15)):
    mug(x, y, z)
light(8.2, 3.2, z); light(8.15, 1.6, z); light(8.45, 0.75, z, 24)
# a cartwheel laid on a cask: cards and dice
def wheel(x, y, rad, foods):
    model('wine_barrel_01', (x, y, 0), r.random(), 0.86, tint=(0.75, 0.6, 0.5)); z = 0.88
    tube((x, y, z), rad, 0.05, planks, n=48, bevel=0.01); ring((x, y, z + 0.03), rad, 0.05, iron); ring((x, y, z + 0.055), rad * 0.3, 0.02, iron)
    for i in range(8):
        a = i * math.pi / 4; pipe([(x + rad * 0.3 * math.cos(a), y + rad * 0.3 * math.sin(a), z + 0.05), (x + rad * math.cos(a), y + rad * math.sin(a), z + 0.05)], 0.02, barrel)
    z += 0.07; light(x, y, z)
    for i, f in enumerate(foods):
        a = 0.6 + i * 2.1; (mug(x + rad * 0.6 * math.cos(a), y + rad * 0.6 * math.sin(a), z) if f == 'mug' else dish(x + rad * 0.55 * math.cos(a), y + rad * 0.55 * math.sin(a), z, f, 0.95))
    for i in range(3):
        a = i * 2.1 - 0.4; stool(x + rad * 1.5 * math.cos(a), y + rad * 1.5 * math.sin(a), a)
wheel(8.3, -2.3, 0.82, ('mug', 'rolls', 'mug')); wheel(-5.7, 5.0, 0.68, ('mug', 'cheese', 'mug'))
# the slice of a great oak on its own stump, bark all round; a game of chess on it
x, y = -7.7, -3.5; model('tree_stump_01', (x, y, 0), 0.4, 0.8, tint=(0.7, 0.55, 0.45)); n = 40
q = [(x + (0.98 + 0.07 * math.sin(i * 0.8) + 0.04 * math.sin(i * 2.3)) * math.cos(i * math.pi / 20), y + (0.98 + 0.07 * math.sin(i * 0.8) + 0.04 * math.sin(i * 2.3)) * math.sin(i * math.pi / 20)) for i in range(n)]
g = bpy.data.meshes.new('slice'); g.from_pydata([(*p, 0.76) for p in q] + [(*p, 0.92) for p in q], [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); g.materials.append(tex('medieval_wood', 0.6, (0.75, 0.52, 0.33))); g.materials.append(tex('bark_brown_02', 0.7, (0.4, 0.3, 0.24)))
for i, p in enumerate(g.polygons):
    p.material_index = int(i >= 2)
bpy.context.scene.collection.objects.link(bpy.data.objects.new('slice', g))
for i in range(1, 7):  # its years
    pipe([(x + (a - x) * i / 7, y + (b - y) * i / 7, 0.921) for a, b in q + q[:1]], 0.006, plain((0.16, 0.08, 0.04), 0.7))
model('chess_set', (x + 0.1, y - 0.1, 0.92), 0.3, width=0.75); mug(x - 0.6, y + 0.3, 0.92); mug(x + 0.65, y + 0.4, 0.92); light(x - 0.1, y + 0.65, 0.92, 32)
for a in (-0.9, 0.7, 2.2):
    model('tree_stump_01', (x + 1.6 * math.cos(a), y + 1.6 * math.sin(a), 0), a, 0.55, tint=(0.7, 0.55, 0.45))
# a door on trestles, front right: a sailor's supper
x, y = 7.75, -5.05; box((x, y, 0.82), (2.3, 1.15, 0.09), tex('medieval_wood', 0.5, (0.45, 0.34, 0.24)), turn=0.12, bevel=0.02)
for u in (-0.75, 0.75):
    box((x + u, y, 0.905), (0.1, 1.1, 0.02), iron, turn=0.12, bevel=0.005); [pipe([(x + u, y + 0.1 * s, 0.82), (x + u, y + 0.5 * s, 0)], 0.045, wood) for s in (-1, 1)]
dish(x - 0.55, y + 0.1, 0.93, 'fish', 1.05); dish(x + 0.45, y + 0.15, 0.93, 'loaf', 1.05); mug(x - 0.05, y + 0.3, 0.93); mug(x + 0.05, y - 0.3, 0.93); light(x + 0.9, y + 0.2, 0.93, 30); stool(x - 1.5, y + 0.2, 0.5); stool(x - 0.4, y + 1.2, 1.5)
# ---- the bard, on a low stage beside the hearth
SKIN, HAIR, TUNIC, HOSE, CAPE = plain((0.52, 0.27, 0.16), 0.55), plain((0.16, 0.05, 0.015), 0.7), plain((0.04, 0.2, 0.16), 0.7), plain((0.2, 0.1, 0.05), 0.8), plain((0.36, 0.03, 0.05), 0.8)
tube((4.75, 4.75, 0), 1.35, 0.28, planks, n=40, bevel=0.03); ring((4.75, 4.75, 0.26), 1.35, 0.04, brass)
with placed((4.75, 4.85, 0.28), (0, 0, -0.42), 1.28):
    stool(0, 0.05, 0.3, 0.62)
    for k, foot in ((-1, (-0.24, -0.62)), (1, (0.3, -0.45))):  # thigh, shin, boot
        loft(smooth([(k * 0.1, 0.0, 0.68, 0.1, 0.1), (k * 0.17, -0.38, 0.7, 0.088, 0.088), (foot[0], foot[1] + 0.1, 0.36, 0.062, 0.062), (foot[0], foot[1] + 0.08, 0.1, 0.05, 0.05)], 5), HOSE, 14)
        loft([(foot[0], foot[1] + 0.09, 0.3, 0.078, 0.078), (foot[0], foot[1] + 0.085, 0.09, 0.066, 0.066), (foot[0], foot[1] + 0.02, 0.05, 0.062, 0.05), (foot[0] * 1.1, foot[1] - 0.13, 0.04, 0.05, 0.035)], leather, 14)
    loft(smooth([(0, 0.03, 0.56, 0.2, 0.17), (0, 0.03, 0.74, 0.18, 0.14), (0, 0.02, 0.92, 0.16, 0.12), (0, 0.0, 1.14, 0.21, 0.135), (0, 0.0, 1.27, 0.17, 0.1), (0, -0.01, 1.34, 0.065, 0.062)], 5), TUNIC, 22)
    ring((0, 0.03, 0.78), 0.178, 0.022, leather); box((0, -0.12, 0.755), (0.06, 0.03, 0.05), brass, bevel=0.005); ring((0, -0.005, 1.31), 0.085, 0.03, foam)
    loft([(0, -0.01, 1.32, 0.052, 0.05), (0, -0.03, 1.42, 0.05, 0.05)], SKIN, 14)
    with placed((0, -0.045, 1.53), (0.16, 0.1, 0.12)):  # the head, bent to the strings
        ball((0, 0, 0), 0.118, SKIN, 1.16); ball((0, 0.035, 0.02), 0.126, HAIR, 1.1); ball((0, -0.118, -0.01), 0.022, SKIN); ball((0, -0.075, -0.09), 0.062, HAIR, 0.85); [ball((k * 0.04, -0.107, 0.025), 0.013, ink_) for k, ink_ in ((-1, black_), (1, black_))]
        tube((0, 0.01, 0.075), 0.2, 0.025, CAPE, n=28); loft(smooth([(0, 0.01, 0.08, 0.125, 0.125), (0.02, 0.02, 0.16, 0.12, 0.12), (0.06, 0.05, 0.21, 0.05, 0.05)], 5), CAPE, 18)
        pipe(smooth([(0.11, 0.0, 0.12), (0.2, 0.08, 0.27), (0.2, 0.22, 0.36), (0.13, 0.34, 0.36)], 5), 0.012, foam)
        for i in range(16):
            leaf((0.17 + 0.03 * math.sin(i), 0.05 + 0.018 * i, 0.22 + 0.01 * i), 0.09, foam, r)
    cloth((-0.2, 0.13, 1.27), (0.2, 0.13, 1.27), 0.95, CAPE, 4, 0.03, air=0); ball((-0.17, -0.02, 1.25), 0.04, brass)
    with placed((0.02, -0.27, 0.97), (0.12, 1.12, 0)):  # a lute with a round belly
        o = ball((0, 0, 0), 0.19, crust, 1.25); o.scale = (1, 0.42, 1.3); tube((0, -0.075, 0.0), 0.15, 0.012, plain((0.62, 0.38, 0.16), 0.35), rot=(math.pi / 2, 0, 0), n=32); tube((0, -0.084, 0.02), 0.05, 0.01, black_, rot=(math.pi / 2, 0, 0), n=20)
        box((0, -0.06, 0.18), (0.055, 0.035, 0.44), dark, bevel=0.008); box((0, -0.02, 0.6), (0.07, 0.03, 0.15), dark, tilt=(-0.9, 0), bevel=0.008); [pipe([(u, -0.095, -0.13), (u * 0.7, -0.088, 0.61)], 0.0028, brass) for u in (-0.024, -0.008, 0.008, 0.024)]
    for pts in (((-0.2, 0.0, 1.2), (-0.36, -0.12, 0.97), (-0.12, -0.36, 0.95)), ((0.2, 0.0, 1.2), (0.42, -0.14, 1.03), (0.4, -0.33, 1.13))):
        q = [(*p, w, w) for p, w in zip(pts, (0.075, 0.062, 0.045))]; loft(smooth(q, 6), TUNIC, 14); ball(pts[2], 0.05, SKIN)
lamp((4.0, 3.1, 2.6), 60, (1, 0.7, 0.42), 'live', 0.4, 'SPOT', to=(4.75, 4.85, 1.4), spread=0.9)
model('wicker_basket_01', (5.75, 4.3, 0.0), 0.4, width=0.5); mug(3.75, 5.4, 0.28)
mark('sway', (4.0, 4.7, 0.95), (5.5, 4.7, 0.95), (5.5, 4.7, 3.0), (4.0, 4.7, 3.0), speed=1.5)
model('wine_barrel_01', (9.7, 5.6, 0), 0.4, 1.4); model('wooden_barrels_01', (-9.4, 5.2, 0), 0.4, 1.6); model('wooden_crate_01', (9.5, -0.9, 0), 0.3, width=0.9); model('antique_estoc', (6.6, -1.2, 0.08), 0.5, 1.8, tilt=(math.pi / 2, 0)); model('wooden_bucket_01', (-6.7, 3.9, 0), 0, 0.5)
for x in (-8.4, 8.4):  # windows with the blue of the night
    box((x, B - 0.0, 2.4), (1.5, 0.14, 2.0), plain((0.02, 0.03, 0.06), 1, glow=(0.12, 0.22, 0.5), k=1.0), bevel=0)
    for d in (-0.38, 0, 0.38):
        box((x + d, B - 0.08, 2.4), (0.05, 0.06, 2.0), wood, bevel=0)
    for d in (0.65, 1.3):
        box((x, B - 0.08, 2.4 + d), (1.5, 0.06, 0.05), wood, bevel=0)
# ---- the floor: a worn rug with a round board painted on it
rug = tex('quatrefoil_jacquard_fabric', 0.45, (0.36, 0.09, 0.06)); trim = plain((0.75, 0.52, 0.22), 0.4, 0.9)
box((0, -0.6, 0), (11.8, 7.8, 0.03), rug, bevel=0.01)
for w, h in ((11.4, 7.4), (11.0, 7.0)):
    pipe([(-w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 - h / 2, 0.035)], 0.018, trim)
ring((0, -0.6, 0.035), 2.9, 0.025, trim)
p = lambda q, t: (q * math.cos(t), q * math.sin(t) - 0.6, 0.035)
for i in range(6):  # a die of twenty sides, seen from above: a hexagon around a triangle
    pipe([p(2.6, math.pi / 2 + i * math.pi / 3), p(2.6, math.pi / 2 + (i + 1) * math.pi / 3)], 0.022, trim)
for i in range(3):
    a = math.pi / 2 + i * 2 * math.pi / 3
    pipe([p(1.65, a), p(1.65, a + 2 * math.pi / 3)], 0.022, trim)
    for d in (-math.pi / 3, 0, math.pi / 3):
        pipe([p(1.65, a), p(2.6, a + d)], 0.022, trim)
for x, y in ((-9.0, -5.9), (6.2, -6.6)):
    candles((x, y, 0), 1.3, 5, 0.32)
lamp((0, -2, 9), 520, (1, 0.82, 0.62), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((0, 0.8, 6), 190, (1, 0.6, 0.3), 'live', 1.0)
save('tavern', '/w/rooms')
