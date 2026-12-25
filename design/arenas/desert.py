"""A ruin in the desert at sundown: sandstone, dunes that came in through the walls, fire bowls."""
import random
from kit import *
reset()
world((0.3, 0.22, 0.24), 0.5)
r = random.Random(9)
sand, floor = tex('sand_01', 0.16, (0.62, 0.42, 0.27), rough=0.95), tex('large_sandstone_blocks_01', 0.15, (0.5, 0.36, 0.25))
stone, carved = tex('sandstone_blocks_05', 0.24, (0.62, 0.45, 0.31)), tex('large_sandstone_blocks_01', 0.3, (0.6, 0.42, 0.28))
gold, dark, blue = plain((0.8, 0.52, 0.18), 0.3, 1), plain((0.02, 0.012, 0.008), 0.95), plain((0.02, 0.16, 0.24), 0.4)
SUN = (1, 0.6, 0.3)
box((0, -0.5, -0.4), (15.6, 12, 0.4), floor, bevel=0.05)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=170, y_subdivisions=130, size=1, location=(0, 0, -0.14))
g = bpy.context.object
g.scale = (40, 30, 1)
bpy.ops.object.transform_apply(scale=True)
from mathutils import noise
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 6.6, abs(y + 0.3) / 4.8) - 1)
    v.co.z = min(1.7, far * 2.1 * (0.55 + 0.9 * noise.noise((x * 0.35, y * 0.35, 2)))) + 0.025 * math.sin(x * 5 + 3 * noise.noise((x * 0.5, y * 0.5, 0))) * min(1, far * 6) - 0.02
g.data.materials.append(sand); bpy.ops.object.shade_smooth()
# a sun of blue and gold in the floor
ring((0, -0.7, 0), 3.5, 0.06, gold); ring((0, -0.7, 0), 1.2, 0.05, gold); tube((0, -0.7, -0.03), 1.15, 0.04, blue, n=80)
for i in range(16):
    a = i * math.pi / 8
    pipe([(1.3 * math.cos(a - 0.13), 1.3 * math.sin(a - 0.13) - 0.7, 0), (3.3 * math.cos(a), 3.3 * math.sin(a) - 0.7, 0), (1.3 * math.cos(a + 0.13), 1.3 * math.sin(a + 0.13) - 0.7, 0)], 0.028, gold)
# ---- the gate at the back, a wall broken on both sides
for k in (-1, 1):
    for i in range(6):  # each side leans in, block on block
        box((k * (2.35 - i * 0.06), 6.0, i * 0.85), (1.9 - i * 0.12, 1.3 - i * 0.06, 0.85), carved, bevel=0.04)
    for i, h in enumerate((4.1, 3.5, 2.5, 1.7)):
        box((k * (4.1 + i * 1.7), 6.3, 0), (1.72, 0.9, h + r.uniform(-0.2, 0.2)), stone, bevel=0.07)
box((0, 6.0, 4.3), (5.0, 1.35, 0.9), carved, bevel=0.06); box((0, 5.9, 5.2), (5.6, 1.6, 0.3), stone, bevel=0.06)
ring((0, 5.28, 4.75), 0.4, 0.07, gold, rot=(math.pi / 2, 0, 0)); ball((0, 5.3, 4.75), 0.26, gold)
for k in (-1, 1):  # wings beside the disc
    for i in range(5):
        pipe([(k * 0.5, 5.28, 4.95 - i * 0.09), (k * (2.0 - i * 0.24), 5.28, 4.98 - i * 0.15)], 0.045, gold)
box((0, 6.4, 0), (2.9, 0.1, 4.3), dark, bevel=0)
lamp((0, 5.9, 1.2), 120, (1, 0.5, 0.18), 'live', 0.4); mark('pulse', (-1.6, 5.9, 0), (1.6, 5.9, 0), (1.6, 5.9, 3.6), (-1.6, 5.9, 3.6), color=[0.3, 0.13, 0.04], speed=0.8)


def column(x, y, h, broken=False):
    tube((x, y, -0.1), 0.75, 0.35, stone, bevel=0.05)
    n = int(h / 0.8)
    for i in range(n):
        o = tube((x + r.uniform(-0.03, 0.03), y + r.uniform(-0.03, 0.03), 0.25 + i * 0.8), 0.52 - i * 0.012, 0.79, stone, top=0.515 - i * 0.012, bevel=0.03)
    if not broken:
        tube((x, y, 0.25 + n * 0.8), 0.5, 0.6, carved, top=0.85, bevel=0.03); box((x, y, 0.85 + n * 0.8), (1.5, 1.5, 0.3), stone, bevel=0.05)
    else:
        tube((x, y, 0.22 + n * 0.8), 0.5, 0.4, stone, top=0.3, n=9)


column(-8.6, 3.4, 4.8); column(8.6, 3.4, 4.0); column(-8.7, -0.4, 2.4, True); column(8.7, -0.8, 4.8); column(-8.7, -4.4, 4.8); column(8.7, -4.9, 1.6, True)
tube((-7.0, 1.6, 0.5), 0.5, 2.6, stone, rot=(math.pi / 2, 0, 0.7), bevel=0.03)
for k in (-1, 1):  # two obelisks beside the gate, with golden tips
    tube((k * 4.6, 4.7, 0), 0.55, 3.9, carved, top=0.36, n=4); tube((k * 4.6, 4.7, 3.9), 0.36, 0.55, gold, top=0.01, n=4); box((k * 4.6, 4.7, -0.05), (1.3, 1.3, 0.35), stone, bevel=0.05)
for x, y in ((-3.1, 4.6), (3.1, 4.6), (-7.2, -2.4), (7.3, 1.2)):  # fire bowls
    tube((x, y, 0), 0.4, 0.95, carved, top=0.28); tube((x, y, 0.95), 0.25, 0.32, gold, top=0.56)
    lamp((x, y - 0.1, 2.0), 150, (1, 0.45, 0.14), 'live', 0.25); mark('fire', (x - 0.5, y, 1.2), (x + 0.5, y, 1.2), (x, y, 2.4))
for i, (x, y, h) in enumerate(((-6.2, 5.0, 1.2), (-5.7, 5.4, 0.8), (6.3, 5.1, 1.1), (7.5, -2.8, 1.0), (7.9, -2.3, 0.7), (-7.6, -5.4, 0.9))):
    model('antique_ceramic_vase_01', (x, y, 0.05), i * 1.3, h, tint=(0.8, 0.55, 0.38))
for x, y, h in ((-7.4, 4.5, 0.8), (7.2, 4.0, 0.7), (-8.9, 1.6, 0.9), (8.0, -6.0, 0.7), (6.7, 5.6, 0.6)):
    model('boulder_01', (x, y, 0), x, height=h, tint=(1.1, 0.75, 0.5))
model('quiver_tree_01', (-9.6, 5.6, 0.6), 0.6, 4.6); model('quiver_tree_01', (9.9, 1.2, 0.6), 2.4, 4.0)
model('treasure_chest', (7.4, -4.4, 0.05), -1.2, 0.95); model('kite_shield', (-7.5, -3.9, 0.3), 1.1, 1.2, tilt=(0.9, 0))
# ---- signs cut into the gate, a canopy, carpets and jars of traders, blocks that fell, tiles in the floor
for k in (-1, 1):
    for j in range(8):
        z, x = 0.45 + j * 0.42, k * (2.35 - 0.03 * j)
        for i in range(3):
            u, w = x - 0.42 + i * 0.42, r.randrange(4)
            if w == 0: ring((u, 5.33, z), 0.11, 0.024, gold, rot=(math.pi / 2, 0, 0))
            elif w == 1: pipe([(u - 0.13, 5.33, z), (u - 0.05, 5.33, z + 0.12), (u + 0.05, 5.33, z - 0.06), (u + 0.13, 5.33, z + 0.08)], 0.022, gold)
            elif w == 2: box((u, 5.34, z - 0.12), (0.09, 0.05, 0.25), gold, bevel=0.01)
            else: pipe([(u - 0.12, 5.33, z - 0.1), (u, 5.33, z + 0.12), (u + 0.12, 5.33, z - 0.1)], 0.022, gold)
rug = lambda c: tex('quatrefoil_jacquard_fabric', 0.7, c, rough=1)
for k in (-1, 1):
    for x, y in ((k * 6.1, 4.3), (k * 9.0, 2.2)):
        tube((x if abs(x) < 7 else k * 8.0, y, 0), 0.05, 2.9, tex('dark_wood', 0.6, (0.6, 0.45, 0.35)), n=12)
    cloth((k * 6.0, 4.4, 2.95), (k * 8.1, 2.1, 2.95), 0.75, rug((0.5, 0.08, 0.05) if k < 0 else (0.05, 0.2, 0.32)), 7, 0.08, sag=0.25, point=0.1)
    box((k * 7.4, 3.0, 0.02), (1.9, 1.3, 0.03), rug((0.45, 0.07, 0.04) if k > 0 else (0.06, 0.18, 0.3)), turn=-0.8 * k, bevel=0.01)
for i, (n, x, y, h) in enumerate((('brass_pot_01', -7.0, 3.3, 0.5), ('brass_vase_03', -7.7, 2.7, 0.9), ('brass_vase_01', 7.0, 3.2, 0.7), ('jug_01', 7.6, 2.8, 0.5), ('jug_01', -6.7, -4.8, 0.55), ('brass_vase_03', 6.7, -5.7, 0.9), ('wooden_crate_01', 8.3, 2.3, 0.7), ('brass_pot_01', 2.0, 4.6, 0.5), ('brass_vase_01', -2.0, 4.6, 0.7))):
    model(n, (x, y, 0.04), i, h)
for i in range(16):
    k = r.choice((-1, 1)); box((k * r.uniform(6.9, 9.2), r.uniform(-6.6, 4.0), -0.05), (r.uniform(0.35, 0.8), r.uniform(0.3, 0.6), r.uniform(0.25, 0.5)), carved, turn=r.uniform(0, 3), tilt=(r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3)), bevel=0.05)
border(13.6, 9.6, -0.6, gold, 0.68, 0.0)
for i in range(32):  # tiles of blue between two rings
    a = i * math.pi / 16; box((3.78 * math.cos(a), 3.78 * math.sin(a) - 0.7, -0.01), (0.22, 0.5, 0.02), blue if i % 2 else gold, turn=a, bevel=0)
ring((0, -0.7, 0), 4.05, 0.04, gold); ring((0, -0.7, 0), 0.6, 0.03, gold)
for x, y in ((-9.0, -2.6), (9.0, -3.2), (-6.4, 5.9), (5.4, 5.9), (-8.4, 5.0)):
    for i in range(16):
        a = r.uniform(0, 6.28); h = r.uniform(0.4, 0.9); pipe([(x, y, 0), (x + 0.12 * math.cos(a), y + 0.12 * math.sin(a), h * 0.6), (x + 0.4 * math.cos(a), y + 0.4 * math.sin(a), h)], 0.012, plain((0.28, 0.26, 0.09), 0.8))
lamp((-9, 7, 7.5), 4.6, SUN, 'steady', 0.02, 'SUN', to=(0, 0, 0)); lamp((0, -3, 9), 170, (0.85, 0.75, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
mark('shaft', (-7, 1.5, 0), (4, 1.5, 0), (-1, 6.5, 6.5), (-11, 6.5, 6.5), color=[0.3, 0.16, 0.07])
save('desert', '/w/rooms')
