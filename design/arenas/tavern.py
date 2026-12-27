"""An adventurers' tavern at night: a great hearth, tables pushed to the walls, casks and a bar."""
import random
from bard import bard
from guest import RAISED, SHOULDER, guest
from kit import *
from heraldry import across, arms, board, hook  # after kit, which has a name like it
from mathutils import Euler, Matrix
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
box((0, B, 1.45), (24, 0.32, 0.3), wood, bevel=0.04); box((0, B, 5.1), (24, 0.32, 0.3), wood, bevel=0.04)
for k in (-1, 1):
    for y in (4.6, 0.8, -3.0, -6.8):
        box((k * 10.1, y, 0), (0.3, 0.36, 7), wood, bevel=0.04)
    box((k * 10.1, 0, 1.45), (0.32, 20, 0.3), wood, bevel=0.04)
# ---- the hearth
box((0, B - 0.35, 0), (4.4, 1.3, 0.3), brick, bevel=0.05)
for k in (-1, 1):
    box((k * 1.75, B - 0.3, 0.2), (0.75, 1.1, 2.5), brick, bevel=0.05)
box((0, B - 0.3, 2.5), (4.5, 1.2, 0.45), wood, bevel=0.06); box((0, B - 0.1, 2.9), (3.5, 0.9, 3.5), brick, bevel=0.06)
# its back stands before the beam of the wall, in brick black with soot, under a lintel
box((0, B - 0.24, 0.2), (2.8, 0.12, 2.4), tex('church_bricks_03', 0.4, (0.1, 0.075, 0.06), bump=1.4), bevel=0); box((0, B - 0.72, 2.16), (2.8, 0.22, 0.36), brick, bevel=0.03)
embers(-1.1, B - 0.75, 1.1, B - 0.05, 0.36, size=0.12)
for i in range(5):
    pipe([(-0.95 + 0.12 * i, B - 0.62 + 0.1 * i, 0.46 + 0.05 * i), (0.95 - 0.16 * i, B - 0.35 - 0.07 * i, 0.5 + 0.07 * i)], 0.1, tex('bark_brown_02', 0.9, (0.05, 0.035, 0.028)))
mark('fire', (-1.05, B - 0.7, 0.36), (1.05, B - 0.7, 0.36), (0, B - 0.7, 2.1)); lamp((0, B - 1.5, 1.1), 470, (1, 0.46, 0.15), 'live', 0.5)
model('mantel_clock_01', (0, B - 0.55, 2.95), 0, 0.75); model('bull_head', (0, B - 0.75, 4.2), 0, 1.2); model('brass_goblets', (1.3, B - 0.6, 2.95), 0.4, 0.35); model('wine_bottles_01', (-1.4, B - 0.55, 2.95), 0.4, 0.55)
# ---- trophies of the house: arms on boards of dark wood, each held by iron hooks
P = (B, dark, wood, brass)
board(-4.95, 1.72, 3.3, 2.05, *P)
across('ornate_war_hammer', -4.95, 2.75, 2.15, 0.85, B - 0.26); across('wooden_axe', -4.95, 2.75, 2.05, -0.85, B - 0.18)
for k in (-1, 1):
    for q in (-0.55, 0.55):
        hook(-4.95 + q * k, 2.68 + 0.48 * q * k * k, B - 0.1, iron)
    model('antique_estoc', (-4.95 + k * 1.4, B - 0.2, 1.88), 0, 1.75); hook(-4.95 + k * 1.34, 2.45, B - 0.12, iron); hook(-4.95 + k * 1.46, 2.45, B - 0.12, iron)
arms((-4.95, B - 0.42, 2.25), 0, 1.0, 'green', 'white', 'axes', 'gold', 'bend')
board(4.95, 1.8, 3.3, 1.95, *P)
arms((4.95, B - 0.2, 2.05), 0, 1.45, 'red', 'black', 'tower', 'gold', 'pale', crossed=True)
for k in (-1, 1):
    model('ornate_medieval_mace', (4.95 + k * 1.35, B - 0.2, 2.02), 0, 1.4); hook(4.95 + k * 1.29, 2.7, B - 0.12, iron); hook(4.95 + k * 1.41, 2.7, B - 0.12, iron)
    lamp((k * 4.95, B - 2.0, 3.9), 34, (1, 0.72, 0.46), 'live', 0.4)
for k, y, f, s, c, m, p in ((-1, 2.7, 'blue', 'white', 'peaks', 'gold', 'chief'), (-1, -1.1, 'black', 'red', 'key', 'gold', 'none'), (1, 2.7, 'violet', 'white', 'flake', 'white', 'none'), (1, -1.1, 'green', 'gold', 'pine', 'gold', 'chief'), (1, -4.9, 'red', 'white', 'anvil', 'white', 'bend')):
    arms((k * 10.05, y, 2.75), -k * math.pi / 2, 1.35, f, s, c, m, p, crossed=k > 0)  # along the sides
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
def wheel(x, y, rad, foods, stools=(0, 1, 2)):
    model('wine_barrel_01', (x, y, 0), r.random(), 0.86, tint=(0.75, 0.6, 0.5)); z = 0.88
    tube((x, y, z), rad, 0.05, planks, n=48, bevel=0.01); ring((x, y, z + 0.03), rad, 0.05, iron); ring((x, y, z + 0.055), rad * 0.3, 0.02, iron)
    for i in range(8):
        a = i * math.pi / 4; pipe([(x + rad * 0.3 * math.cos(a), y + rad * 0.3 * math.sin(a), z + 0.05), (x + rad * math.cos(a), y + rad * math.sin(a), z + 0.05)], 0.02, barrel)
    z += 0.07; light(x, y, z)
    for i, f in enumerate(foods):
        a = 0.6 + i * 2.1; (mug(x + rad * 0.6 * math.cos(a), y + rad * 0.6 * math.sin(a), z) if f == 'mug' else dish(x + rad * 0.55 * math.cos(a), y + rad * 0.55 * math.sin(a), z, f, 0.95))
    for i in stools:
        a = i * 2.1 - 0.4; stool(x + rad * 1.5 * math.cos(a), y + rad * 1.5 * math.sin(a), a)
wheel(8.3, -2.3, 0.82, ('mug', 'rolls', 'mug')); wheel(-5.7, 4.75, 0.68, ('rolls', 'cheese', 'mug'), ())
# two old friends at it; the one by the hearth raises his mug when something great happens
for at, turn, look in (((-6.75, 4.6, 0), 1.35, dict(coat=(0.05, 0.13, 0.3), under=(0.25, 0.2, 0.15), hair=(0.42, 0.4, 0.38), long_beard=False, hood=True, raises=False, seed=3)), ((-4.6, 4.6, 0), -math.pi / 2, dict(coat=(0.07, 0.2, 0.07), under=(0.2, 0.13, 0.08), hair=(0.42, 0.13, 0.03), seed=5))):
    with placed(at, (0, 0, turn), 1.2):
        stool(0, 0.05, 0.3); _arm = guest(**look)
_him = Matrix.LocRotScale(Vector((-4.6, 4.6, 0)), Euler((0, 0, -math.pi / 2)), Vector((1.2,) * 3)); _s = Vector(SHOULDER)
swing(_arm, *(tuple(_him @ q) for q in (_s, _s + Vector((0, -0.3, 0)), _s + Vector((0, 0, 0.3)))), RAISED, speed=2)
lamp((-4.9, 2.9, 2.7), 45, (1, 0.72, 0.46), 'live', 0.4, 'SPOT', to=(-5.6, 4.6, 1.3), spread=1.1)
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
tube((4.75, 4.75, 0), 1.35, 0.28, planks, n=40, bevel=0.03); ring((4.75, 4.75, 0.26), 1.35, 0.04, brass)
with placed((4.75, 4.85, 0.28), (0, 0, -0.42), 1.28):
    stool(0, 0.05, 0.3, 0.62); bard()
lamp((4.0, 3.1, 2.6), 60, (1, 0.7, 0.42), 'live', 0.4, 'SPOT', to=(4.75, 4.85, 1.4), spread=0.9)
lamp((6.1, 5.75, 3.3), 260, (1, 0.62, 0.3), 'steady', 0.15, 'SPOT', to=(4.75, 4.85, 1.7), spread=0.7)  # draws his outline
model('wicker_basket_01', (5.75, 4.3, 0.0), 0.4, width=0.5); mug(3.75, 5.4, 0.28)
_he = Matrix.LocRotScale(Vector((4.75, 4.85, 0.28)), Euler((0, 0, -0.42)), Vector((1.28,) * 3)); _lute = _he @ Matrix.LocRotScale(Vector((-0.09, -0.235, 0.985)), Euler((0.2, 1.12, 0)), None)
# where he moves: seat, head, the hand that plucks, the one on the neck, the rose, a point before it, and both elbows
mark('bard', *(tuple(q) for q in (_he @ Vector((0, 0.05, 0.66)), _he @ Vector((0, -0.03, 1.56)), _lute @ Vector((-0.04, -0.06, 0.03)), _lute @ Vector((0.03, 0, 0.4)), _lute @ Vector((0, -0.024, 0.05)), _lute @ Vector((0, -0.8, 0.05)), _he @ Vector((-0.385, -0.05, 0.985)), _he @ Vector((0.385, -0.08, 0.96)))))
model('wine_barrel_01', (9.7, 5.6, 0), 0.4, 1.4); model('wooden_barrels_01', (-9.4, 5.2, 0), 0.4, 1.6); model('wooden_crate_01', (9.5, -0.9, 0), 0.3, width=0.9); model('antique_estoc', (6.6, -1.2, 0.08), 0.5, 1.8, tilt=(math.pi / 2, 0)); model('wooden_bucket_01', (-6.7, 3.9, 0), 0, 0.5)
for x in (-8.4, 8.4):  # windows with the blue of the night
    box((x, B - 0.0, 2.4), (1.5, 0.14, 2.0), night(2.2, 4.4), bevel=0); lamp((x, B - 0.5, 3.4), 7, (0.45, 0.6, 1), 'steady', 0.4)
    stars(18, lambda: (x + r.uniform(-0.7, 0.7), B - 0.075, r.uniform(2.6, 4.3)), r, 0.007)
    for d in (-0.38, 0, 0.38):
        box((x + d, B - 0.08, 2.4), (0.05, 0.06, 2.0), wood, bevel=0)
    for d in (0.65, 1.3):
        box((x, B - 0.08, 2.4 + d), (1.5, 0.06, 0.05), wood, bevel=0)
moon((-8.62, B - 0.07, 3.35), 0.17)
# ---- the floor: a worn rug with a round board painted on it
rug = tex('quatrefoil_jacquard_fabric', 0.45, (0.36, 0.09, 0.06)); trim = plain((0.75, 0.52, 0.22), 0.4, 0.9)
box((0, -0.6, 0), (11.8, 7.8, 0.03), rug, bevel=0.01)
for w, h in ((11.4, 7.4), (11.0, 7.0)):
    pipe([(-w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 - h / 2, 0.035)], 0.018, trim)
ring((0, -0.6, 0.035), 2.9, 0.025, trim)
p = lambda q, t: (q * math.cos(t), q * math.sin(t) - 0.6, 0.035)
ring((0, -0.6, 0.035), 2.75, 0.012, trim)
for i in range(8):  # a rosette of eight linked rings, as woven on inn rugs
    a = (i + 0.5) * math.pi / 4
    ring(p(1.45, a), 1.12, 0.02, trim)
ring((0, -0.6, 0.035), 0.42, 0.02, trim)
for x, y in ((-9.0, -5.9), (6.2, -6.6)):
    candles((x, y, 0), 1.3, 5, 0.32)
lamp((0, -2, 9), 520, (1, 0.82, 0.62), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((0, 0.8, 6), 190, (1, 0.6, 0.3), 'live', 1.0)
age(0.5, 0.6)
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR, sys.modules['kit'].CARE = 2.2, ('wood_floor_deck', 0.3), ((4.75, 4.7, 1.5), 1.15)
save('tavern', '/w/rooms')
