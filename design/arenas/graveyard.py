"""An old graveyard under the moon: a crypt with a cold fire, leaning stones, bare trees, lanterns."""
import random
from kit import *
reset()
world((0.05, 0.08, 0.16), 0.5)
r = random.Random(3)
earth, path = tex('forest_leaves_02', 0.22, (0.25, 0.29, 0.25)), tex('mossy_cobblestone', 0.2, (0.25, 0.29, 0.3))
stone, brick = tex('rock_wall_10', 0.4, (0.36, 0.4, 0.42), bump=1.4), tex('castle_brick_07', 0.3, (0.3, 0.34, 0.37))
iron, bark = plain((0.03, 0.03, 0.035), 0.5, 0.8), tex('bark_brown_02', 0.4, (0.2, 0.19, 0.2), bump=2)
COLD = (0.3, 1, 0.62)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=200, y_subdivisions=190, size=1, location=(0, 0, -0.05))
g = bpy.context.object
g.scale = (46, 44, 1)
bpy.ops.object.transform_apply(scale=True)
from mathutils import noise
for v in g.data.vertices:
    x, y = v.co.x, v.co.y
    far = max(0, max(abs(x) / 7.4, y / 5) - 1)  # level toward the seat, where the room meets its mirror image
    v.co.z = noise.noise((x * 0.6, y * 0.6, 0)) * 0.08 + min(1.2, far * 1.1 * (0.7 + noise.noise((x * 0.5, y * 0.5, 4))))
    if abs(x) < 6 and -7.4 < y < 3.7:  # the paving lies here: no hump of earth may come up through it
        v.co.z -= 0.3
g.data.materials.append(earth); bpy.ops.object.shade_smooth()
box((0, -1.85, -0.32), (12.6, 11.7, 0.36), path, bevel=0.12)  # past the end of the room: the paving goes on in the mirror image
box((0, 4.0, -0.1), (12.9, 0.35, 0.24), stone, bevel=0.07)
for x in (-6.35, 6.35):
    box((x, -1.85, -0.1), (0.35, 11.9, 0.24), stone, bevel=0.07)
# ---- the crypt
box((0, 6.4, 0), (4.6, 1.6, 3.5), brick, bevel=0.06); box((0, 5.75, 0), (5.2, 0.5, 0.3), stone, bevel=0.05); box((0, 5.6, 3.4), (5.2, 0.6, 0.35), stone, bevel=0.06)
bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=3.0, radius2=3.0, depth=1.9, location=(0, 6.1, 4.15), rotation=(math.pi / 2, 0, 0)); bpy.context.object.scale = (1, 0.55, 1); _ = bpy.context.object.data.materials.append(stone)
bpy.context.object.rotation_euler = (math.pi / 2, 0, 0)
for x in (-1.9, 1.9):
    tube((x, 5.5, 0.3), 0.26, 3.1, stone); box((x, 5.5, 0.15), (0.75, 0.6, 0.25), stone, bevel=0.03)
box((0, 5.58, 0.2), (1.7, 0.06, 2.6), sky([(0.36, (0.0, 0.012, 0.008)), (0.5, (0.006, 0.09, 0.05)), (0.62, (0.03, 0.34, 0.18)), (0.74, (0.3, 0.9, 0.55))], 1.5, 2.2, (1, 1, 0.6)), group='live', bevel=0)
for i in range(7):
    pipe([(-0.75 + i * 0.25, 5.5, 0.2), (-0.75 + i * 0.25, 5.5, 2.8)], 0.028, iron)
for z in (0.6, 1.6, 2.5):
    pipe([(-0.85, 5.5, z), (0.85, 5.5, z)], 0.028, iron)
mark('pulse', (-1.7, 5.4, 0), (1.7, 5.4, 0), (1.7, 5.4, 3.0), (-1.7, 5.4, 3.0), color=[0.08, 0.5, 0.28], speed=0.5)
lamp((0, 4.9, 1.3), 190, COLD, 'live', 0.5)
for x in (-2.9, 2.9):  # bowls with the cold fire
    tube((x, 5.1, 0), 0.34, 1.2, stone, top=0.26); bowl((x, 5.1, 1.5), 0.5, iron, [0.4, 1.6, 0.9], 110, 2.3, x)
# ---- the graves
def grave(x, y, t, kind):
    k = r.uniform(0.85, 1.15); a = r.uniform(-0.1, 0.1)
    if kind == 0:
        box((x, y, -0.1), (0.8 * k, 0.2, 0.95 * k), stone, turn=t, bevel=0.04, tilt=(a, a)); tube((x, y, 0.84 * k), 0.4 * k, 0.2, stone, rot=(math.pi / 2, 0, t), n=40)
    elif kind == 1:
        box((x, y, -0.1), (0.24, 0.22, 1.65 * k), stone, turn=t, bevel=0.04, tilt=(a, a)); box((x, y, 1.0 * k), (0.95, 0.22, 0.24), stone, turn=t, bevel=0.04, tilt=(a, a)); box((x, y, -0.1), (0.8, 0.5, 0.3), stone, turn=t, bevel=0.04)
    else:
        box((x, y, -0.1), (0.85, 0.85, 0.5), stone, turn=t, bevel=0.05); tube((x, y, 0.4), 0.3, 1.7 * k, stone, top=0.17, n=4)
    c, s = math.cos(t), math.sin(t)
    box((x + s * 0.95, y - c * 0.95, -0.08), (0.95, 1.6, 0.18), earth, turn=t, bevel=0.08)
for i, (x, y, t) in enumerate(((-7.4, 4.4, 0.2), (-5.3, 5.6, 0.1), (-8.9, 2.4, 0.5), (-7.7, -0.2, 0.9), (-8.6, -3.4, 0.9), (5.1, 5.7, -0.1), (7.2, 4.6, -0.3), (8.8, 2.2, -0.6), (7.8, -0.9, -0.9), (8.7, -4.0, -0.9), (-9.6, 5.4, 0.2), (9.5, 5.2, -0.3))):
    grave(x, y, t, i % 3)
model('gothic_statue', (-7.6, 6.4, 0.2), 0.4, 2.9); model('gothic_statue', (7.7, 6.4, 0.2), -0.4, 2.9)
# ---- the fence and what stands behind it
for x0, x1 in ((-10.5, -2.7), (2.7, 10.5)):
    for z in (0.5, 1.75):
        pipe([(x0, 7.4, z), (x1, 7.4, z)], 0.035, iron)
    for i in range(int((x1 - x0) / 0.32)):
        x = x0 + i * 0.32
        pipe([(x, 7.4, 0), (x, 7.4, 2.05)], 0.024, iron); tube((x, 7.4, 2.03), 0.055, 0.2, iron, top=0.002, n=8)


def tree(x, y, h, w):
    def grow(p, d, l, k, n):
        pts = [p]
        for _ in range(3):
            d = Vector((d[0] + r.uniform(-0.28, 0.28), d[1] + r.uniform(-0.2, 0.2), d[2] + r.uniform(-0.1, 0.16))).normalized()
            pts.append(tuple(Vector(pts[-1]) + d * l / 3))
        pipe(pts, k, bark)
        for _ in range(3 if n > 2 else 2 if n else 0):
            grow(pts[-1 - (r.random() < 0.3)], (d[0] + r.uniform(-0.9, 0.9), d[1] + r.uniform(-0.6, 0.6), d[2] * 0.8 + 0.2), l * 0.68, k * 0.62, n - 1)
    grow((x, y, -0.2), (0, 0, 1), h, w, 4)
    for i in range(5):
        a = i * 1.257
        pipe([(x + 0.7 * w * math.cos(a), y + 0.7 * w * math.sin(a), 0.5), (x + 3.4 * w * math.cos(a), y + 3.4 * w * math.sin(a), -0.05)], w * 0.4, bark)


tree(-9.4, 4.0, 2.7, 0.34); tree(9.3, 3.6, 2.6, 0.32); tree(-3.9, 8.0, 2.5, 0.28); tree(4.4, 8.2, 2.6, 0.28); tree(9.6, -2.2, 2.2, 0.28)
for i in range(18):
    x, y = r.uniform(-9.6, 9.6), r.uniform(-6.4, 7)
    if (abs(x) > 7 or y > 4.9) and abs(x) > 2.6:
        model('fern_02', (x, y, 0.05), r.random() * 6, width=r.uniform(0.9, 1.5), tint=(0.35, 0.42, 0.4))
for x, y in ((-6.7, 3.6), (6.7, 3.5), (-6.8, -4.9), (6.9, -4.8), (-7.9, 1.2)):  # lanterns
    box((x, y, 0), (0.34, 0.34, 0.08), iron, bevel=0.01); box((x, y, 0.62), (0.38, 0.38, 0.07), iron, bevel=0.01); tube((x, y, 0.69), 0.18, 0.18, iron, top=0.03, n=4)
    for a in (-1, 1):
        for b in (-1, 1):
            pipe([(x + a * 0.14, y + b * 0.14, 0.05), (x + a * 0.14, y + b * 0.14, 0.64)], 0.014, iron)
    tube((x, y, 0.08), 0.07, 0.2, plain((0.8, 0.7, 0.52), 0.6), n=16); mark('flame', (x, y - 0.1, 0.28), (x, y - 0.1, 0.5)); lamp((x, y - 0.3, 0.7), 34, (1, 0.52, 0.2), 'live', 0.12)
# ---- candles and flowers for the dead, ivy, an open grave, toadstools, a kerb of old iron
ivy, stem, wax = plain((0.04, 0.1, 0.05), 0.7), plain((0.05, 0.04, 0.035), 0.9), plain((0.6, 0.55, 0.42), 0.6)
vine([(-2.2, 5.35, 0), (-2.1, 5.2, 1.3), (-1.9, 5.2, 2.6), (-1.2, 5.25, 3.45), (0.2, 5.25, 3.6)], stem, ivy, r, 0.22, 24); vine([(2.4, 5.3, 0), (2.2, 5.2, 1.6), (2.3, 5.25, 3.0)], stem, ivy, r, 0.22, 20)
for x, y in ((-7.1, 3.5), (-5.1, 4.8), (5.0, 4.9), (7.0, 3.9), (-7.1, -1.2), (7.2, -1.7), (-8.0, -4.4), (8.0, -5.0)):
    for i in range(4):
        q = (x + r.uniform(-0.4, 0.4), y + r.uniform(-0.25, 0.25), 0.12); h = r.uniform(0.12, 0.3); tube(q, 0.05, h, wax, n=14); mark('flame', (q[0], q[1], q[2] + h), (q[0], q[1], q[2] + h + 0.14))
    lamp((x, y - 0.3, 0.6), 17, (1, 0.5, 0.18), 'live', 0.1)
    for i in range(7):
        q = (x + r.uniform(-0.55, 0.55), y + r.uniform(-0.5, 0.1), 0.3)
        pipe([(q[0], q[1], 0), q], 0.012, stem)
        for j in range(4):
            leaf(q, 0.13, plain(r.choice([(0.5, 0.04, 0.05), (0.65, 0.6, 0.6)]), 0.7), r)
box((7.9, -2.7, 0.03), (1.1, 1.9, 0.03), plain((0.003, 0.003, 0.004), 1), turn=-0.9, bevel=0)  # the open grave, its earth and a spade
for i in range(30):
    ball((6.95 + r.gauss(0, 0.22), -3.2 + r.gauss(0, 0.4), 0.08), r.uniform(0.1, 0.24), earth, 0.6)
pipe([(6.9, -3.2, 0.1), (6.75, -3.1, 1.35)], 0.03, bark); box((6.9, -3.2, 0.02), (0.24, 0.04, 0.32), iron)
for cx, cy in ((-9.1, 1.3), (6.6, 5.1), (-6.9, -5.7), (9.0, -5.6)):
    for i in range(7):
        x, y, h = cx + r.uniform(-0.4, 0.4), cy + r.uniform(-0.3, 0.3), r.uniform(0.12, 0.3); mushroom(x, y, 0, h, (0.05, 0.6, 0.35), r)
for k in (-1, 1):  # posts and chains along the path
    for y in (-6.9, -4.6, -2.3, 0.0, 2.3):
        tube((k * 6.35, y, 0), 0.07, 0.75, iron); ball((k * 6.35, y, 0.8), 0.1, iron)
    for y in (-9.2, -6.9, -4.6, -2.3, 0.0):
        pipe([(k * 6.35, y + 2.3 * u, 0.68 - 0.9 * u * (1 - u)) for u in np.linspace(0, 1, 9)], 0.022, iron)
ring((0, -0.5, 0.03), 2.6, 0.05, iron); ring((0, -0.5, 0.03), 2.3, 0.02, iron)
for i in range(4):  # a cross of old iron with rounded arms
    a = i * math.pi / 2; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) + w * math.cos(a) - 0.5, 0.04); pipe([f(0.3, 0.3), f(1.3, 0.2), f(1.6, 0.5), f(2.1, 0), f(1.6, -0.5), f(1.3, -0.2), f(0.3, -0.3)], 0.03, iron)
for i in range(170):
    x, y = r.uniform(-9.5, 9.5), r.uniform(-6.6, 5.4)
    if abs(x) > 5.4 or y > 3.2 or r.random() < 0.12:
        leaf((x, y, 0.09), 0.14, plain(r.choice([(0.14, 0.09, 0.05), (0.09, 0.07, 0.05), (0.18, 0.1, 0.03)]), 0.9), r)
lamp((-9, 9, 15), 2.3, (0.5, 0.68, 1), 'steady', 0.03, 'SUN', to=(0, 0, 0)); lamp((0, -3, 9), 210, (0.6, 0.76, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
# mist that comes and goes between the graves
for x, y, s in ((-7.6, 2.2, 0.35), (7.6, 1.6, 0.28), (-7.8, -4.0, 0.3), (7.9, -4.2, 0.4)):
    mark('pulse', (x - 3.2, y, -0.3), (x + 3.2, y, -0.3), (x + 3.2, y, 1.7), (x - 3.2, y, 1.7), color=[0.05, 0.075, 0.1], speed=s)
for x, y, t in ((-7.7, -0.2, 0.9), (-8.6, -3.4, 0.9), (7.8, -0.9, -0.9), (-7.4, 4.4, 0.2), (7.2, 4.6, -0.3)):  # graves that will not keep still
    x, y = x + math.sin(t) * 0.95, y - math.cos(t) * 0.95
    mark('rumble', (x - 1.1, y - 0.5, 0.05), (x + 1.1, y - 0.5, 0.05), (x + 1.1, y - 0.5, 1.7), (x - 1.1, y - 0.5, 1.7), color=[0.25, 1.0, 0.6])
for x, y, w, s in ((-7.2, 3.4, 2.0, 1.0), (7.6, -1.6, 2.0, 0.85), (-7.6, -4.2, 2.0, 1.15), (6.6, 4.4, 1.8, 0.7)):
    mark('ghost', (x - w, y, 0.0), (x + w, y, 0.0), (x + w, y, 4.4), (x - w, y, 4.4), color=[0.42, 0.72, 0.68], speed=s)
for i, (x, y) in enumerate(((-8.1, 1.1), (8.0, 0.7), (-7.8, -2.1), (8.2, 3.0), (-6.9, -5.0))):  # open ground, where a hand comes up after a death
    mark('hand', (x - 1.35, y, 0.05), (x + 1.35, y, 0.05), (x + 1.35, y, 2.6), (x - 1.35, y, 2.6), color=[0.25, 1.0, 0.6], speed=i)
for x, y in ((-9.4, 4.0), (9.3, 3.6)):  # the trees move a little in the wind
    mark('sway', (x - 2.6, y, 1.4), (x + 2.6, y, 1.4), (x + 2.6, y, 6.0), (x - 2.6, y, 6.0), speed=0.55)
mark('bats', (-9, 5.0, 1.6), (9, 5.0, 1.6), (9, 5.0, 4.6), (-9, 5.0, 4.6), color=[0.16, 0.2, 0.28], speed=1.0)
mark('bats', (-10, -2.0, 1.2), (10, -2.0, 1.2), (10, -2.0, 4.2), (-10, -2.0, 4.2), color=[0.1, 0.13, 0.19], speed=0.62)
# ---- the outer ground, which only the walkable room and a look from above show: tombs, a family's plot, a coffin that came up, a barrow
q = random.Random(41)
marble, bone, plank = tex('marble_01', 0.35, (0.42, 0.47, 0.48), rough=0.5), plain((0.52, 0.48, 0.37), 0.75), tex('dark_wood', 0.6, (0.36, 0.27, 0.2))
def ground(x, y):
    far = max(0, max(abs(x) / 7.4, y / 5) - 1)
    return noise.noise((x * 0.6, y * 0.6, 0)) * 0.08 + min(1.2, far * 1.1 * (0.7 + noise.noise((x * 0.5, y * 0.5, 4)))) - 0.05
def on(x, y, t):  # places in a grave's own axes: along its width, its length, up
    c, s, z = math.cos(t), math.sin(t), ground(x, y)
    return lambda a, b, h=0.0: (x + a * c - b * s, y + a * s + b * c, z + h)
def tomb(x, y, t, ajar=0.0):
    f = on(x, y, t)
    box(f(0, 0, -0.15), (1.75, 2.95, 0.32), stone, turn=t, bevel=0.05); box(f(0, 0, 0.15), (1.2, 2.35, 0.62), marble, turn=t, bevel=0.03)
    for a in (-0.56, 0.56):
        for b in (-1.1, 1.1):
            tube(f(a, b, 0.15), 0.12, 0.64, marble, n=16)
    if ajar:
        box(f(0, 0, 0.74), (0.98, 2.1, 0.05), plain((0.002, 0.003, 0.003), 1), turn=t, bevel=0)
    u = t + ajar; g = on(x, y, u); d = 0.42 * bool(ajar)
    box(g(d, 0, 0.78), (1.42, 2.6, 0.15), marble, turn=u, bevel=0.05); box(g(d, 0, 0.92), (1.12, 2.3, 0.07), marble, turn=u, bevel=0.03)
    box(g(d, -0.1, 0.98), (0.17, 1.7, 0.06), stone, turn=u, bevel=0.02); box(g(d, 0.32, 0.98), (0.75, 0.17, 0.06), stone, turn=u, bevel=0.02); ring(g(d, 0.32, 1.02), 0.24, 0.035, stone)
def skull(p, t, k=1.0):
    c, s = math.cos(t), math.sin(t); dark = plain((0.004, 0.004, 0.004), 1)
    ball((p[0], p[1], p[2] + 0.1 * k), 0.15 * k, bone, 0.92); box((p[0] + 0.1 * k * s, p[1] - 0.1 * k * c, p[2]), (0.15 * k, 0.13 * k, 0.1 * k), bone, turn=t, bevel=0.03 * k)
    for a in (-0.055, 0.055):
        ball((p[0] + a * k * c + 0.12 * k * s, p[1] + a * k * s - 0.12 * k * c, p[2] + 0.12 * k), 0.04 * k, dark)
def bones(f, n):
    for _ in range(n):
        a, b, u = q.uniform(-0.5, 0.5), q.uniform(-0.7, 0.7), q.uniform(0, 6.3); e = f(a + 0.2 * math.cos(u), b + 0.2 * math.sin(u), 0.07); p = f(a - 0.2 * math.cos(u), b - 0.2 * math.sin(u), 0.07); pipe([p, e], 0.026, bone); ball(p, 0.045, bone); ball(e, 0.045, bone)
def lights(f, spots, watts=16):
    for a, b, z in spots:
        h = q.uniform(0.14, 0.32); p = f(a, b, z); tube(p, 0.055, h, wax, n=14); mark('flame', (p[0], p[1], p[2] + h), (p[0], p[1], p[2] + h + 0.14))
    a, b, z = spots[0]; lamp(f(a, b, z + 0.75), watts, (1, 0.5, 0.18), 'live', 0.12)
tomb(-10.4, -0.9, 0.18); tomb(10.6, 1.2, -0.14, 0.22); tomb(-10.9, -5.0, -0.1); tomb(11.0, -4.6, 0.12)
lights(on(-10.4, -0.9, 0.18), ((-0.72, -1.25, 0.15), (0.7, -1.3, 0.15), (0.45, 0.95, 1.0), (-0.42, 1.0, 1.0)), 26); lights(on(10.6, 1.2, -0.14), ((-0.75, -1.3, 0.15), (-0.55, -1.42, 0.15), (0.75, 1.25, 0.15)), 24)
lights(on(-10.9, -5.0, -0.1), ((0.72, 1.3, 0.15), (0.5, 1.38, 0.15), (0.35, -0.9, 1.0)), 24); lights(on(11.0, -4.6, 0.12), ((-0.74, 1.28, 0.15), (-0.35, 0.9, 1.0)), 24)
# a small plot behind a low fence, three children's stones in it
for x0, y0, x1, y1 in ((-11.9, 1.75, -9.7, 1.75), (-11.9, 3.75, -9.7, 3.75), (-11.9, 1.75, -11.9, 3.75), (-9.7, 2.6, -9.7, 3.75)):
    n = int(math.hypot(x1 - x0, y1 - y0) / 0.2); z = [ground(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    for h in (0.2, 0.6):
        pipe([(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z[i] + h) for i in range(n + 1)], 0.022, iron)
    for i in range(n + 1):
        x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; pipe([(x, y, z[i]), (x, y, z[i] + 0.72)], 0.017, iron); tube((x, y, z[i] + 0.7), 0.04, 0.14, iron, top=0.002, n=8)
for i in range(3):
    f = on(-11.4 + 0.62 * i, 3.2, 0.06 * (i - 1)); box(f(0, 0), (0.42, 0.13, 0.55), marble, turn=0.06 * (i - 1), bevel=0.05); ball(f(0, -0.7, 0.0), 0.36, earth, 0.4)
    for _ in range(5):
        p = f(q.uniform(-0.2, 0.2), q.uniform(-0.9, -0.5), 0.28); leaf(p, 0.14, plain((0.62, 0.58, 0.6), 0.7), q)
# a coffin that came up out of its grave, its lid beside it, and who lay in it
f = on(10.0, -1.7, 0.75); hexa = lambda k: [(-0.3 * k, -1.05 * k), (0.3 * k, -1.05 * k), (0.52 * k, 0.45 * k), (0.32 * k, 1.05 * k), (-0.32 * k, 1.05 * k), (-0.52 * k, 0.45 * k)]
for k, h, m in ((1.0, 0.0, plank), (0.86, 0.3, plain((0.16, 0.02, 0.03), 0.8))):
    p = hexa(k); v = [f(a, b, h * 0.2) for a, b in p] + [f(a, b, 0.42 if m is plank else 0.32) for a, b in p]; g = bpy.data.meshes.new('coffin'); g.from_pydata(v, [], [tuple(range(6))[::-1], tuple(range(6, 12))] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)]); g.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('coffin', g))
p = hexa(1.0)
for i in range(6):
    pipe([f(*p[i], 0.45), f(*p[(i + 1) % 6], 0.45)], 0.045, plank)
skull(f(0.0, 0.66, 0.36), 0.75, 1.25); pipe([f(0, 0.5, 0.4), f(0, -0.15, 0.4)], 0.035, bone); [pipe([f(-0.22, 0.4 - 0.13 * i, 0.38), f(0, 0.43 - 0.13 * i, 0.46), f(0.22, 0.4 - 0.13 * i, 0.38)], 0.022, bone) for i in range(5)]; [pipe([f(s * 0.12, -0.2, 0.4), f(s * 0.15, -0.8, 0.4)], 0.032, bone) for s in (-1, 1)]
l = on(11.15, -2.2, 0.35); v = [l(a, b, h + 0.12 * (a > 0)) for h in (0.03, 0.12) for a, b in hexa(1.05)]; g = bpy.data.meshes.new('lid'); g.from_pydata(v, [], [tuple(range(6))[::-1], tuple(range(6, 12))] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)]); g.materials.append(plank); bpy.context.scene.collection.objects.link(bpy.data.objects.new('lid', g))
box(l(0, 0.1, 0.14), (0.09, 1.2, 0.04), iron, turn=0.35, bevel=0.01); box(l(0, 0.42, 0.14), (0.5, 0.09, 0.04), iron, turn=0.35, bevel=0.01)
for x, y, t in ((-9.2, -2.1, 0.6), (9.1, -5.9, -0.7), (-7.0, 2.3, 0.4), (11.6, 3.6, -0.8), (-11.7, 0.9, 1.2)):
    skull((x, y, ground(x, y)), t, 1.15); bones(on(x + 0.5, y - 0.3, t), 4)
# the digger's barrow, full of earth, with his spade and a lantern
f = on(-9.3, -6.6, 0.5)
box(f(0, 0, 0.32), (0.85, 1.15, 0.36), plank, turn=0.5, bevel=0.03); ball(f(0, 0, 0.66), 0.5, earth, 0.4); ring(f(0, 0.95, 0.24), 0.23, 0.045, iron, rot=(0, math.pi / 2, 0.5)); [pipe([f(s * 0.36, 0.9, 0.3), f(s * 0.42, -1.3, 0.62)], 0.035, plank) for s in (-1, 1)]; [pipe([f(s * 0.36, -0.4, 0.4), f(s * 0.36, -0.5, 0)], 0.03, plank) for s in (-1, 1)]
pipe([f(0.1, -0.5, 0.75), f(0.55, 1.0, 0.95)], 0.028, bark); box(f(0.62, 1.2, 0.9), (0.26, 0.36, 0.04), iron, turn=0.2)
# flagstones that lead out between the graves, a broken column, urns, dry flowers
for k, y0 in ((-1, 0.95), (1, -0.3)):
    for i in range(9):
        x = k * (6.95 + i * 0.62); y = y0 + 0.22 * math.sin(i * 1.7); box((x, y, ground(x, y) - 0.03), (0.52, q.uniform(0.6, 0.95), 0.08), path, turn=q.uniform(-0.25, 0.25), bevel=0.04)
for x, y, t in ((-11.3, -2.9, 0.5), (9.6, 3.9, -0.5)):
    z = ground(x, y); tube((x, y, z), 0.42, 0.25, marble, n=24, bevel=0.03); tube((x, y, z + 0.2), 0.3, 0.8, marble, n=20); tube((x + 0.6, y - 0.5, z + 0.26), 0.28, 1.5, marble, rot=(math.pi / 2, 0, t + 1), n=20)
for x, y in ((-9.4, 0.3), (9.5, 2.7), (-9.7, -3.4), (9.6, -3.4)):
    model('antique_ceramic_vase_01', (x, y, ground(x, y)), x, 0.75, tint=(0.35, 0.4, 0.4))
    for i in range(12):
        p = (x + q.gauss(0, 0.13), y + q.gauss(0, 0.13), ground(x, y) + q.uniform(0.85, 1.15)); leaf(p, 0.17, plain(q.choice([(0.5, 0.04, 0.05), (0.6, 0.56, 0.58), (0.2, 0.08, 0.3)]), 0.7), q)
for i in range(260):
    x, y = q.uniform(-12.5, 12.5), q.uniform(-7.5, 5.5)
    if abs(x) > 6.8:
        leaf((x, y, ground(x, y) + 0.07), 0.17, plain(q.choice([(0.2, 0.11, 0.05), (0.13, 0.09, 0.05), (0.26, 0.12, 0.03)]), 0.9), q)
for k in (-1, 1):  # moonlight between the trees
    lamp((k * 10.5, -1, 7), 150, (0.5, 0.72, 1), 'steady', 5, 'AREA', to=(k * 9.8, -0.6, 0))
path['aged'] = True  # the earth lies just under it in places: age() would take those for edges
age(0.45, 0.65, (0.24, 0.28, 0.24))
sys.modules['kit'].CLOSE = 2.2
save('graveyard', '/w/rooms')
