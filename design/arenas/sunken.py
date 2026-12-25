"""A temple under the sea: broken columns, light that ripples down from the waves, plants that glow."""
import random
from kit import *
reset()
world((0.02, 0.12, 0.16), 0.7)
r = random.Random(11)
stone, floor = tex('marble_01', 0.3, (0.34, 0.5, 0.48), rough=0.6), tex('mossy_cobblestone', 0.16, (0.2, 0.36, 0.36), rough=0.6)
sand, rock = tex('coast_sand_01', 0.2, (0.3, 0.42, 0.36), rough=0.9), tex('rock_wall_10', 0.3, (0.24, 0.38, 0.38), bump=1.6)
gold = plain((0.6, 0.45, 0.17), 0.35, 1)
SEA = (0.25, 0.9, 1)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=190, y_subdivisions=180, size=1, location=(0, 0, -0.12))
g = bpy.context.object
g.scale = (46, 44, 1)
bpy.ops.object.transform_apply(scale=True)
from mathutils import noise
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 7.6, abs(y) / 5) - 1)
    v.co.z = noise.noise((x * 0.5, y * 0.5, 0)) * 0.1 + min(2.4, far * 1.6 * (0.7 + noise.noise((x * 0.4, y * 0.4, 3)))) - 0.12
g.data.materials.append(sand); bpy.ops.object.shade_smooth()
box((0, -0.6, -0.4), (15.2, 11, 0.4), floor, bevel=0.1)
ring((0, -0.7, 0.0), 3.6, 0.07, gold); ring((0, -0.7, 0.0), 1.5, 0.05, gold)
for i in range(12):  # a star of rays in the floor
    a = i * math.pi / 6
    pipe([(1.6 * math.cos(a), 1.6 * math.sin(a) - 0.7, 0), (3.5 * math.cos(a), 3.5 * math.sin(a) - 0.7, 0)], 0.03, gold)


def column(x, y, h=5.2, broken=False, lean=0.0):
    box((x, y, -0.1), (1.3, 1.3, 0.35), stone, bevel=0.06)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.48, depth=h, location=(x + lean * h / 2, y, h / 2 + 0.2), rotation=(0, lean, 0))
    o = bpy.context.object
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 - 0.09 * abs(math.sin(a * 10)) ** 0.7
        v.co.x *= k; v.co.y *= k
        if broken and v.co.z > 0:
            v.co.z += 0.35 * math.sin(a * 2 + x) + 0.12 * math.sin(a * 7)
    o.data.materials.append(stone)
    if not broken:
        ring((x + lean * h, y, h + 0.15), 0.52, 0.1, stone); box((x + lean * h, y, h + 0.2), (1.35, 1.35, 0.35), stone, bevel=0.06)


for x, h, br in ((-8.6, 5.2, 0), (-5.6, 5.2, 0), (-3.0, 5.2, 0), (3.0, 5.2, 0), (5.6, 3.1, 1), (8.6, 5.2, 0)):
    column(x, 5.4, h, bool(br))
box((-5.7, 5.4, 5.5), (7.4, 1.3, 0.7), stone, bevel=0.08); box((0, 5.4, 5.5), (4.0, 1.3, 0.7), stone, bevel=0.08, tilt=(0, 0.03))
column(-8.7, 1.4, 2.2, True); column(8.8, 1.4, 5.2, lean=-0.06); column(-8.8, -2.6, 5.2); column(8.8, -3.0, 1.7, True); column(-8.7, -6.2, 2.4, True)
tube((7.6, 3.4, 0.35), 0.46, 3.0, stone, rot=(math.pi / 2, 0, 1.1))
# ---- the idol on its steps, with a light behind it
for i in range(3):
    box((0, 5.0 + i * 0.35, i * 0.28), (4.6 - i * 0.8, 2.0 - i * 0.5, 0.28), stone, bevel=0.05)
model('gothic_statue', (0, 5.6, 0.84), 0, 3.0, tint=(0.5, 0.75, 0.72)); ring((0, 6.0, 3.0), 1.2, 0.08, gold, rot=(math.pi / 2, 0, 0))
lamp((0, 6.4, 3.0), 260, (0.3, 1, 0.85), 'live', 0.5); lamp((0, 4.0, 1.6), 60, (0.3, 1, 0.9), 'live', 0.4)
mark('pulse', (-1.9, 6.1, 1.2), (1.9, 6.1, 1.2), (1.9, 6.1, 4.9), (-1.9, 6.1, 4.9), color=[0.06, 0.4, 0.36], speed=0.6)
# ---- rocks, corals, shells, a chest
def spot():
    while True:
        x, y = r.uniform(-9.6, 9.6), r.uniform(-6.6, 6.6)
        if (abs(x) > 7.5 or y > 5.2) and abs(x) > 2.6:
            return x, y, 0.0
for i in range(16):
    model('boulder_01', spot(), r.random() * 6, height=r.uniform(0.4, 1.3), tint=(0.35, 0.55, 0.52))
for i in range(5):
    model('lambis_shell', spot(), r.random() * 6, width=0.6)
for i in range(16):
    model('fern_02', spot(), r.random() * 6, width=r.uniform(1.0, 1.9), tint=(0.25, 0.7, 0.62))


def coral(x, y, c, k, h):
    m = plain(tuple(v * 0.35 for v in c), 0.5, glow=c, k=k * 0.22)
    def grow(p, d, l, w, n):
        q = (p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l)
        pipe([p, q], w, m); ball(q, w * 1.25, m)
        for _ in range(2 if n else 0):
            e = Vector((d[0] + r.uniform(-0.8, 0.8), d[1] + r.uniform(-0.5, 0.5), d[2] + r.uniform(0, 0.3))).normalized()
            grow(q, e, l * 0.75, w * 0.75, n - 1)
    for i in range(3):
        grow((x + 0.2 * i - 0.2, y, 0), (r.uniform(-0.3, 0.3), 0, 0.95), h * 0.38, 0.07, 3)
    lamp((x, y - 0.4, h * 0.7), 22, c, 'steady', 0.3)


for a in ((-7.6, 4.2, (1, 0.25, 0.4), 0.5, 1.5), (7.0, 4.7, (0.9, 0.35, 0.9), 0.5, 1.4), (8.4, -0.8, (1, 0.45, 0.15), 0.45, 1.3), (-8.3, -0.6, (0.3, 0.8, 1), 0.6, 1.4), (-8.2, -4.6, (0.9, 0.35, 0.9), 0.5, 1.2), (8.4, -5.0, (1, 0.25, 0.4), 0.5, 1.3), (-4.3, 5.9, (0.3, 0.8, 1), 0.6, 1.3)):
    coral(*a)
model('treasure_chest', (7.9, -2.0, 0), -1.0, 1.0, tint=(0.5, 0.75, 0.7)); model('antique_ceramic_vase_01', (-7.9, 2.6, 0), 1, 1.1, tint=(0.6, 0.8, 0.75)); model('antique_ceramic_vase_01', (4.4, 5.4, 0), 2, 1.2, tint=(0.6, 0.8, 0.75))
# ---- light from above, and its ripples on the floor
lamp((-4, 5, 16), 2.4, (0.45, 0.95, 1), 'steady', 0.05, 'SUN', to=(0, -1, 0)); lamp((0, -2, 9), 240, SEA, 'steady', 8, 'AREA', to=(0, 0, 0))
mark('water', (-9.4, -6.6, 0.02), (9.4, -6.6, 0.02), (9.4, 5.0, 0.02), (-9.4, 5.0, 0.02), color=[0.1, 0.34, 0.36])
mark('shaft', (-8.5, 2, 0), (1.5, 2, 0), (-1.0, 7, 8), (-10.5, 7, 8), color=[0.07, 0.28, 0.32]); mark('shaft', (0.5, 1, 0), (8.0, 1, 0), (6.0, 7, 8), (-1.0, 7, 8), color=[0.06, 0.22, 0.27])
save('sunken', '/w/rooms')
