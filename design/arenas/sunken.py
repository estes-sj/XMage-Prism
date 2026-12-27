"""A temple under the sea: broken columns, light that ripples down from the waves, plants that glow."""
import random
from kit import *
reset()
world((0.015, 0.09, 0.17), 0.75)
r = random.Random(11)
stone, floor = tex('marble_01', 0.3, (0.48, 0.62, 0.64), rough=0.6), tex('mossy_cobblestone', 0.16, (0.3, 0.47, 0.54), rough=0.5)
sand, rock = tex('coast_sand_01', 0.2, (0.2, 0.42, 0.46), rough=0.9), tex('rock_wall_10', 0.3, (0.42, 0.46, 0.46), bump=1.6)
gold = plain((0.6, 0.45, 0.17), 0.35, 1)
SEA = (0.25, 0.9, 1)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=190, y_subdivisions=180, size=1, location=(0, 0, -0.12))
g = bpy.context.object
g.scale = (46, 44, 1)
bpy.ops.object.transform_apply(scale=True)
from mathutils import noise
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 7.6, y / 5) - 1)  # level toward the seat, where the room meets its mirror image
    v.co.z = noise.noise((x * 0.5, y * 0.5, 0)) * 0.1 + min(2.4, far * 1.6 * (0.7 + noise.noise((x * 0.4, y * 0.4, 3)))) - 0.12
g.data.materials.append(sand); bpy.ops.object.shade_smooth()
box((0, -1.4, -0.4), (15.2, 12.6, 0.4), floor, bevel=0.1)  # past the end of the room: the paving goes on in the mirror image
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
    model('boulder_01', spot(), r.random() * 6, height=r.uniform(0.4, 1.3), tint=(0.5, 0.56, 0.54))
for i in range(5):
    model('lambis_shell', spot(), r.random() * 6, width=0.6)
for i in range(16):
    model('fern_02', spot(), r.random() * 6, width=r.uniform(1.0, 1.9), tint=r.choice(((0.3, 0.75, 0.45), (0.75, 0.35, 0.6), (0.8, 0.6, 0.25))))


def coral(x, y, c, k, h):
    m, tip = tex('rock_wall_10', 1.6, tuple(0.12 + 0.8 * v for v in c), rough=0.7, bump=1.4), plain(tuple(0.4 + 0.55 * v for v in c), 0.5, glow=c, k=k * 0.5)
    def grow(p, d, l, w, n):
        q = (p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l)
        pipe([p, q], w, m); ball(q, w * (1.12 if n else 1.35), m if n else tip)
        for _ in range(2 if n else 0):
            e = Vector((d[0] + r.uniform(-0.8, 0.8), d[1] + r.uniform(-0.5, 0.5), d[2] + r.uniform(0, 0.3))).normalized()
            grow(q, e, l * 0.75, w * 0.75, n - 1)
    for i in range(3):
        grow((x + 0.2 * i - 0.2, y, 0), (r.uniform(-0.3, 0.3), 0, 0.95), h * 0.33, 0.085, 4)
    lamp((x, y - 0.4, h * 0.7), 22, c, 'steady', 0.3)


for a in ((-7.6, 4.2, (1, 0.25, 0.4), 0.5, 1.5), (7.0, 4.7, (0.9, 0.35, 0.9), 0.5, 1.4), (8.4, -0.8, (1, 0.45, 0.15), 0.45, 1.3), (-8.3, -0.6, (0.3, 0.8, 1), 0.6, 1.4), (-8.2, -4.6, (0.9, 0.35, 0.9), 0.5, 1.2), (8.4, -5.0, (1, 0.25, 0.4), 0.5, 1.3), (-4.3, 5.9, (0.3, 0.8, 1), 0.6, 1.3)):
    coral(*a)


def fan(x, y, w, c, turn):
    """a sea fan: a flat net of twigs that grows in one plane"""
    m = plain(c, 0.7, glow=c, k=0.05)
    def twig(p, a, l, t, n):
        q = (p[0] + math.sin(a) * l, p[1] + math.cos(a) * l)
        pipe([(x + p[0] * math.cos(turn), y + p[0] * math.sin(turn), p[1]), (x + q[0] * math.cos(turn), y + q[0] * math.sin(turn), q[1])], t, m)
        if n:
            for d in (-1, 0.15, 1) if n % 2 else (-1, 1):
                twig(q, a + d * r.uniform(0.25, 0.5), l * r.uniform(0.72, 0.9), t * 0.72, n - 1)
    for a in (-0.7, -0.25, 0.25, 0.7):
        twig((0, 0), a, w * 0.3, 0.03, 5)


for a in ((-6.5, 5.0, 1.5, (0.6, 0.12, 0.3), 0.3), (8.6, 1.2, 1.5, (0.75, 0.3, 0.08), 1.2), (-8.9, -3.6, 1.3, (0.75, 0.45, 0.1), 1.8), (4.9, 5.7, 1.3, (0.45, 0.12, 0.5), -0.2), (8.9, -6.0, 1.2, (0.6, 0.12, 0.3), 1.5)):
    fan(*a)
for i in range(16):  # brain corals and sponges between the rocks
    x, y, _ = spot(); c = r.choice(((0.65, 0.5, 0.2), (0.5, 0.25, 0.45), (0.2, 0.5, 0.45), (0.7, 0.35, 0.22)))
    if i % 2:
        ball((x, y, 0.05), r.uniform(0.22, 0.42), tex('rock_wall_10', 1.3, c, rough=0.8, bump=2.2), 0.7)
    else:
        for j in range(5):
            tube((x + r.uniform(-0.25, 0.25), y + r.uniform(-0.2, 0.2), -0.05), 0.06, r.uniform(0.35, 0.85), tex('rock_wall_10', 1.6, c, rough=0.8, bump=1.6), top=0.11, n=14)
model('treasure_chest', (7.9, -2.0, 0), -1.0, 1.0, tint=(0.5, 0.75, 0.7)); model('antique_ceramic_vase_01', (-7.9, 2.6, 0), 1, 1.1, tint=(0.6, 0.8, 0.75)); model('antique_ceramic_vase_01', (4.4, 5.4, 0), 2, 1.2, tint=(0.6, 0.8, 0.75))
# ---- weed that stands in the current, jellyfish, jars and coins of a wreck, bubbles
weed = plain((0.03, 0.22, 0.12), 0.6, glow=(0.01, 0.1, 0.06), k=0.3)
for cx, cy in ((-8.9, 3.6), (9.0, 2.4), (-8.0, -3.4), (8.2, -4.0), (-6.7, 5.5), (6.4, 5.6), (-9.0, -5.6), (9.1, -6.2), (-9.2, 0.6)):
    for i in range(9):
        x, y, h, a = cx + r.uniform(-0.5, 0.5), cy + r.uniform(-0.4, 0.4), r.uniform(0.9, 2.3), r.uniform(0, 6)
        q = [(x + 0.16 * math.sin(a + j * 0.9) * j / 3, y, -0.1 + h * j / 7) for j in range(8)]; pipe(q, 0.022, weed)
        for p in q[1:]:
            for _ in range(3):
                leaf(p, 0.24, weed, r)
JELLY = ((-6.4, 3.0, 2.9, (0.35, 0.8, 1), 5.2), (6.8, 2.8, 3.2, (0.95, 0.5, 1), 5.8), (-7.7, -2.0, 2.3, (0.95, 0.55, 0.9), 4.2), (7.8, -3.4, 2.4, (0.4, 0.95, 0.95), 4.4), (3.4, 5.0, 3.5, (0.45, 0.85, 1), 3.4))
for x, y, z, c, _ in JELLY:  # their light stays, they swim in the client
    lamp((x, y - 0.4, z - 0.5), 22, c, 'steady', 0.5)
for x, y, h, t in ((-6.9, 4.7, 0.9, 1.4), (6.2, 4.9, 1.0, 1.3), (-7.4, -5.2, 0.9, 1.45), (7.1, -5.5, 0.8, 0)):
    model('antique_ceramic_vase_01', (x, y, 0.1), h * 7, h, tilt=(t, 0.3), tint=(0.6, 0.8, 0.75))
for i in range(70):  # coins from the chest
    tube((7.4 + r.gauss(0, 0.45), -2.1 + r.gauss(0, 0.45), 0.02 + 0.03 * r.random()), 0.075, 0.02, gold, rot=(r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3), 0), n=14)
model('kite_shield', (-3.6, 4.6, 0.05), 0.5, 1.3, tilt=(-1.1, 0), tint=(0.5, 0.75, 0.7)); model('antique_estoc', (3.4, 4.5, 0.0), 0.5, 1.4, tilt=(0.25, 0.2), tint=(0.5, 0.75, 0.7))
for i in range(12):  # waves between the rays
    a = i * math.pi / 6 + math.pi / 12; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) + w * math.cos(a) - 0.7, 0.0); pipe([f(2.0 + 0.2 * j, 0.09 * math.sin(j * 1.57)) for j in range(6)], 0.02, gold)
border(14.6, 10.4, -0.6, gold, 0.65, 0.0)
# ---- light from above, and its ripples on the floor
lamp((-4, 5, 16), 2.4, (0.72, 0.95, 1), 'steady', 0.05, 'SUN', to=(0, -1, 0)); lamp((0, -2, 9), 240, SEA, 'steady', 8, 'AREA', to=(0, 0, 0))
mark('water', (-9.4, -6.6, 0.02), (9.4, -6.6, 0.02), (9.4, 5.0, 0.02), (-9.4, 5.0, 0.02), color=[0.1, 0.34, 0.36])
mark('shaft', (-8.5, 2, 0), (1.5, 2, 0), (-1.0, 7, 8), (-10.5, 7, 8), color=[0.07, 0.28, 0.32]); mark('shaft', (0.5, 1, 0), (8.0, 1, 0), (6.0, 7, 8), (-1.0, 7, 8), color=[0.06, 0.22, 0.27])
for cx, cy, w, h in ((-8.9, 3.6, 0.9, 2.3), (9.0, 2.4, 0.9, 2.3), (-8.0, -3.4, 0.9, 2.3), (8.2, -4.0, 0.9, 2.3), (-6.7, 5.5, 0.9, 2.3), (6.4, 5.6, 0.9, 2.3), (-9.0, -5.6, 0.9, 2.3), (9.1, -6.2, 0.9, 2.3), (-9.2, 0.6, 0.9, 2.3), (-7.6, 4.2, 0.8, 1.5), (7.0, 4.7, 0.8, 1.4), (8.4, -0.8, 0.8, 1.3), (-8.3, -0.6, 0.8, 1.4), (-8.2, -4.6, 0.8, 1.2), (8.4, -5.0, 0.8, 1.3), (-4.3, 5.9, 0.8, 1.3)):
    mark('sway', (cx - w, cy, 0), (cx + w, cy, 0), (cx + w, cy, h * 1.1), (cx - w, cy, h * 1.1), speed=round(r.uniform(0.7, 1.1) * (1 if w > 0.85 else 0.7), 2))
for x, y, w, h in ((-8.2, 4.4, 0.9, 5.0), (8.4, -1.0, 0.9, 4.6), (1.5, 5.2, 0.7, 4.4), (-8.3, -4.4, 0.9, 4.4), (5.7, 4.2, 0.6, 4.6), (7.9, -2.1, 0.5, 4.0), (-5.0, 5.0, 0.6, 4.6)):
    mark('bubbles', (x - w, y, 0.2), (x + w, y, 0.2), (x + w, y, h), (x - w, y, h), color=[0.3, 0.85, 0.95], speed=round(r.uniform(0.8, 1.3), 2))
for x, y, z, c, s in JELLY:
    mark('jelly', (x - s * 0.62, y, z - s / 2), (x + s * 0.62, y, z - s / 2), (x + s * 0.62, y, z + s / 2), (x - s * 0.62, y, z + s / 2), color=[round(0.95 * v, 3) for v in c], speed=round(r.uniform(0.8, 1.3), 2))
mark('under', (-9.4, -6.6, 0.04), (9.4, -6.6, 0.04), (9.4, 5.0, 0.04), (-9.4, 5.0, 0.04), speed=0.8)
age(0.35, 0.6, (0.2, 0.32, 0.3))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('mossy_cobblestone', 0.16)
save('sunken', '/w/rooms')
