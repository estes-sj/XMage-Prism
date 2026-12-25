"""A forge in the mountain: lava in channels on both sides, falling from the back wall."""
import random
from kit import *
from mathutils import Matrix
from smith import ANVIL, RAISED, SHOULDER, smith
reset()
world((0.05, 0.03, 0.03), 0.3)
r = random.Random(11)
rock, slab = tex('rock_wall_10', 0.24, (0.36, 0.3, 0.29), bump=2), tex('dark_rock_02', 0.2, (0.5, 0.42, 0.4), rough=0.55)
brick, iron = tex('castle_brick_07', 0.35, (0.3, 0.25, 0.24)), tex('metal_plate', 0.6, (0.2, 0.18, 0.18), 0.42, 0.9)
bronze = plain((0.5, 0.25, 0.1), 0.34, 1)
hot = lava()
RED = (1, 0.3, 0.07)
B = 6.0
box((0, -0.4, -1.4), (13.2, 13.4, 1.4), slab, bevel=0.1)
box((0, 0, -2.2), (30, 20, 0.8), rock)
# the two channels and what they light
for k in (-1, 1):
    box((k * 7.9, -0.6, -0.3), (2.6, 14.5, 0.1), hot, group='live', bevel=0)
    for y, z in ((-6.9, -4.75), (-3.55, 2.3), (3.5, 5.6)):  # what shows of it between the bridges
        x, w = sorted((k * 6.98, k * 9.2))
        mark('lava', (x, y, -0.2), (w, y, -0.2), (w, z, -0.2), (x, z, -0.2), speed=0.05)
    for y in (-5, -1.7, 1.6, 4.6):
        lamp((k * 7.9, y, 0.2), 95, RED, 'live', 1.0)
    for i in range(16):
        y = -7 + i * 0.85
        box((k * 6.55, y, -0.6), (0.5, 0.8, 0.74 + 0.05 * r.random()), brick, turn=r.uniform(-0.03, 0.03), bevel=0.05)
    for i in range(40):
        y = r.uniform(-7.5, 6)
        x = k * r.uniform(9.3, 11.5)
        o = ball((x, y, -0.4 + (abs(x) - 9.3) * 1.1), r.uniform(0.5, 1.15), rock, r.uniform(0.6, 1.1))
        d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.6; d.texture, d.strength, d.texture_coords = t, 0.7, 'GLOBAL'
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
    pipe([f(1.2, -0.7), f(1.9, -0.55), f(2.75, 0.1), f(2.1, 0.12), f(1.75, 0.6), f(1.2, 0.75)], 0.035, bronze)
# braziers, an anvil, tools, chains
for x, y in ((5.6, 4.9), (-5.9, -5.4), (5.9, -5.4)):
    tube((x, y, 0), 0.4, 0.15, iron, bevel=0.03); tube((x, y, 0.15), 0.1, 0.98, iron); bowl((x, y, 1.43), 0.52, bronze, None, 85, 2.3, x)
# the smith at his anvil
_at = Matrix.Translation((-5.75, 4.55, 0))
with placed((-5.75, 4.55, 0)):
    _arm = smith()
_s = [_at @ (Vector(SHOULDER) + Vector(d)) for d in ((0, 0, 0), (1, 0, 0), (0, 0, 1))]
lamp((-4.6, 2.4, 3.4), 150, (1, 0.55, 0.28), 'live', 0.5, 'SPOT', to=(-5.2, 4.4, 1.6), spread=1.1); lamp((-7.0, 5.2, 3.6), 60, (1, 0.4, 0.12), 'steady', 0.3)
swing(_arm, *(tuple(q) for q in _s), RAISED)
_a = _at @ Vector((ANVIL[0] - 0.1, ANVIL[1] - 0.15, 1.05)); mark('blow', *((_a[0] + dx, _a[1], _a[2] + dz) for dx, dz in ((-1.1, -0.9), (1.1, -0.9), (1.1, 1.1), (-1.1, 1.1))), color=[1.6, 0.62, 0.16])
model('kite_shield', (3.8, B - 0.55, 0.0), 0, 1.9, tilt=(-0.2, 0)); model('treasure_chest', (4.6, 4.6, 0), -0.3, 0.95)
for x in (-6.9, 6.9, -3.8, 3.8):
    for i in range(16):
        ring((x, B - 0.7, 5.6 - i * 0.17), 0.1, 0.028, iron, rot=(math.pi / 2, 0, (i % 2) * math.pi / 2))
# ---- work left lying: blades in a rack, ingots still hot, a trough, coal, cracks that glow
wood = tex('dark_wood', 0.6, (0.6, 0.45, 0.35)); ember, seam = plain((0.05, 0.01, 0), 0.8, glow=(1, 0.13, 0.01), k=0.16), plain((0.03, 0.005, 0), 0.9, glow=(1, 0.15, 0.015), k=0.9)
box((-6.0, B - 0.35, 1.5), (1.5, 0.16, 0.14), wood); box((-6.0, B - 0.35, 0.35), (1.5, 0.16, 0.14), wood)
for i, n in enumerate(('antique_estoc', 'wooden_axe', 'ornate_medieval_mace')):
    model(n, (-6.5 + i * 0.5, B - 0.55, 0.05), 0, 2.0 - 0.2 * i, tilt=(-0.1, 0))
for i in range(7):
    box((3.0 + 0.3 * (i % 4) + 0.15 * (i // 4), 4.55, 0.02 + 0.13 * (i // 4)), (0.25, 0.6, 0.12), ember if i in (1, 4, 6) else iron, group='live' if i in (1, 4, 6) else None, bevel=0.025)
lamp((3.5, 4.1, 0.6), 24, RED, 'live', 0.2)
box((-2.5, 5.2, 0), (0.95, 0.6, 0.5), wood, bevel=0.04); box((-2.5, 5.2, 0.47), (0.8, 0.46, 0.04), plain((0.01, 0.02, 0.03), 0.04))
model('wooden_barrels_01', (5.0, 5.3, 0), 0.4, width=1.3); model('wooden_crate_01', (-5.0, -5.9, 0), 0.4, 0.8)
for x, y in ((4.9, -5.8), (-4.0, 5.35)):
    for i in range(26):
        ball((x + r.gauss(0, 0.3), y + r.gauss(0, 0.22), 0.05 + 0.2 * r.random()), r.uniform(0.07, 0.14), ember if i % 7 == 0 else plain((0.02, 0.018, 0.018), 0.9), 0.8)
for i in range(16):
    k = -1 if i % 2 else 1
    crack((k * 6.25, -5.8 + i * 0.64 + r.uniform(-0.2, 0.2), 0), (math.pi if k > 0 else 0) + r.uniform(-0.5, 0.5), r.uniform(0.9, 2.3), seam, r)
border(12.2, 11.4, -0.6, bronze, 0.62, 0.0)
for k in (-1, 1):
    cloth((k * 3.35, B - 0.65, 4.2), (k * 4.3, B - 0.65, 4.2), 1.9, tex('quatrefoil_jacquard_fabric', 0.6, (0.28, 0.05, 0.02), rough=1), 3, 0.05, point=0.45)
    model('gothic_statue', (k * 6.3, 5.55 if k > 0 else 5.6, 0), -0.3 * k, 2.1, tint=(0.4, 0.34, 0.32)) if k > 0 else None
for i, (k, y, w) in enumerate(((-1, 0.4, 1.0), (1, 0.9, 1.15), (-1, -1.6, 0.9), (1, -5.4, 1.0), (-1, -5.6, 1.2), (1, 4.3, 0.85))):  # where the lava spits
    mark('spout', (k * 8.1 - 1.3, y, -0.2), (k * 8.1 + 1.3, y, -0.2), (k * 8.1 + 1.3, y, 3.9), (k * 8.1 - 1.3, y, 3.9), speed=w)
lamp((0, -3, 9), 230, (1, 0.8, 0.7), 'steady', 8, 'AREA', to=(0, 0, 0))
lamp((0, 1, 7.5), 120, (1, 0.7, 0.55), 'steady', 5, 'AREA', to=(0, 6, 1.5))
save('lavahall', '/w/rooms')
