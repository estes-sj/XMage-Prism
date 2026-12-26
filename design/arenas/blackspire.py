"""A plain of ash under a black tower: jagged walls, rivers of lava, a burning sky."""
import random
from kit import *
from mathutils import noise
reset()
world((0.1, 0.05, 0.07), 0.5)
r = random.Random(5)
ash, slab = tex('rock_face_03', 0.2, (0.13, 0.125, 0.145), bump=2.4), tex('monastery_stone_floor', 0.24, (0.27, 0.26, 0.3), bump=2.2)
black, iron = tex('rock_wall_10', 0.3, (0.13, 0.12, 0.14), 0.5, bump=1.6), plain((0.035, 0.032, 0.04), 0.35, 0.9)
hot, RED = lava(), (1, 0.27, 0.05)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=420, y_subdivisions=390, size=1, location=(0, 4, -0.1))
g = bpy.context.object; g.scale = (54, 50, 1); bpy.ops.object.transform_apply(scale=True)
def river(y):  # the middle of the river on each side
    return 8.2 + 0.7 * math.sin(y * 0.55) + 0.08 * math.sin(y * 1.7)
def crag(x, y):  # split rock: slabs at different heights with cracks between them, sharp ridges over it
    q = noise.noise_vector((x * 0.7, y * 0.7, 3)); x += 0.5 * q[0]; y += 0.5 * q[1]; h = 0
    for f, a in ((0.55, 0.9), (1.25, 0.42), (2.7, 0.17)):
        d, at = noise.voronoi((x * f, y * f * 0.8, 1)); h += a * (0.5 * noise.cell(at[0] * 7) + min(0.5, (d[1] - d[0]) * 2.4) + 0.45 * (1 - 2 * abs(noise.noise((x * f, y * f, 5)))))
    return h
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 9.4, (y - 1) / 6.5) - 1)
    d = abs(abs(x) - river(y))
    v.co.z = noise.noise((x * 0.5, y * 0.5, 0)) * 0.25 - 0.25 + min(6, far * 3.2) * (0.6 + abs(noise.noise((x * 0.28, y * 0.28, 9))) * 1.6) - 1.5 * max(0, 1 - d / 1.25) ** 0.6
    if d > 1.0:
        v.co.z += crag(x, y) * min(1, far * 3 + (0.85 if abs(x) > river(y) else 0)) * min(1, (d - 1.0) * 1.5)
    if d > 1.0:  # the banks stand over the lava, so that it shows only in its bed
        v.co.z = max(v.co.z, -0.95 + min(0.6, (d - 1.0) * 1.6))
    if math.hypot(x, y + 0.6) < 7.2:  # nothing comes through the floor
        v.co.z = min(v.co.z, -0.25)
g.data.materials.append(ash)
for k in (-1, 1):
    box((k * 8.3, 1, -1.15), (4.2, 26, 0.1), hot, group='live', bevel=0)
    for a, b in ((-7, -4.8), (-4.8, -2.6), (-2.6, -0.4), (-0.4, 1.8), (1.8, 4.0), (4.0, 6.0)):
        x0, x1 = river(a), river(b); mark('lava', (k * x0 - 0.95, a, -1.05), (k * x0 + 0.95, a, -1.05), (k * x1 + 0.95, b, -1.05), (k * x1 - 0.95, b, -1.05), speed=0.06)
    for y in (-6, -3, 0, 3, 5.5):
        lamp((k * river(y), y, 0.1), 120, RED, 'live', 0.8)
# ---- the floor: a broken disk of black stone, with a wheel of blades
tube((0, -0.6, -0.55), 6.7, 0.55, slab, n=64, bevel=0.1); box((0, -0.6, -0.47), (12.9, 9.0, 0.42), ash, bevel=0.12)
seam = plain((0.05, 0, 0), 0.8, glow=(1, 0.16, 0.02), k=1.4)
ring((0, -0.6, 0.0), 3.5, 0.05, iron); ring((0, -0.6, 0.0), 3.3, 0.022, seam, group='live')
for i in range(8):
    a = i * math.pi / 4 + math.pi / 8
    f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) - 0.6 + w * math.cos(a), 0.0)
    pipe([f(1.2, 0), f(1.9, 0.35), f(3.25, 0.05), f(1.9, 0.0), f(1.2, 0)], 0.035, iron); pipe([f(1.5, 0.1), f(2.9, 0.08)], 0.018, seam, group='live')
ring((0, -0.6, 0.0), 1.15, 0.05, iron); ring((0, -0.6, 0.0), 5.1, 0.03, iron); ring((0, -0.6, 0.0), 6.45, 0.06, iron)
for i in range(24):  # iron bands between the rings, studs on the rim
    a = i * math.pi / 12; p = lambda u: (u * math.cos(a), u * math.sin(a) - 0.6, 0.0)
    pipe([p(5.1), p(6.45)], 0.022, iron); ball((*p(5.1)[:2], 0.01), 0.075, iron, 0.6)
    if i % 3 == 0:
        pipe([p(3.55), p(5.1)], 0.022, iron)
# ---- the tower: stacked shards that narrow upward, buttresses and a crown of spikes
def shard(x, y, z, w, h, turn=0, lean=(0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=w, radius2=w * 0.06, depth=h, location=(x, y, z + h / 2), rotation=(lean[0], lean[1], turn))
    bpy.context.object.data.materials.append(black)
T = 9.6
for z, w, h in ((-0.5, 2.6, 2.6), (1.9, 1.9, 2.6), (4.3, 1.45, 2.8), (6.9, 1.1, 2.4)):
    tube((0, T, z), w, h, black, top=w * 0.8, n=8, bevel=0.06); ring((0, T, z + h - 0.05), w * 0.84, 0.09, iron)
    for i in range(8):
        a = i * math.pi / 4 + 0.2; shard(w * 0.92 * math.cos(a), T + w * 0.92 * math.sin(a), z, 0.32, h * 1.5, a, (-0.16 * math.sin(a), 0.16 * math.cos(a)))
for i in range(6):
    a = i * math.pi / 3; shard(0.75 * math.cos(a), T + 0.75 * math.sin(a), 9.0, 0.2, 2.3, a, (0.2 * math.sin(a), -0.2 * math.cos(a)))
lit = plain((0.05, 0.01, 0), 0.9, glow=(1, 0.3, 0.05), k=5)
for z, n, w in ((0.7, 3, 2.35), (2.9, 3, 1.72), (5.4, 2, 1.32)):
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.8; box((x, T - w * math.sqrt(max(0.1, 1 - (x / w) ** 2)) + 0.02, z), (0.13, 0.12, 0.62), lit, group='live', bevel=0)
lamp((0, 5.0, 1.6), 260, (1, 0.35, 0.08), 'live', 0.5); lamp((0, T - 3.4, 2), 420, RED, 'live', 0.6)
# ---- the gate in front of it, and walls with teeth
for k in (-1, 1):
    box((k * 1.75, 6.5, -0.2), (1.0, 1.0, 3.2), black, bevel=0.08); shard(k * 1.75, 6.5, 3.0, 0.62, 1.9, 0.6)
    for i in range(7):
        x = k * (2.9 + i * 0.95); h = 1.9 + 0.5 * (i % 2)
        box((x, 6.7 + 0.05 * i, -0.4), (0.98, 0.7, h), black, bevel=0.06, turn=-k * 0.05 * i); shard(x, 6.7 + 0.05 * i, h - 0.42, 0.2, 0.95 + 0.4 * r.random())
    model('gothic_statue', (k * 3.6, 5.7, 0), k * -0.15, 2.2, tint=(0.25, 0.22, 0.24))
box((0, 6.55, 2.25), (3.0, 0.7, 0.6), black, bevel=0.06)
for i in range(6):
    pipe([(-1.1 + i * 0.44, 6.5, -0.1), (-1.1 + i * 0.44, 6.5, 2.3)], 0.04, iron); tube((-1.1 + i * 0.44, 6.5, 0.0), 0.05, 0.3, iron, top=0.0, n=6)
for k in (-1, 1):  # great braziers
    for y in (4.4, -5.0):
        x = k * 6.2
        shard(x, y, -0.1, 0.5, 1.7); bowl((x, y, 1.42), 0.55, iron, None, 120, 2.5, x)
        for i in range(8):
            a = i * math.pi / 4; tube((x + 0.52 * math.cos(a), y + 0.52 * math.sin(a), 1.38), 0.05, 0.42, iron, top=0, n=6)
# spikes and rocks at the sides, chains between the posts, an old battle's iron
for i in range(34):
    k = r.choice((-1, 1)); x, y = k * r.uniform(9.9, 13), r.uniform(-7, 9)
    shard(x, y, -0.6, r.uniform(0.3, 0.8), r.uniform(1.4, 4.0), r.random() * 6, (r.uniform(-0.25, 0.25), k * r.uniform(-0.1, 0.35)))
for i in range(16):
    k = r.choice((-1, 1)); model('moon_rock_01', (k * r.uniform(6.6, 7.1), r.uniform(-6.5, 5), -0.15), r.random() * 6, width=r.uniform(0.35, 0.8), tint=(0.3, 0.26, 0.26))
model('kite_shield', (-6.3, 1.6, 0.0), 0.7, 1.1, tilt=(1.25, 0.2), tint=(0.4, 0.35, 0.35)); model('ornate_war_hammer', (6.6, 0.4, 0.1), 0.4, 1.5, tilt=(math.pi / 2, 0), tint=(0.5, 0.45, 0.45)); model('antique_estoc', (6.5, -3.2, 0.05), -0.3, 1.8, tilt=(math.pi / 2, 0), tint=(0.6, 0.55, 0.55))
lamp((3, 20, 14), 3.2, (1, 0.33, 0.14), 'steady', 0.1, 'SUN', to=(0, 0, 0)); lamp((0, -4, 10), 900, (0.62, 0.64, 0.86), 'steady', 9, 'AREA', to=(0, 0, 0))
for x, y, s in ((-3.5, 8.6, 0.3), (3.6, 8.4, 0.24)):
    mark('pulse', (x - 3, y, 0), (x + 3, y, 0), (x + 3, y, 5), (x - 3, y, 5), color=[0.16, 0.035, 0.01], speed=s)
mark('beast', (-10, -7, 0.05), (10, -7, 0.05), (10, 6, 0.05), (-10, 6, 0.05))
save('blackspire', '/w/rooms')
