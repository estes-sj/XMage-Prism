"""A temple above the clouds at dusk: white columns, a still basin, the last sun between them."""
import random
from kit import *
reset()
world((0.18, 0.16, 0.3), 0.55)
r = random.Random(5)
white, floor = tex('marble_01', 0.3, (0.75, 0.7, 0.68), rough=0.35), tex('marble_01', 0.22, (0.5, 0.45, 0.5), rough=0.2, bump=0.4)
gold, blue = plain((0.8, 0.53, 0.2), 0.26, 1), plain((0.05, 0.08, 0.2), 0.3)
SUN = (1, 0.62, 0.32)
B = 5.6
box((0, -0.8, -0.6), (19.6, 14, 0.6), floor, bevel=0.08)
for i in range(3):  # steps down into the clouds, at the back
    box((0, B + 0.75 + i * 0.6, -0.75 - i * 0.22), (20 + i, 0.7, 0.6), white, bevel=0.04)
# a sea of clouds: folds of round heaps, gold where the last sun meets them, violet between
from mathutils import noise
bpy.ops.mesh.primitive_grid_add(x_subdivisions=440, y_subdivisions=330, size=1, location=(0, 12, 0)); deep = bpy.context.object; deep.scale = (74, 56, 1); bpy.ops.object.transform_apply(location=True, scale=True)
def heap(x, y):  # round heads on larger round heads, like cauliflower; between them it falls into soft creases
    q = noise.noise_vector((x * 0.3, y * 0.3, 4)); x += 1.3 * q[0]; y += 1.3 * q[1]
    h = 1.7 * noise.noise((x * 0.09, y * 0.13, 7))
    for k, (f, a) in enumerate(((0.17, 2.0), (0.42, 0.85), (0.95, 0.36), (2.1, 0.13))):
        d = noise.voronoi((x * f + 9 * k, y * f * 1.15, 3.1 * k))[0]; h += a * (math.sqrt(max(0, 1 - 0.8 * d[0] ** 2)) - 0.6)
    return h
for v in deep.data.vertices:
    v.co.z = -4.4 + heap(v.co.x, v.co.y) * 1.05 + max(0, v.co.y - 16) * 0.05
puff = plain((0.86, 0.8, 0.8), 1, glow=(0.34, 0.2, 0.36), k=0.14); deep.data.materials.append(puff); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 42, 2), rotation=(math.pi / 2 - 0.5, 0, 0)); far = bpy.context.object; far.scale = (120, 60, 1); far.visible_shadow = False
far.data.materials.append(sky([(0.36, (0.1, 0.06, 0.22)), (0.5, (0.42, 0.16, 0.24)), (0.66, (0.8, 0.38, 0.2))], 0.16, 0.8, (1, 1, 3)))


def island(x, y, z, k, house):
    """a rock that floats, grass on its head, a small temple or a tree, and water that falls off its edge"""
    turf = plain((0.12, 0.24, 0.06), 0.95)
    for i in range(6):
        a, d = i * 1.05 + x, 0.0 if i == 0 else 0.5 * k
        tube((x + d * math.cos(a), y + d * math.sin(a), z), 0.1 * k, (1.5 if i == 0 else 0.9) * k, cliff, top=(0.85 if i == 0 else 0.55) * k, n=9)
        for p in bpy.context.object.data.polygons:
            p.use_smooth = False
        ball((x + d * math.cos(a), y + d * math.sin(a), z + (1.5 if i == 0 else 0.9) * k - 0.02), (0.84 if i == 0 else 0.54) * k, turf, 0.22)
    top = z + 1.62 * k
    if house:
        tube((x, y, top), 0.56 * k, 0.08 * k, white, n=24)
        for i in range(8):
            a = i * math.pi / 4 + 0.2; tube((x + 0.45 * k * math.cos(a), y + 0.45 * k * math.sin(a), top + 0.07 * k), 0.055 * k, 0.75 * k, white, n=10)
        tube((x, y, top + 0.8 * k), 0.56 * k, 0.1 * k, white, n=24); ball((x, y, top + 0.88 * k), 0.47 * k, gold, 0.75)
    else:
        model('quiver_tree_01', (x, y, top - 0.05), x, height=1.3 * k, tint=(0.9, 0.8, 0.7))
    pipe([(x + 0.72 * k, y - 0.42 * k, z + 1.42 * k), (x + 0.86 * k, y - 0.5 * k, z + 1.2 * k), (x + 0.9 * k, y - 0.52 * k, z - 1.4 * k)], 0.045 * k, plain((0.75, 0.82, 0.95), 0.2, glow=(0.6, 0.6, 0.9), k=0.25))


cliff = tex('rock_wall_10', 0.4, (0.62, 0.5, 0.5), bump=1.5)
island(-2.9, 10.6, -2.9, 1.15, True); island(3.3, 12.6, -3.2, 1.0, False); island(-11.6, 9.8, -3.0, 1.1, False); island(11.8, 5.2, -3.4, 1.05, True); island(-12.6, 0.4, -3.6, 0.9, True)


def column(x, y, h=5.2, broken=None):
    box((x, y, 0), (1.25, 1.25, 0.25), white, bevel=0.03); ring((x, y, 0.33), 0.5, 0.1, white)
    H = broken or h
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.46, depth=H - 0.4, location=(x, y, 0.4 + (H - 0.4) / 2))
    o = bpy.context.object
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 - 0.09 * abs(math.sin(a * 10)) ** 0.7
        v.co.x *= k; v.co.y *= k
        if broken and v.co.z > 0:
            v.co.z += 0.3 * math.sin(a * 2 + x) + 0.1 * math.sin(a * 7)
    o.data.materials.append(white)
    if not broken:
        ring((x, y, h), 0.5, 0.09, gold); box((x, y, h + 0.05), (1.3, 1.3, 0.3), white, bevel=0.04)


for x in (-8.6, -5.2, 5.2, 8.6):
    column(x, B - 0.2)
box((-6.9, B - 0.2, 5.5), (5.2, 1.2, 0.6), white, bevel=0.05); box((6.9, B - 0.2, 5.5), (5.2, 1.2, 0.6), white, bevel=0.05)
for k in (-1, 1):
    column(k * 8.8, 1.6); column(k * 8.8, -2.2, broken=2.3 if k > 0 else None); column(k * 8.8, -6.0)
# the basin at the back
tube((0, 4.3, 0), 1.9, 0.5, white, n=80, bevel=0.06); ring((0, 4.3, 0.5), 1.8, 0.1, gold); tube((0, 4.3, 0.42), 1.7, 0.03, plain((0.02, 0.05, 0.1), 0.02, glow=(0.03, 0.06, 0.12), k=0.6), n=80)
mark('water', (-1.35, 3.2, 0.47), (1.35, 3.2, 0.47), (1.35, 5.4, 0.47), (-1.35, 5.4, 0.47), color=[0.75, 0.5, 0.34])
tube((0, 4.3, 0.4), 0.22, 0.9, white, top=0.16); model('marble_bust_01', (0, 4.3, 1.25), 0, 1.35, tint=(0.95, 0.88, 0.85))
# the sun set in the floor
ring((0, -0.9, 0), 3.4, 0.05, gold); ring((0, -0.9, 0), 1.3, 0.05, gold)
for i in range(24):
    a = i * math.pi / 12
    L = 3.1 if i % 2 == 0 else 2.3
    pipe([(1.45 * math.cos(a - 0.09), 1.45 * math.sin(a - 0.09) - 0.9, 0.0), (L * math.cos(a), L * math.sin(a) - 0.9, 0.0), (1.45 * math.cos(a + 0.09), 1.45 * math.sin(a + 0.09) - 0.9, 0.0)], 0.026, gold)
# plants and lamps
for x, y in ((-6.9, 4.6), (6.9, 4.6), (-8.0, -4.2), (8.0, -0.3)):
    tube((x, y, 0), 0.34, 0.75, white, top=0.52, bevel=0.03); ring((x, y, 0.75), 0.5, 0.06, gold)
    model('fern_02', (x, y, 0.72), r.random() * 6, width=2.0, tint=(0.8, 0.9, 0.7))
for x, y in ((-3.2, 5.0), (3.2, 5.0), (-7.5, 0.0), (7.6, -4.3)):
    tube((x, y, 0), 0.34, 0.12, gold, bevel=0.02); tube((x, y, 0.1), 0.07, 1.5, gold); bowl((x, y, 1.85), 0.44, gold, None, 75, 2.4, x)
# ---- a key pattern round the floor, silk between the columns, creepers, gifts, benches
border(17.0, 11.6, -0.9, gold, 0.66, 0.0)
silk = plain((0.5, 0.16, 0.2), 0.75); green, stem = plain((0.09, 0.2, 0.05), 0.7), plain((0.1, 0.08, 0.04), 0.9)
for k in (-1, 1):
    cloth((k * 5.7, B - 0.25, 5.0), (k * 8.1, B - 0.25, 5.0), 0.9, silk, 6, 0.09, sag=0.5, air=1.1); cloth((k * 8.75, 1.0, 4.9), (k * 8.75, -1.6 if k < 0 else 0.4, 4.9), 0.8, silk, 5, 0.08, sag=0.4, air=1.1)
    for x, y, h in ((k * 5.2, B - 0.72, 3.6), (k * 8.35, -6.0, 3.0)):
        vine([(x + 0.4 * math.sin(i * 1.5), y - 0.25 + 0.2 * abs(math.sin(i * 1.5)), h * i / 5) for i in range(6)], stem, green, r, 0.22, 16)
    if k < 0:
        box((k * 7.1, 2.4, 0), (0.7, 2.0, 0.12), white, turn=0); box((k * 7.1, 2.4, 0.42), (0.75, 2.2, 0.12), white, bevel=0.03); [box((k * 7.1, 2.4 + d, 0.1), (0.5, 0.2, 0.34), white) for d in (-0.8, 0.8)]
    model('antique_ceramic_vase_01', (k * 2.35, 5.0, 0), k, 1.2, tint=(0.95, 0.75, 0.6)); model('brass_vase_03', (k * 7.4, -2.6, 0), 0, 1.0); model('brass_pot_01', (k * 7.8, 4.4, 0), 0, 0.5)
# a globe of the heavens in place of the right bench: hoops of gold on a marble foot, the sun in the middle
ax, ay = 7.15, 2.4
tube((ax, ay, 0), 0.72, 0.14, white, n=48, bevel=0.03); tube((ax, ay, 0.14), 0.56, 0.12, white, n=48, bevel=0.03); tube((ax, ay, 0.26), 0.2, 0.62, white, top=0.14, n=28); ring((ax, ay, 0.9), 0.17, 0.05, gold)
for i in range(3):
    a = i * 2.094; pipe(smooth([(ax + 0.12 * math.cos(a), ay + 0.12 * math.sin(a), 0.9), (ax + 0.5 * math.cos(a), ay + 0.5 * math.sin(a), 1.0), (ax + 0.86 * math.cos(a), ay + 0.86 * math.sin(a), 1.62)], 5), 0.035, gold)
for q, thick, rot in ((0.88, 0.045, (0, 0, 0)), (0.86, 0.03, (math.pi / 2, 0, 0.3)), (0.84, 0.03, (math.pi / 2, 0, 1.87)), (0.8, 0.04, (0.42, 0.1, 0)), (0.56, 0.018, (0.5, -0.4, 0)), (0.36, 0.015, (-0.3, 0.6, 0))):
    ring((ax, ay, 1.64), q, thick, gold, rot=rot)
pipe([(ax - 0.36, ay, 0.76), (ax + 0.36, ay, 2.52)], 0.018, gold); ball((ax, ay, 1.64), 0.15, plain((0.9, 0.55, 0.15), 0.25, 1, glow=(1, 0.6, 0.2), k=0.4)); ball((ax + 0.5, ay - 0.2, 1.8), 0.06, blue); ball((ax - 0.3, ay + 0.18, 1.53), 0.045, silk)
model('brass_goblets', (-1.4, 3.0, 0), 0.4, width=0.8); model('brass_vase_01', (1.3, 2.75, 0), 0.4, 0.7)
for i in range(130):  # petals the wind left
    x, y = r.uniform(-9, 9), r.uniform(-7, 5)
    if abs(x) > 5.6 or y > 2.6:
        leaf((x, y, 0.02), 0.11, plain((0.8, 0.45, 0.5), 0.7), r)
for i in range(24):
    a = i * math.pi / 12 + math.pi / 24; ball((3.22 * math.cos(a), 3.22 * math.sin(a) - 0.9, 0), 0.055, gold, 0.5)
for i in range(3):
    ring((0, -0.9, 0), 0.4 + 0.28 * i, 0.02, gold)
lamp((3, 24, 9), 4.2, SUN, 'steady', 0.03, 'SUN', to=(-1.2, 0, 0))
lamp((0, -3, 9), 170, (0.75, 0.72, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
mark('shaft', (-6.5, 2, 0), (6.5, 2, 0), (5.5, 7, 6), (-5.5, 7, 6), color=[0.26, 0.14, 0.07])
mark('ship', (-6.8, 12, -2.4), (6.8, 12, -2.4), (6.8, 12, 2.4), (-6.8, 12, 2.4), color=[1.0, 0.55, 0.4])
# ---- the walks at both sides, seen from above: beds of flowers, small pools, inlaid paving, cushions and a harp
q = random.Random(8)
soil, sea = plain((0.07, 0.045, 0.03), 0.95), plain((0.015, 0.06, 0.1), 0.03, glow=(0.03, 0.08, 0.14), k=0.5)
box((0, -0.8, -0.62), (26, 14, 0.6), floor, bevel=0.08)
def bed(x, y, w, d, colors):
    box((x, y, -0.02), (w, d, 0.34), white, bevel=0.05); box((x, y, 0.3), (w - 0.24, d - 0.24, 0.05), soil, bevel=0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            ball((x + sx * w / 2, y + sy * d / 2, 0.36), 0.11, gold)
    for i in range(int(w * d * 34)):
        px, py, h = x + q.uniform(-0.5, 0.5) * (w - 0.45), y + q.uniform(-0.5, 0.5) * (d - 0.45), q.uniform(0.12, 0.42)
        pipe([(px, py, 0.33), (px + 0.03, py, 0.35 + h)], 0.012, stem); leaf((px, py, 0.36), 0.24, green, q); leaf((px, py, 0.38), 0.2, green, q)
        c = plain(q.choice(colors), 0.6)
        for _ in range(5):
            leaf((px + 0.03, py, 0.36 + h), 0.15, c, q)
ROSE, BLUE = ((0.75, 0.16, 0.26), (0.9, 0.5, 0.55), (0.85, 0.75, 0.6)), ((0.2, 0.22, 0.75), (0.5, 0.42, 0.85), (0.85, 0.8, 0.9))
bed(-10.2, -4.1, 1.3, 2.5, ROSE); bed(10.2, -4.1, 1.3, 2.5, BLUE); bed(-10.3, 3.7, 1.2, 2.2, BLUE); bed(10.3, 3.7, 1.2, 2.2, ROSE)
for k in (-1, 1):  # a long pool with lilies, a spout at its head
    x, y = k * 10.4, -0.4
    box((x, y, -0.02), (1.5, 3.3, 0.26), white, bevel=0.05); box((x, y, 0.2), (1.24, 3.04, 0.06), sea, bevel=0.0); mark('water', (x - 0.6, y - 1.5, 0.28), (x + 0.6, y - 1.5, 0.28), (x + 0.6, y + 1.5, 0.28), (x - 0.6, y + 1.5, 0.28), color=[0.6, 0.42, 0.32])
    pipe([(x - 0.7, y - 1.6, 0.25), (x + 0.7, y - 1.6, 0.25), (x + 0.7, y + 1.6, 0.25), (x - 0.7, y + 1.6, 0.25), (x - 0.7, y - 1.6, 0.25)], 0.03, gold)
    for _ in range(9):
        px, py, w = x + q.uniform(-0.42, 0.42), y + q.uniform(-1.3, 1.3), q.uniform(0.1, 0.19); tube((px, py, 0.285), w, 0.012, green, n=18)
        if w > 0.14:
            [leaf((px, py, 0.3), 0.13, plain((0.95, 0.72, 0.78), 0.5), q) for _ in range(8)]
    border_x = k * 6.95
    for i in range(13):  # inlaid: a line of suns between gold bands
        y = -6.6 + i * 0.95; tube((border_x, y, 0.0), 0.2, 0.012, blue, n=24); ring((border_x, y, 0.008), 0.21, 0.018, gold); ball((border_x, y, 0.0), 0.05, gold, 0.4)
        [pipe([(border_x + 0.08 * math.cos(a), y + 0.08 * math.sin(a), 0.014), (border_x + 0.17 * math.cos(a), y + 0.17 * math.sin(a), 0.014)], 0.012, gold) for a in [j * math.pi / 4 for j in range(8)]]
    for d in (-0.36, 0.36):
        pipe([(border_x + d, -7, 0.005), (border_x + d, 5, 0.005)], 0.024, gold)
# cushions, a low table with fruit on the left; a harp and scrolls on the right
rug = tex('quatrefoil_jacquard_fabric', 0.5, (0.12, 0.16, 0.42), rough=1); box((-7.95, -2.15, 0.0), (1.25, 2.1, 0.025), rug, bevel=0.01)
for i, (x, y, c) in enumerate(((-8.1, -1.35, (0.5, 0.12, 0.18)), (-7.7, -2.9, (0.75, 0.5, 0.2)), (-8.25, -2.75, (0.14, 0.2, 0.5)))):
    box((x, y, 0.02), (0.55, 0.55, 0.2), tex('quatrefoil_jacquard_fabric', 1.2, c, rough=1), turn=i * 0.6, bevel=0.09)
tube((-7.95, -2.1, 0.02), 0.3, 0.3, white, n=28, bevel=0.03); model('wooden_bowl_01', (-7.95, -2.1, 0.32), 0, width=0.42, tint=(1, 0.8, 0.5))
for i in range(6):
    ball((-7.95 + 0.1 * math.cos(i * 1.05), -2.1 + 0.1 * math.sin(i * 1.05), 0.4), 0.075, plain(((0.6, 0.06, 0.05), (0.75, 0.4, 0.05), (0.3, 0.42, 0.08))[i % 3], 0.35))
hx, hy = 8.0, -2.0; pipe([(hx - 0.45, hy, 0.08), (hx + 0.45, hy, 0.12), (hx + 0.6, hy, 1.1), (hx + 0.35, hy, 1.85), (hx - 0.05, hy, 1.5), (hx - 0.5, hy, 1.62), (hx - 0.45, hy, 0.08)], 0.055, gold)
for i in range(11):
    u = i / 10; pipe([(hx - 0.38 + 0.8 * u, hy, 0.12), (hx - 0.42 + 0.72 * u, hy, 1.56 + 0.1 * u)], 0.008, plain((0.9, 0.85, 0.7), 0.3, 0.6))
box((hx, hy, 0), (1.3, 0.6, 0.09), white, bevel=0.03); box((7.75, -0.75, 0), (0.55, 0.55, 0.42), tex('quatrefoil_jacquard_fabric', 1.0, (0.14, 0.2, 0.5), rough=1), bevel=0.07)
for i in range(5):
    tube((7.6 + 0.16 * i, -3.05 + 0.1 * (i % 2), 0.05), 0.045, 0.5, plain((0.75, 0.62, 0.42), 0.8), rot=(math.pi / 2, 0, 0.3 * i), n=14)
for x, y in ((-11.7, 1.8), (11.7, 1.8), (-11.7, -5.9), (11.7, -5.9)):
    model('marble_bust_01', (x, y, 1.0), -0.5 if x > 0 else 0.5, 0.9, tint=(0.95, 0.88, 0.85)); tube((x, y, 0), 0.36, 0.16, white, n=28, bevel=0.03); tube((x, y, 0.14), 0.24, 0.8, white, n=24); tube((x, y, 0.9), 0.33, 0.12, gold, n=28)
for i in range(90):
    x, y = q.uniform(-12.2, 12.2), q.uniform(-7, 5)
    if abs(x) > 7.4:
        leaf((x, y, 0.02), 0.11, plain((0.8, 0.45, 0.5), 0.7), q)
age(0.35, 0.5, (0.42, 0.33, 0.32))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('marble_01', 0.22)
save('skytemple', '/w/rooms')
