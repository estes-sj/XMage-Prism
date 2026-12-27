"""A clearing in an old forest: standing stones with living runes, a spring, shafts of light."""
import random
from kit import *
reset()
world((0.05, 0.1, 0.1), 0.5)
r = random.Random(7)
ground, moss, bark = tex('forest_leaves_02', 0.2, (0.27, 0.34, 0.25)), tex('mossy_cobblestone', 0.2, (0.34, 0.42, 0.34)), tex('bark_brown_02', 0.3, (0.5, 0.45, 0.36), bump=2)
rock = tex('rock_wall_10', 0.35, (0.42, 0.48, 0.42), bump=1.6)
GREEN = (0.25, 1, 0.55)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=120, size=1, location=(0, 0, 0))
g = bpy.context.object
g.scale = (30, 24, 1)
bpy.ops.object.transform_apply(scale=True)
from mathutils import noise
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 7.4, y / 4.7) - 1)  # level toward the seat, where the room meets its mirror image
    pond = max(0, 1 - math.hypot((x + 7.3) / 2.3, (y - 2.6) / 1.9))
    v.co.z = noise.noise((x * 0.6, y * 0.6, 0)) * 0.06 + min(1.6, far * far * 5 + far * 0.8 * (0.6 + noise.noise((x * 0.5, y * 0.5, 4)))) - (1.4 * pond ** 0.7 + far * 2 * (pond > 0) * pond if pond > 0 else 0)
g.data.materials.append(ground)
bpy.ops.object.shade_smooth()
# the floor of old slabs, sunk in moss
tube((0, -0.4, -0.02), 4.5, 0.07, moss, n=80, bevel=0.03)
for q, n in ((4.5, 34), (2.6, 0)):
    ring((0, -0.4, 0.05), q, 0.045, rock)
    for i in range(n):
        a = i * 6.2832 / n
        box((q * math.cos(a), q * math.sin(a) - 0.4, -0.05), (0.42, 0.62, 0.16 + 0.05 * r.random()), rock, turn=a, bevel=0.05)

slabs = random.Random(5)
for i in range(4):  # a path of old slabs from the circle to the end of the room, where it goes on in the mirror image
    for k in (-1, 0, 1):
        box((k * 0.95 + slabs.uniform(-0.1, 0.1), -5.45 - i * 0.72 + slabs.uniform(-0.07, 0.07), -0.04), (0.86 + slabs.uniform(-0.12, 0.08), 0.62 + slabs.uniform(-0.08, 0.05), 0.14 + 0.05 * slabs.random()), moss, turn=slabs.uniform(-0.09, 0.09), bevel=0.05)


def tree(x, y, w, lean=0.0):
    h = 9
    pts = [(x + lean * z * 0.16 + 0.12 * math.sin(z * 1.3 + x), y + 0.05 * z, z - 0.3) for z in np.linspace(0, h, 14)]
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1, depth=1, location=(0, 0, 0), end_fill_type='NOTHING')
    o = bpy.context.object
    import bmesh
    bm = bmesh.new()
    rows = []
    for j, p in enumerate(pts):
        z = p[2]
        row = []
        for i in range(56):
            a = i * 6.2832 / 56
            flare = 1 + 1.5 * math.exp(-max(0, z + 0.2) * 1.5) * (0.55 + 0.45 * math.sin(a * 5 + x * 3) ** 2)
            rad = w * (1 - 0.035 * z) * flare * (1 + 0.1 * math.sin(a * 9 + z * 0.8 + x) + 0.07 * noise.noise((math.cos(a) * 2, math.sin(a) * 2, z)))
            row.append(bm.verts.new((p[0] + rad * math.cos(a), p[1] + rad * math.sin(a), z)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for i in range(56):
            bm.faces.new((a[i], a[(i + 1) % 56], b[(i + 1) % 56], b[i])).smooth = True
    bm.to_mesh(o.data)
    o.data.materials.append(bark)
    for i in range(6):  # roots
        a = i * 1.047 + x
        L = w * (2.4 + r.random() * 1.6)
        pipe([(x + w * 0.7 * math.cos(a), y + w * 0.7 * math.sin(a), 0.75), (x + L * 0.6 * math.cos(a + 0.2), y + L * 0.6 * math.sin(a + 0.2), 0.3), (x + L * math.cos(a + 0.5), y + L * math.sin(a + 0.5), -0.1)], w * 0.17, bark)


for t in ((-8.9, 6.1, 1.0, -0.4), (-5.0, 7.0, 0.75, 0.2), (4.9, 6.9, 0.85, -0.2), (8.9, 5.2, 1.15, 0.4), (-10.2, -2.6, 0.95, -0.5), (10.1, -1.2, 0.9, 0.5), (-1.9, 8.4, 0.6, 0.1), (2.2, 8.2, 0.6, 0), (7.0, 8.4, 0.6, 0), (-7.2, 8.6, 0.6, 0)):
    tree(*t)
# ---- the stones and the gate at the back
rune = plain((0.02, 0.08, 0.04), 0.6, glow=(0.1, 1, 0.45), k=1.6)
for i, (x, y, h, t) in enumerate(((-6.0, 4.6, 2.3, 0.15), (-3.6, 5.6, 2.9, -0.05), (3.6, 5.6, 2.8, 0.08), (6.1, 4.5, 2.2, -0.2), (7.7, 1.8, 1.9, -0.5), (7.9, -3.0, 1.6, -0.9), (-8.0, -1.6, 1.8, 0.7))):
    box((x, y, -0.2), (0.95, 0.6, h + 0.2), rock, turn=t, bevel=0.13, tilt=(0.05 * math.sin(i * 3), 0.05 * math.cos(i * 5)))
    c, s = math.cos(t), math.sin(t)
    at = lambda u, z: (x + u * c + 0.33 * s, y + u * s - 0.33 * c, z)
    k = i % 4
    for a, b in (((-0.18, 0.55), (0, 0.85)), ((0.18, 0.55), (0, 0.85)), ((0, 0.45), (0, 0.8)), ((-0.18, 0.7), (0.18, 0.7)), ((0.2, 0.4), (-0.2, 0.62)))[k:k + 3] if k < 3 else (((-0.18, 0.5), (0.18, 0.5)), ((0, 0.42), (0, 0.85)), ((0, 0.85), (0.2, 0.7))):
        pipe([at(a[0], a[1] * h), at(b[0], b[1] * h)], 0.03, rune, 'live')
    lamp(at(0, 0.62 * h)[:1] + (at(0, 0)[1] - 0.5 * c, 0.62 * h), 26, GREEN, 'live', 0.2)
    p = at(0, 0.64 * h)
    mark('pulse', (p[0] - 1, p[1] - 0.1, p[2] - 0.9), (p[0] + 1, p[1] - 0.1, p[2] - 0.9), (p[0] + 1, p[1] - 0.1, p[2] + 0.9), (p[0] - 1, p[1] - 0.1, p[2] + 0.9), color=[0.06, 0.3, 0.15], speed=0.7)
for x in (-1.25, 1.25):
    box((x, 6.2, 0), (0.85, 0.75, 3.1), rock, bevel=0.12)
box((0, 6.2, 3.05), (3.9, 0.85, 0.65), rock, bevel=0.14, tilt=(0, 0.02))
box((0, 6.5, 0), (1.7, 0.05, 3.0), sky([(0.36, (0.001, 0.02, 0.016)), (0.5, (0.01, 0.11, 0.06)), (0.6, (0.05, 0.38, 0.18)), (0.72, (0.5, 0.95, 0.45))], 1.3, 2.4, (1, 1, 0.7)), group='live', bevel=0)
mark('pulse', (-1.7, 6.1, -0.2), (1.7, 6.1, -0.2), (1.7, 6.1, 3.4), (-1.7, 6.1, 3.4), color=[0.1, 0.5, 0.3], speed=0.5)
lamp((0, 5.3, 1.4), 170, (0.3, 1, 0.6), 'live', 0.6)
# ---- the spring
bpy.ops.mesh.primitive_plane_add(size=1, location=(-7.3, 2.6, -0.16)); bpy.context.object.scale = (4.4, 3.8, 1)
bpy.context.object.data.materials.append(plain((0.004, 0.022, 0.024), 0.1, glow=(0.004, 0.04, 0.045), k=0.1))
mark('koi', (-9.1, 1.2, -0.12), (-5.6, 1.2, -0.12), (-5.6, 3.9, -0.12), (-9.1, 3.9, -0.12), speed=0.8)
mark('water', (-9.0, 1.4, -0.1), (-5.7, 1.4, -0.1), (-5.8, 3.9, -0.1), (-8.9, 3.9, -0.1), color=[0.16, 0.5, 0.42])
lamp((-7.3, 4.6, 1.2), 24, (0.2, 0.9, 0.8), 'steady', 0.8)
# ---- what grows and lies about
def spot():
    while True:
        x, y = r.uniform(-9.5, 9.5), r.uniform(-6.6, 6.4)
        if (abs(x) > 6.6 or y > 5.0) and math.hypot((x + 7.3) / 2.2, (y - 2.6) / 1.8) > 1 and not (abs(x) < 2.2):
            return x, y, 0.05 if abs(x) < 8 else 0.3
for i in range(46):
    at, turn, w = spot(), r.random() * 6, r.uniform(1.2, 2.3)
    model('fern_02', at, turn, width=w, tint=(0.75, 1.0, 0.65))
    if i < 34:  # as many as the client moves
        mark('sway', (at[0] - w * 0.6, at[1], at[2]), (at[0] + w * 0.6, at[1], at[2]), (at[0] + w * 0.6, at[1], at[2] + w * 0.6), (at[0] - w * 0.6, at[1], at[2] + w * 0.6), speed=0.8)
for i in range(9):
    model('boulder_01', spot(), r.random() * 6, height=r.uniform(0.35, 0.9), tint=(0.5, 0.55, 0.5))
model('tree_stump_01', (8.4, -4.9, 0.1), 1, 1.0); model('dead_tree_trunk_02', (-8.3, -5.4, 0.15), 0.9, width=4.2)
for cx, cy in ((-9.0, 4.6), (8.6, 3.4), (8.9, -4.2), (-8.6, -3.7), (6.9, 5.7), (-5.6, 5.9)):
    for i in range(6):
        x, y, h = cx + r.uniform(-0.5, 0.5), cy + r.uniform(-0.4, 0.4), r.uniform(0.25, 0.6)
        mushroom(x, y, 0.05, h + 0.14, (0.03, 0.4, 0.62), r)
    lamp((cx, cy - 0.3, 0.9), 16, (0.2, 0.8, 1), 'steady', 0.3)
# ---- leaves of metal in the floor, creepers on the gate, lilies, flowers and lanterns
bronze, green, stem = plain((0.35, 0.42, 0.22), 0.4, 0.9), plain((0.05, 0.16, 0.04), 0.7), plain((0.06, 0.05, 0.03), 0.9)
for i in range(6):
    a = i * math.pi / 3
    f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) + w * math.cos(a) - 0.4, 0.06)
    pipe([f(0.5, 0), f(1.0, 0.34), f(1.55, 0.36), f(2.35, 0)], 0.026, bronze); pipe([f(0.5, 0), f(1.0, -0.34), f(1.55, -0.36), f(2.35, 0)], 0.026, bronze); pipe([f(0.5, 0), f(2.0, 0)], 0.016, bronze)
for i in range(18):
    a = i * math.pi / 9; pipe([(3.0 * math.cos(a), 3.0 * math.sin(a) - 0.4, 0.06), (3.5 * math.cos(a + 0.09), 3.5 * math.sin(a + 0.09) - 0.4, 0.06), (4.0 * math.cos(a), 4.0 * math.sin(a) - 0.4, 0.06)], 0.02, bronze)
vine([(-1.75, 5.75, 0), (-1.6, 5.7, 1.4), (-1.3, 5.72, 2.6), (-1.0, 5.7, 3.35), (0.3, 5.68, 3.5), (1.2, 5.7, 3.3), (1.55, 5.7, 2.2)], stem, green, r, 0.26, 26)
vine([(-3.95, 5.2, 0), (-3.7, 5.2, 1.3), (-3.4, 5.2, 2.6)], stem, green, r, 0.2, 14); vine([(6.4, 4.1, 0), (6.2, 4.1, 1.2), (5.9, 4.15, 2.0)], stem, green, r, 0.2, 14)
for i in range(9):  # lily pads, two of them in flower
    x, y = -7.3 + r.uniform(-1.3, 1.3), 2.6 + r.uniform(-0.9, 0.9); tube((x, y, -0.13), r.uniform(0.16, 0.3), 0.015, green, n=24)
    if i < 4:
        for j in range(7):
            leaf((x, y, -0.08), 0.2, plain((0.8, 0.6, 0.75), 0.5, glow=(0.6, 0.35, 0.6), k=0.25), r)
for c, n in (((0.55, 0.6, 1), 34), ((1, 0.85, 0.5), 26), ((0.9, 0.5, 0.75), 24)):
    m = plain(c, 0.6, glow=c, k=0.12)
    for i in range(n):
        x, y, z = spot(); q = (x * 0.97, y * 0.97, z + 0.22); pipe([(q[0], q[1], z - 0.1), q], 0.012, stem)
        for j in range(4):
            leaf(q, 0.13, m, r)
for x, y, h in ((-5.6, 4.9, 1.5), (5.4, 4.9, 1.5), (7.2, -4.7, 1.3), (-6.9, -4.1, 1.3)):  # lanterns on crooked staffs
    pipe([(x, y, 0), (x + 0.05, y, h), (x + 0.28, y, h + 0.22), (x + 0.45, y, h)], 0.035, stem); ball((x + 0.45, y, h - 0.2), 0.13, plain((0.6, 0.5, 0.2), 0.4, glow=(1, 0.7, 0.25), k=2), group='live'); ring((x + 0.45, y, h - 0.06), 0.09, 0.02, bronze)
    lamp((x + 0.45, y - 0.3, h - 0.1), 38, (1, 0.66, 0.26), 'live', 0.15)
for i in range(120):  # fallen leaves on the slabs
    a, q = r.uniform(0, 6.28), 4.4 * r.uniform(0.75, 1.15); leaf((q * math.cos(a), q * math.sin(a) - 0.4, 0.07), 0.13, plain(r.choice([(0.2, 0.12, 0.03), (0.1, 0.16, 0.04), (0.25, 0.08, 0.02)]), 0.8), r)
lamp((-6, 3, 14), 2.0, (0.75, 0.95, 0.75), 'steady', 0.1, 'SUN', to=(0, -1, 0))
lamp((0, -2, 10), 200, (0.7, 0.95, 0.8), 'steady', 8, 'AREA', to=(0, 0, 0))
mark('shaft', (-7.5, 3, 0), (3.5, 3, 0), (2.0, 7, 7.5), (-9.5, 7, 7.5), color=[0.16, 0.26, 0.15])
def box_of(m):
    x, y = [p[0] for p in m['at']], [p[1] for p in m['at']]
    return min(x), min(y), max(x), max(y)


stones = [box_of(m) for m in live if m['kind'] in ('pulse', 'water')]  # a stone must not bend with the leaves in front of it
live[:] = [m for m in live if m['kind'] != 'sway' or not any(a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3] for a in [box_of(m)] for b in stones)]
for q in (((4.7, -5.6), (8.6, -5.6), (8.6, 1.6), (4.7, 1.6)), ((-8.6, -5.0), (-4.7, -5.0), (-4.7, 0.6), (-8.6, 0.6))):  # buds that open when life is gained
    mark('bloom', *((x, y, 0.13) for x, y in q), color=[1.05, 0.55, 0.85])
mark('stag', (-5.6, 5.0, 0), (5.6, 5.0, 0), (5.6, 5.0, 2.9), (-5.6, 5.0, 2.9), color=[0.35, 1.0, 0.7])
save('grove', '/w/rooms')
