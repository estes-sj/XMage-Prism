"""A forge in the mountain: lava in channels on both sides, falling from the back wall."""
import random
from kit import *
from heraldry import across, arms, board, hook  # after kit, which has a name like it
from mathutils import Matrix
from smith import RIG, TIMES, TURN, bend, pose, smith
reset()
world((0.05, 0.03, 0.03), 0.3)
r = random.Random(11)
rock, slab = tex('rock_wall_10', 0.24, (0.36, 0.3, 0.29), bump=2), tex('monastery_stone_floor', 0.24, (0.5, 0.42, 0.4), bump=2)
brick, iron = tex('castle_brick_07', 0.35, (0.3, 0.25, 0.24)), tex('metal_plate', 0.6, (0.2, 0.18, 0.18), 0.42, 0.9)
bronze = plain((0.5, 0.25, 0.1), 0.34, 1)
seam = plain((0.03, 0.005, 0), 0.9, glow=(1, 0.15, 0.015), k=0.9)
hot = lava()
RED = (1, 0.3, 0.07)
B = 6.0
box((0, -0.4, -1.4), (13.2, 13.4, 1.4), slab, bevel=0.1)
box((0, 0, -2.2), (30, 20, 0.8), rock)
# the two channels and what they light
for k in (-1, 1):
    box((k * 7.9, -0.6, -0.3), (2.6, 14.5, 0.1), hot, group='live', bevel=0)
    for y, z in ((-6.9, -4.75), (-3.55, 2.3), (3.5, 5.6)):  # what shows of it between the bridges
        x, w = sorted((k * (6.75 if WHOLE else 6.98), k * 9.2))  # in 3D the kerb hides its edge by itself
        mark('lava', (x, y, -0.2), (w, y, -0.2), (w, z, -0.2), (x, z, -0.2), speed=0.05)
    for y in (-5, -1.7, 1.6, 4.6):
        lamp((k * 7.9, y, 0.2), 95, RED, 'live', 1.0)
    for i in range(16):
        y = -7 + i * 0.85
        box((k * 6.55, y, -0.6), (0.5, 0.8, 0.74 + 0.05 * r.random()), brick, turn=r.uniform(-0.03, 0.03), bevel=0.05)
    # the mountain itself behind the lava, split and sharp
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=70, y_subdivisions=200, size=1, location=(k * 13.4, -0.8, 0)); g = bpy.context.object; g.scale = (4, 15, 1); bpy.ops.object.transform_apply(scale=True)
    for v in g.data.vertices:
        d = abs(v.co.x) - 12.3 + 0.35 * math.sin(v.co.y * 1.3 + k); v.co.z = -1.3 + min(1, max(0, d) * 3) * (1.15 + 1.05 * max(0, d) + 0.75 * crag(v.co.x, v.co.y + 40)) - 0.4 * (d < 0)
    g.data.materials.append(rock)
    # bridges of iron over the channel
    for y in (2.9, -4.2):
        box((k * 7.9, y, -0.02), (3.1, 1.0, 0.08), iron); [pipe([(k * 7.9 - 1.5, y + d, 0.45), (k * 7.9 + 1.5, y + d, 0.45)], 0.04, bronze) for d in (-0.5, 0.5)]
        for x in (-1.5, 0, 1.5):
            for d in (-0.5, 0.5):
                tube((k * 7.9 + x, y + d, 0), 0.045, 0.5, bronze)
# the back wall, with the fall in a great mouth
box((0, B + 0.6, -1), (30, 1.0, 7), rock)
for k in (-1, 1):
    for x in (2.2, 5.4):
        box((k * x, B - 0.1, 0), (0.95, 0.8, 5.4), brick, bevel=0.07); box((k * x, B - 0.15, 0), (1.2, 1.0, 0.5), brick, bevel=0.07); box((k * x, B - 0.15, 3.9), (1.2, 1.0, 0.4), brick, bevel=0.07)
box((0, B - 0.05, 3.4), (3.6, 0.9, 0.8), brick, bevel=0.08); model('lion_head', (0, B - 0.55, 3.3), 0, 1.2, tint=(0.5, 0.28, 0.15))
box((0, B + 0.04, 0.0), (2.6, 0.1, 3.4), hot, group='live', bevel=0)
mark('lava', (-1.2, B - 0.05, 0.1), (-1.2, B - 0.05, 3.35), (1.2, B - 0.05, 3.35), (1.2, B - 0.05, 0.1), speed=0.45)
tube((0, B - 0.9, 0), 1.75, 0.35, brick, bevel=0.06, n=64); tube((0, B - 0.9, 0.33), 1.5, 0.05, hot, group='live', n=64)
mark('lava', (-1.4, B - 2.2, 0.42), (1.4, B - 2.2, 0.42), (1.4, B - 0.2, 0.42), (-1.4, B - 0.2, 0.42), speed=0.08)
lamp((0, B - 1.6, 1.6), 330, RED, 'live', 0.8)
# the floor: a ring of bronze with a hammer's mark, cracks that glow at its rim
ring((0, -0.7, 0.0), 3.4, 0.08, bronze); ring((0, -0.7, 0.0), 3.0, 0.03, bronze)
for i in range(12):
    a = i * math.pi / 6
    box((3.2 * math.cos(a), 3.2 * math.sin(a) - 0.7, 0), (0.12, 0.3, 0.02), bronze, turn=a - math.pi / 2, bevel=0)
ring((0, -0.7, 0.0), 1.15, 0.05, bronze)
for i in range(3):  # three tongues of fire
    a = math.pi / 2 + i * 2 * math.pi / 3
    f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) - 0.7 + w * math.cos(a), 0.0)
    pipe([f(1.2, -0.7), f(1.9, -0.55), f(2.75, 0.1), f(2.1, 0.12), f(1.75, 0.6), f(1.2, 0.75), f(1.55, 0.05), f(1.2, -0.7)], 0.04, bronze); pipe([f(1.75, -0.25), f(2.2, 0.0), f(1.85, 0.1), f(1.6, 0.35)], 0.022, seam, group='live')
# braziers, an anvil, tools, chains
for x, y in ((5.6, 4.9), (-5.9, -5.4), (5.9, -5.4)):
    tube((x, y, 0), 0.4, 0.15, iron, bevel=0.03); tube((x, y, 0.15), 0.1, 0.98, iron); bowl((x, y, 1.43), 0.52, bronze, None, 85, 2.3, x)
# the smith at his anvil
HERE = (-5.6, 5.0, 0)
with placed(HERE, (0, 0, TURN)):
    _arm, _body, _stand, _work = smith()
_at = Matrix.Translation(HERE) @ Matrix.Rotation(TURN, 4, 'Z'); _a = _at @ _work
lamp((HERE[0] - 1.6, HERE[1] + 0.7, 3.8), 1100, (1, 0.5, 0.2), 'steady', 0.25, 'SPOT', to=(HERE[0], HERE[1], 2.0), spread=0.8)  # draws his outline
lamp((-4.2, 2.2, 3.6), 170, (1, 0.6, 0.34), 'live', 0.5, 'SPOT', to=(-5.3, 4.6, 1.6), spread=1.1); lamp((-7.0, 5.2, 3.6), 60, (1, 0.4, 0.12), 'steady', 0.3)
sys.modules['kit'].CARE = ((HERE[0], HERE[1] - 0.1, 1.45), 1.5)
flip('smith', _arm + _body, _stand, lambda q: bend(_arm, _body, q), TIMES, [pose(u) for u in TIMES], [tuple(_at @ Vector(p)) for p in ((0, 0, 0), (1, 0, 0), (0, 0, 1))], rig=[round(float(v), 4) for v in RIG])
mark('blow', *((_a[0] + dx, _a[1], _a[2] + dz) for dx, dz in ((-1.1, -0.9), (1.1, -0.9), (1.1, 1.1), (-1.1, 1.1))), color=[1.6, 0.62, 0.16])
model('kite_shield', (3.8, B - 0.55, 0.0), 0, 1.9, tilt=(-0.2, 0)); model('treasure_chest', (4.6, 4.6, 0), -0.3, 0.95)
for x in (-6.9, 6.9):
    for i in range(16):
        ring((x, B - 0.7, 5.6 - i * 0.17), 0.1, 0.028, iron, rot=(math.pi / 2, 0, (i % 2) * math.pi / 2))
# ---- work left lying: blades in a rack, ingots still hot, a trough, coal, cracks that glow
wood = tex('dark_wood', 0.6, (0.6, 0.45, 0.35)); ember = plain((0.05, 0.01, 0), 0.8, glow=(1, 0.13, 0.01), k=0.16)
P = (B, iron, bronze, bronze); black = plain((0.05, 0.05, 0.055), 0.45, 0.85)  # the best work of the house, on the wall at both sides of the fall
board(-3.8, 2.15, 2.1, 1.75, *P); across('ornate_war_hammer', -3.8, 3.0, 1.9, 0.8, B - 0.26); across('wooden_axe', -3.8, 3.0, 1.8, -0.8, B - 0.18); arms((-3.8, B - 0.42, 2.6), 0, 0.85, 'black', 'red', 'tower', 'gold', 'pale')
board(3.8, 2.15, 2.1, 1.75, *P); arms((3.8, B - 0.2, 2.4), 0, 1.25, 'red', 'black', 'axes', 'gold', 'bend', crossed=True)
for k in (-1, 1):
    model('antique_estoc' if k < 0 else 'ornate_medieval_mace', (3.8 + k * 0.85, B - 0.2, 2.3), 0, 1.4)
    for q in (-0.05, 0.05):
        hook(3.8 + k * 0.85 + q, 2.95, B - 0.12, black)
    lamp((k * 3.8, B - 1.9, 3.7), 45, (1, 0.6, 0.32), 'live', 0.4)
    for y in (4, 0.5, -3.5):  # the glow of the lava on the rock behind it
        lamp((k * 8.6, y, 1.6), 70, (1, 0.36, 0.1), 'live', 0.6)
for i in range(7):
    box((3.0 + 0.3 * (i % 4) + 0.15 * (i // 4), 4.55, 0.02 + 0.13 * (i // 4)), (0.25, 0.6, 0.12), ember if i in (1, 4, 6) else iron, group='live' if i in (1, 4, 6) else None, bevel=0.025)
lamp((3.5, 4.1, 0.6), 24, RED, 'live', 0.2)
box((-2.5, 5.2, 0), (0.95, 0.6, 0.5), wood, bevel=0.04); box((-2.5, 5.2, 0.47), (0.8, 0.46, 0.04), plain((0.01, 0.02, 0.03), 0.04))
model('wooden_barrels_01', (5.0, 5.3, 0), 0.4, width=1.3); model('wine_barrel_01', (-5.0, -5.9, 0), 0.4, 0.95)
for x, y in ((4.9, -5.8), (-4.0, 5.35)):
    for i in range(26):
        ball((x + r.gauss(0, 0.3), y + r.gauss(0, 0.22), 0.05 + 0.2 * r.random()), r.uniform(0.07, 0.14), hot if i % 7 == 0 else plain((0.02, 0.018, 0.018), 0.9), 0.8)
for k in (-1, 1):
    cloth((k * 6.2, B - 0.3, 4.2), (k * 7.2, B - 0.3, 4.2), 1.9, tex('quatrefoil_jacquard_fabric', 0.6, (0.28, 0.05, 0.02), rough=1), 3, 0.05, point=0.45)
    model('gothic_statue', (k * 6.3, 5.55 if k > 0 else 5.6, 0), -0.3 * k, 2.1, tint=(0.4, 0.34, 0.32)) if k > 0 else None
for i, (k, y, w) in enumerate(((-1, 0.4, 1.0), (1, 0.9, 1.15), (-1, -1.6, 0.9), (1, -5.4, 1.0), (-1, -5.6, 1.2), (1, 4.3, 0.85))):  # where the lava spits
    mark('spout', (k * 8.1 - 1.3, y, -0.2), (k * 8.1 + 1.3, y, -0.2), (k * 8.1 + 1.3, y, 3.9), (k * 8.1 - 1.3, y, 3.9), speed=w)
lamp((0, -3, 9), 430, (1, 0.8, 0.7), 'steady', 8, 'AREA', to=(0, 0, 0))
lamp((0, 1, 7.5), 120, (1, 0.7, 0.55), 'steady', 5, 'AREA', to=(0, 6, 1.5))
# ---- beyond the channels and over them, seen from above: rails with ore carts, crucibles on chains, tools on the kerb, crystals in the rock
q = random.Random(19)
glowing, ore = plain((0.1, 0.02, 0), 0.6, glow=(1, 0.24, 0.03), k=1.6), [plain(c, 0.35, m) for c, m in (((0.05, 0.045, 0.05), 0.2), ((0.45, 0.24, 0.08), 0.9), ((0.2, 0.2, 0.22), 0.8))]
for k in (-1, 1):
    x = k * 10.75
    box((k * 10.8, -1.0, -1.35), (3.2, 13.6, 1.33), slab, bevel=0.08)  # a ledge cut into the rock
    for i in range(17):
        box((x, -7.2 + i * 0.78, -0.03), (1.35, 0.2, 0.07), wood, turn=q.uniform(-0.05, 0.05), bevel=0.02)
    for d in (-0.45, 0.45):
        pipe([(x + d, -7.6, 0.08), (x + d, 5.6, 0.08)], 0.045, iron)
    for y, full in ((-3.2 if k < 0 else 0.7, True), (1.9 if k < 0 else -5.3, False)):  # carts
        for p, w in (((x, y, 0.3), (1.1, 1.65, 0.12)),):
            box(p, w, iron, bevel=0.03)
        for a, b, w, d in ((-0.56, 0, 0.07, 1.7), (0.56, 0, 0.07, 1.7), (0, -0.82, 1.1, 0.07), (0, 0.82, 1.1, 0.07)):
            box((x + a, y + b, 0.36), (w, d, 0.62), iron, bevel=0.02); box((x + a, y + b, 0.94), (w + 0.05, d + 0.05, 0.07), bronze, bevel=0.02)
        for a in (-0.5, 0.5):
            for b in (-0.55, 0.55):
                tube((x + a - 0.04, y + b, 0.22), 0.2, 0.08, bronze, rot=(0, math.pi / 2, 0), n=20)
        for i in range(34 if full else 22):
            ball((x + q.uniform(-0.42, 0.42), y + q.uniform(-0.65, 0.65), (0.86 if full else 0.6) + q.uniform(0, 0.16)), q.uniform(0.09, 0.19), glowing if not full and i % 3 == 0 else q.choice(ore), 0.8, group='live' if not full and i % 3 == 0 else None)
        if not full:
            lamp((x, y, 1.3), 40, RED, 'live', 0.3)
    # a crucible over the channel, on a beam from kerb to ledge
    y = -2.6 if k > 0 else -6.0 + 7.1
    for d in (6.55, 9.5):
        box((k * d, y, 0.1), (0.3, 0.3, 2.5), brick, bevel=0.03); box((k * d, y, 2.55), (0.42, 0.42, 0.16), bronze, bevel=0.03)
    box((k * 8.0, y, 2.62), (3.6, 0.24, 0.24), iron, bevel=0.03); [tube((k * 8.0 + a, y - 0.16, 2.74), 0.05, 0.32, bronze, rot=(-math.pi / 2, 0, 0), n=12) for a in (-1.2, -0.6, 0.6, 1.2)]
    for i in range(6):
        ring((k * 8.0, y, 2.5 - i * 0.12), 0.07, 0.022, iron, rot=(math.pi / 2, 0, (i % 2) * math.pi / 2))
    tube((k * 8.0, y, 1.02), 0.34, 0.72, iron, top=0.5, n=32); ring((k * 8.0, y, 1.74), 0.5, 0.06, bronze); tube((k * 8.0, y, 1.6), 0.45, 0.06, hot, group='live', n=32); pipe([(k * 8.0 - 0.5, y, 1.7), (k * 8.0, y, 1.95), (k * 8.0 + 0.5, y, 1.7)], 0.035, iron); lamp((k * 8.0, y, 2.15), 45, RED, 'live', 0.3)
    for i in range(9):  # gems in the wall of rock
        a, b = k * q.uniform(12.1, 12.7), -6.6 + i * 1.35; gem((a, b, 0.1 + q.uniform(0, 0.3)), q.uniform(0.12, 0.22), 0.1, q.uniform(0.4, 0.8), plain((0.35, 0.06, 0.02) if i % 2 else (0.3, 0.2, 0.04), 0.15, 0.1), bronze, tilt=(q.uniform(-0.5, 0.5), -k * q.uniform(0.2, 0.7), 0))
    for i, (y, n) in enumerate(((3.9, 'ornate_war_hammer'), (-0.6, 'wooden_axe'), (-6.3, 'antique_estoc'))):  # on the ledge and beside the kerb
        model(n, (k * 9.75, y, 0.05), q.uniform(0, 3), 1.15, tilt=(math.pi / 2, 0))
    model('wooden_crate_02', (k * 11.9, 3.7, -0.02), 0.3 * k, 0.75); model('wine_barrel_01', (k * 11.95, 2.6, -0.02), 0.4, 0.95); model('wooden_barrels_01', (k * 11.8, -4.2, -0.02), 0.8, width=1.2)
    lamp((k * 11.0, -1, 6.5), 170, (1, 0.62, 0.42), 'steady', 5, 'AREA', to=(k * 10.6, -1, 0))
save('lavahall', '/w/rooms')
