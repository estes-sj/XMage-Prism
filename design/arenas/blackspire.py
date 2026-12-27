"""A plain of ash under a black tower: jagged walls, rivers of lava, a mountain of fire far behind."""
import random
import kit
from kit import *
from mathutils import noise
reset()
world((0.1, 0.05, 0.07), 0.5)
r = random.Random(5)
ash, slab = tex('rock_face_03', 0.42, (0.13, 0.12, 0.14), bump=4), tex('monastery_stone_floor', 0.24, (0.27, 0.26, 0.3), bump=2.2)
kit.BACK = 26
brick = tex('castle_brick_07', 0.42, (0.15, 0.14, 0.165), 0.7, bump=4)
black, iron = tex('rock_wall_10', 0.3, (0.13, 0.12, 0.14), 0.5, bump=1.6), plain((0.035, 0.032, 0.04), 0.35, 0.9)
hot, RED = lava(), (1, 0.27, 0.05)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=420, y_subdivisions=390, size=1, location=(0, 4, -0.1))
g = bpy.context.object; g.scale = (54, 50, 1); bpy.ops.object.transform_apply(scale=True)
def river(y):  # the middle of the river on each side
    return 8.2 + 0.7 * math.sin(y * 0.55) + 0.08 * math.sin(y * 1.7)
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
g.data.materials.append(ash); g.name = 'land'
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
# ---- the tower: ribbed tiers with pointed windows, balconies with thorns, flying buttresses, and a fire in its crown of horns
def shard(x, y, z, w, h, turn=0, lean=(0, 0)):
    """a split splinter of black rock, not two the same"""
    q = random.Random(round(x * 91 + y * 57 + h * 13)); n = 7; v = []
    for t in (0, 0.22, 0.5, 0.78, 1):
        for a in range(n):
            u = w * (1 - t) ** 0.8 * q.uniform(0.72, 1.12) + 0.01
            v.append((u * math.cos(a * 2 * math.pi / n) + 0.12 * w * t, u * math.sin(a * 2 * math.pi / n), h * (t + (q.uniform(-0.05, 0.05) if 0 < t < 1 else 0))))
    m = bpy.data.meshes.new('shard'); m.from_pydata(v, [], [(k * n + a, k * n + (a + 1) % n, (k + 1) * n + (a + 1) % n, (k + 1) * n + a) for k in range(4) for a in range(n)] + [tuple(range(4 * n, 5 * n))])
    m.materials.append(black); o = bpy.data.objects.new('shard', m); o.location, o.rotation_euler = (x, y, z), (lean[0], lean[1], turn); bpy.context.scene.collection.objects.link(o)
def horn(p, thick, mat=None, group=None):
    """a thorn that bends through `p`, thick at its foot and sharp at its end"""
    q = smooth([(*c, thick * (1 - i / (len(p) - 1)) ** 0.8 + 0.006, thick * (1 - i / (len(p) - 1)) ** 0.8 + 0.006) for i, c in enumerate(p)], 5); loft(q, mat or iron, n=8, group=group)
lit = plain((0.05, 0.01, 0), 0.9, glow=(1, 0.2, 0.025), k=1.15)
def arch(w, h, n=7):
    """the outline of a pointed window, `w` wide and `h` high, from its left foot over the top"""
    up = h - w * 0.87
    return [(-w / 2, 0), (-w / 2, up)] + [(w / 2 - w * math.cos(a * math.pi / 3 / n), up + w * math.sin(a * math.pi / 3 / n)) for a in range(1, n + 1)] + [(-w / 2 + w * math.cos(a * math.pi / 3 / n), up + w * math.sin(a * math.pi / 3 / n)) for a in range(n - 1, 0, -1)] + [(w / 2, up), (w / 2, 0)]
def window(at, turn, w, h):
    with placed(at, (0, 0, turn)):
        o = plate(arch(w, h), 0.02, lit); lamps['live'].append(o)
        pipe([(x, -0.05, z) for x, z in arch(w * 1.12, h * 1.05)], w * 0.09, iron); pipe([(0, -0.05, 0), (0, -0.05, h * 0.93)], w * 0.045, iron)
        for z in (0.3, 0.58):
            pipe([(-w / 2, -0.05, h * z), (w / 2, -0.05, h * z)], w * 0.035, iron)
        box((0, -0.08, -0.06), (w * 1.45, 0.16, 0.07), black, bevel=0.01)
T = 11.4
tiers = ((-0.5, 3.0, 3.4), (2.9, 2.3, 3.0), (5.9, 1.75, 2.9), (8.8, 1.3, 2.4))
for q, (z, w, h) in enumerate(tiers):
    tube((0, T, z), w, h, brick, top=w * 0.84, n=8, bevel=0.04)
    top = z + h
    tube((0, T, top - 0.16), w * 0.86, 0.3, black, top=w * 1.0, n=8, bevel=0.03); ring((0, T, top + 0.16), w * 0.99, 0.05, iron); ring((0, T, z + 0.5), w * 1.0, 0.04, iron)
    for i in range(8):  # a rib on every edge, which ends in a thorn that bends outward over the balcony
        a = i * math.pi / 4; c, d = math.cos(a), math.sin(a)
        loft([(w * 1.03 * c, T + w * 1.03 * d, z, 0.15, 0.15), (w * 0.95 * c, T + w * 0.95 * d, z + h * 0.6, 0.1, 0.1), (w * 0.93 * c, T + w * 0.93 * d, top, 0.08, 0.08)], black, n=6)
        horn([(w * 0.95 * c, T + w * 0.95 * d, top), (w * 1.16 * c, T + w * 1.16 * d, top + 0.35), (w * 1.2 * c, T + w * 1.2 * d, top + 0.8), (w * 1.08 * c, T + w * 1.08 * d, top + 1.3)], 0.1)
        for u in (-0.26, 0.26):
            e = a + math.pi / 8 + u; tube((w * 0.98 * math.cos(e), T + w * 0.98 * math.sin(e), top + 0.12), 0.03, 0.42, iron, top=0, n=6)
    for i in (4, 5, 6, 7):  # windows in the sides that face the table
        a = i * math.pi / 4 + math.pi / 8; f = w * 0.925 * 0.9
        window((f * 1.045 * math.cos(a), T + f * 1.045 * math.sin(a), z + h * 0.36), a + math.pi / 2, w * 0.24, h * 0.4)
for k in (-1, 1):  # flying buttresses from slender side towers
    for x, y, top in ((3.9, T - 1.2, 5.2), (3.2, T + 2.4, 6.6)):
        tube((k * x, y, -0.5), 0.5, top, brick, top=0.4, n=6, bevel=0.03); tube((k * x, y, top - 0.55), 0.4, 0.2, black, top=0.52, n=6); tube((k * x, y, top - 0.35), 0.46, 1.9, black, top=0.0, n=6)
        for i in range(6):
            a = i * math.pi / 3; horn([(k * x + 0.44 * math.cos(a), y + 0.44 * math.sin(a), top - 0.4), (k * x + 0.6 * math.cos(a), y + 0.6 * math.sin(a), top - 0.1), (k * x + 0.55 * math.cos(a), y + 0.55 * math.sin(a), top + 0.35)], 0.05)
        loft(smooth([(k * x, y, top - 1.0, 0.13, 0.22), (k * x * 0.78, y * 0.75 + T * 0.25, top + 0.1, 0.12, 0.2), (k * x * 0.5, y * 0.4 + T * 0.6, top + 0.65, 0.12, 0.2), (k * 1.3, T, top + 0.8, 0.12, 0.2)], 5), black, n=8)
    window((k * 3.9, T - 1.66, 2.6), 0, 0.26, 0.9)
Z = 11.2
tube((0, T, Z), 0.75, 0.9, brick, top=0.95, n=8, bevel=0.03)
for i in range(9):  # the crown: horns that close over the fire
    a = i * 2 * math.pi / 9 + 0.17; c, d = math.cos(a), math.sin(a); t = 2.5 + 0.7 * (i % 2)
    horn([(0.8 * c, T + 0.8 * d, Z + 0.5), (1.35 * c, T + 1.35 * d, Z + 1.2), (1.3 * c, T + 1.3 * d, Z + 1.2 + t * 0.45), (0.7 * c, T + 0.7 * d, Z + 0.9 + t)], 0.17, black)
bowl((0, T, Z + 1.05), 0.8, iron, None, 900, 2.6, 3)
lamp((0, 6.4, 2.6), 200, (1, 0.35, 0.08), 'live', 0.5); lamp((0, T - 6.4, 7.5), 420, RED, 'live', 1.6)
# ---- the gate: a pointed gateway between two towers, a grating half drawn up, a stair in the light behind it
G = 6.6
o = plate([(-1.75, -0.3), (-1.75, 3.5), (0, 4.5), (1.75, 3.5), (1.75, -0.3)] + [(x, z - 0.3 if z == 0 else z) for x, z in arch(2.3, 2.9)[::-1]], 0.75, brick, G + 0.4)
for w, y, t in ((2.4, G - 0.42, 0.09), (2.72, G - 0.38, 0.06), (3.0, G - 0.36, 0.035)):
    pipe([(x, y, z) for x, z in arch(w, 2.9 + (w - 2.3) * 0.7)], t, black if t > 0.05 else iron)
pipe([(-1.85, G - 0.05, 3.5), (0, G - 0.05, 4.6), (1.85, G - 0.05, 3.5)], 0.1, black)
for i in range(1, 6):
    for k in (-1, 1):
        x = k * i * 0.33; tube((x, G - 0.05, 4.58 - abs(x) * 0.6), 0.045, 0.5, iron, top=0, n=6)
tube((0, G - 0.05, 4.55), 0.08, 1.3, iron, top=0, n=6)
for i in range(7):
    x = -0.96 + i * 0.32; pipe([(x, G, 1.45), (x, G, 2.9)], 0.036, iron); tube((x, G, 1.45), 0.055, 0.32, iron, top=0, n=6, rot=(math.pi, 0, 0))
for z in (1.7, 2.05, 2.4):
    pipe([(-1.15, G, z), (1.15, G, z)], 0.03, iron)
model('bull_head', (0, G - 0.36, 3.12), 0, 0.95, tint=(0.2, 0.18, 0.2))
for i in range(7):  # the stair to the tower
    box((0, G + 0.7 + i * 0.3, -0.35), (2.6, 0.32, 0.35 + i * 0.16), slab, bevel=0.02)
lamp((0, G + 1.6, 2.2), 190, (1, 0.3, 0.05), 'live', 0.3)
for k in (-1, 1):
    x = k * 2.2; tube((x, G, -0.4), 0.72, 4.6, brick, top=0.6, n=8, bevel=0.04); tube((x, G, 0.0), 0.76, 0.14, black, n=8); tube((x, G, 4.05), 0.6, 0.35, black, top=0.8, n=8); tube((x, G, 4.4), 0.74, 0.3, brick, n=8)
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8; box((x + 0.66 * math.cos(a), G + 0.66 * math.sin(a), 4.68), (0.16, 0.26, 0.3), black, turn=a, bevel=0.02); horn([(x + 0.66 * math.cos(a), G + 0.66 * math.sin(a), 4.95), (x + 0.8 * math.cos(a), G + 0.8 * math.sin(a), 5.2), (x + 0.74 * math.cos(a), G + 0.74 * math.sin(a), 5.6)], 0.055)
    tube((x, G, 4.6), 0.42, 2.2, black, top=0, n=8); window((x, G - 0.69, 2.5), 0, 0.24, 0.8)
    # a long torn banner on each gate tower: a black tower under a red sun
    red = plain((0.12, 0.008, 0.01), 0.85); cloth((x - 0.36, G - 0.86, 2.3), (x + 0.36, G - 0.86, 2.3), 1.35, red, folds=3, deep=0.05, point=0.35, air=0.5); pipe([(x - 0.46, G - 0.86, 2.33), (x + 0.46, G - 0.86, 2.33)], 0.03, iron)
    # the wall: courses of brick on a sloped foot, a walk with teeth, buttresses with thorns and lit slits
    for i in range(4):
        x0 = k * (3.75 + i * 1.75); y0 = G + 0.1 + 0.16 * i * i; t = -k * 0.09 * (2 * i + 0.3); h = 2.5 + 0.12 * (i % 2)
        with placed((x0, y0, 0), (0, 0, t)):
            box((0, 0, -0.5), (1.86, 0.7, h + 0.5), brick, bevel=0.03); box((0, -0.1, -0.5), (1.86, 0.85, 0.85), black, bevel=0.08); box((0, -0.06, h), (1.9, 0.9, 0.16), black, bevel=0.03)
            for q in (-0.68, -0.05, 0.58):
                box((q, -0.36, h + 0.14), (0.38, 0.2, 0.44), black, bevel=0.02); tube((q, -0.36, h + 0.56), 0.05, 0.5, iron, top=0, n=6)
            for q in (-0.75, -0.45, -0.15, 0.15, 0.45, 0.75):  # corbels under the walk
                box((q, -0.42, h - 0.2), (0.12, 0.2, 0.22), black, bevel=0.02)
            window((-0.0, -0.37, 1.15), 0, 0.17, 0.72)
            box((k * 0.92, -0.38, -0.5), (0.34, 0.5, h * 0.8 + 0.5), brick, bevel=0.03); horn([(k * 0.92, -0.4, h * 0.78), (k * 0.92, -0.72, h * 0.78 + 0.35), (k * 0.92, -0.7, h * 0.78 + 0.95)], 0.13, black)
    model('gothic_statue', (k * 3.6, 5.5, 0.28), k * -0.15, 2.2, tint=(0.25, 0.22, 0.24)); box((k * 3.6, 5.5, -0.1), (1.35, 1.2, 0.4), black, bevel=0.05)
# ---- far behind: ridges like teeth, and the mountain of fire with lava running down its sides
far = tex('rock_face_03', 0.3, (0.07, 0.055, 0.065), 0.95, bump=4)
def ridge(y, high, seed, wide=34):
    n, m = 300, 22; v = []
    for j in range(m + 1):
        for i in range(n + 1):
            x = -wide + 2 * wide * i / n; h = high * (0.35 + 1.0 * (1 - abs(2 * noise.noise((x * 0.16, seed, 0)))) ** 2 + 0.3 * noise.noise((x * 0.6, seed, 2)) + 0.12 * noise.noise((x * 1.7, seed, 4))) * (1 - 0.72 * math.exp(-((x + 11.5) / 5.5) ** 2)); u = j / m
            c = crag(x * 0.8, u * 3.4 + seed) * 0.55 * min(1, u * 3) * min(1, (1.08 - u) * 4)  # split rock, as on the walls nearby
            v.append((x + 0.3 * c, y - (1 - u) * 3.4 - c, h * u ** 1.25 - 1 + 0.25 * c))
    g = bpy.data.meshes.new('ridge'); g.from_pydata(v, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]); g.materials.append(far); bpy.context.scene.collection.objects.link(bpy.data.objects.new('land', g))
ridge(17.5, 3.6, 7); ridge(21, 5.2, 23)
VX, VY, VH = -12.0, 23.5, 12.5
def slope(a, u):  # a point on the mountain: `a` around it, `u` from the crater to the foot
    q = 0.95 + 8.6 * u ** 1.25; q *= 1 + 0.16 * noise.noise((math.cos(a) * 2.2, math.sin(a) * 2.2, u * 1.5)) * min(1, u * 3) + 0.07 * noise.noise((a * 5, u * 4, 3))
    return VX + q * math.cos(a), VY + q * 0.42 * math.sin(a), VH * (1 - u) ** 1.12 + 0.35 * noise.noise((a * 1.5, 0, 9)) * (1 - u) - 0.8
n, m = 120, 34; v = [slope(i * 2 * math.pi / n, j / m) for j in range(m + 1) for i in range(n)]
g = bpy.data.meshes.new('volcano'); g.from_pydata(v, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)[::-1] for j in range(m) for i in range(n)]); g.materials.append(far); bpy.context.scene.collection.objects.link(bpy.data.objects.new('land', g))
glow = plain((0.05, 0, 0), 0.9, glow=(1, 0.09, 0.008), k=0.55)  # brighter turns flat yellow in 3D
tube((VX, VY, VH - 1.15), 0.95, 0.1, glow, n=24, group='live')
for a0, end, w in ((-1.9, 0.75, 0.13), (-1.3, 0.95, 0.17), (-0.7, 0.5, 0.09)):  # streams that part on their way down
    def down(a, u0, u1, w):
        p = [slope(a + 0.16 * math.sin(u * 13 + a0 * 7) * u, u) for u in np.linspace(u0, u1, 16)]
        loft([(x, y - 0.06, z + 0.05, w * (1 - 0.7 * i / 15), 0.09) for i, (x, y, z) in enumerate(p)], glow, n=6, group='live')
    down(a0, 0.0, end, w); down(a0 + 0.12, end * 0.45, end * 1.02, w * 0.6)
lamp((VX + 2.5, VY - 5.5, 8.5), 1600, RED, 'live', 2.5)
for k in (-1, 1):  # great braziers
    for y in (4.4, -5.0):
        x = k * 6.2
        for i in range(3):  # a foot of three claws, bound by a ring
            a = i * 2 * math.pi / 3 + 0.5; c, d = math.cos(a), math.sin(a)
            horn([(x + 0.42 * c, y + 0.42 * d, 1.32), (x + 0.5 * c, y + 0.5 * d, 0.95), (x + 0.16 * c, y + 0.16 * d, 0.6), (x + 0.3 * c, y + 0.3 * d, 0.22), (x + 0.62 * c, y + 0.62 * d, 0.0)][::-1], 0.03); loft(smooth([(x + 0.4 * c, y + 0.4 * d, 1.3, 0.05, 0.05), (x + 0.5 * c, y + 0.5 * d, 0.95, 0.07, 0.07), (x + 0.17 * c, y + 0.17 * d, 0.6, 0.08, 0.08), (x + 0.3 * c, y + 0.3 * d, 0.2, 0.07, 0.07), (x + 0.6 * c, y + 0.6 * d, 0.0, 0.04, 0.04)], 5), iron, n=8)
        ring((x, y, 0.6), 0.24, 0.05, iron); ball((x, y, 0.6), 0.13, iron); tube((x, y, -0.12), 0.8, 0.14, black, n=8, bevel=0.03)
        bowl((x, y, 1.42), 0.55, iron, None, 120, 2.5, x)
        for i in range(8):
            a = i * math.pi / 4; tube((x + 0.52 * math.cos(a), y + 0.52 * math.sin(a), 1.38), 0.05, 0.42, iron, top=0, n=6)
# spikes and rocks at the sides, chains between the posts, an old battle's iron
for i in range(34):
    k = r.choice((-1, 1)); x, y = k * r.uniform(9.9, 13), r.uniform(-7, 9)
    shard(x, y, -0.6, r.uniform(0.3, 0.8), r.uniform(1.4, 4.0), r.random() * 6, (r.uniform(-0.25, 0.25), k * r.uniform(-0.1, 0.35)))
# columns of basalt that broke off at different heights along the outer banks
for k in (-1, 1):
    for y0 in (-5.6, -2.3, 1.2, 4.4):
        for i in range(-2, 3):
            for j in range(-2, 2):
                x, y = k * (river(y0) + 2.1 + i * 0.36 + (j % 2) * 0.18), y0 + j * 0.32
                h = 2.3 - 0.75 * math.hypot(i - 1, j * 0.9) + r.uniform(-0.25, 0.35) + (0.5 if i > 0 else 0)
                if h > 0.2:
                    tube((x, y, -0.7), 0.205, h, black, n=6, bevel=0.015)
# what an old battle left: swords and spears in the ash, shields, a torn standard, chains on posts
for i, (x, y, t) in enumerate(((-6.9, -1.2, 0.2), (-6.75, 2.7, -0.3), (6.85, 2.4, 0.25), (6.7, -1.6, -0.15), (7.0, -3.9, 0.3))):
    model('antique_estoc', (x, y, -0.25), i * 1.3, 1.5, tilt=(math.pi + t * 0.7, t), tint=(0.55, 0.5, 0.5))
for x, y, t in ((-6.95, 0.5, 0.16), (-6.7, -3.4, -0.2), (6.95, 0.9, -0.14), (6.6, 3.6, 0.2)):
    q = (x + t * 2.3, y + 0.1, 2.2); pipe([(x, y, -0.3), q], 0.028, tex('bark_brown_02', 0.9, (0.12, 0.09, 0.07))); horn([q, (q[0] + t * 0.1, q[1], q[2] + 0.12), (q[0] + t * 0.3, q[1], q[2] + 0.42)], 0.05)
for x, y in ((-6.95, 0.5), (6.6, 3.6)):
    t = 0.16 if x < 0 else 0.2; cloth((x + t * 1.95, y + 0.08, 1.9), (x + t * 1.95 + 0.75, y + 0.08, 1.84), 0.8, plain((0.13, 0.01, 0.012), 0.9), folds=2, deep=0.07, point=-0.25, air=0.9)
model('ornate_medieval_mace', (-6.55, -4.4, 0.08), 0.9, 1.1, tilt=(math.pi / 2, 0), tint=(0.5, 0.45, 0.45))
for k in (-1, 1):  # chains sag between low posts along the edge of the floor, on the side of the lava
    post = [(k * 6.62, -2.6), (k * 6.85, -0.6), (k * 6.62, 1.5)]
    for x, y in post:
        tube((x, y, -0.2), 0.09, 0.85, iron, top=0.06, n=8); tube((x, y, 0.65), 0.08, 0.22, iron, top=0, n=6)
    for (x0, y0), (x1, y1) in zip(post, post[1:]):
        for i in range(1, 20):
            u = i / 20; ring((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.58 - 1.3 * u * (1 - u)), 0.062, 0.018, iron, rot=(0, (i % 2) * math.pi / 2, math.pi / 2))
for i in range(16):
    k = r.choice((-1, 1)); model('moon_rock_01', (k * r.uniform(6.6, 7.1), r.uniform(-6.5, 5), -0.15), r.random() * 6, width=r.uniform(0.35, 0.8), tint=(0.3, 0.26, 0.26))
model('kite_shield', (-6.3, 1.6, 0.0), 0.7, 1.1, tilt=(1.25, 0.2), tint=(0.4, 0.35, 0.35)); model('ornate_war_hammer', (6.6, 0.4, 0.1), 0.4, 1.5, tilt=(math.pi / 2, 0), tint=(0.5, 0.45, 0.45)); model('antique_estoc', (6.5, -3.2, 0.05), -0.3, 1.8, tilt=(math.pi / 2, 0), tint=(0.6, 0.55, 0.55))
lamp((3, 20, 14), 3.2, (1, 0.33, 0.14), 'steady', 0.1, 'SUN', to=(0, 0, 0)); lamp((0, -4, 10), 900, (0.62, 0.64, 0.86), 'steady', 9, 'AREA', to=(0, 0, 0))
for x, y, s in ((-3.5, 9.6, 0.3), (3.6, 9.4, 0.24)):
    mark('pulse', (x - 3, y, 0), (x + 3, y, 0), (x + 3, y, 5), (x - 3, y, 5), color=[0.16, 0.035, 0.01], speed=s)
mark('beast', (-10, -7, 0.05), (10, -7, 0.05), (10, 6, 0.05), (-10, 6, 0.05))
# ---- beyond the rivers, seen from above: the bones of a dragon on the left bank, a wrecked engine of war on the right
q = random.Random(61)
bone, plank = plain((0.2, 0.165, 0.125), 0.85), tex('dark_wood', 0.6, (0.3, 0.2, 0.15))
spine = smooth([(-11.6, 5.4, 0.5), (-10.9, 3.6, 1.35), (-11.3, 1.4, 1.75), (-11.0, -0.9, 1.6), (-11.5, -3.1, 1.0), (-10.7, -5.0, 0.45), (-10.2, -6.6, 0.15)], 7)
pipe(spine, 0.13, bone)
for i, p in enumerate(spine):
    if i % 2 == 0:
        a = spine[max(0, i - 1)]; b = spine[min(len(spine) - 1, i + 1)]; t = math.atan2(b[1] - a[1], b[0] - a[0]); u = i / (len(spine) - 1); w = 0.35 + 1.25 * math.sin(math.pi * min(1, u * 1.45)) ** 1.2 if u < 0.69 else 0.2
        ball((p[0], p[1], p[2]), 0.21, bone, 0.9); tube((p[0], p[1], p[2] + 0.08), 0.07, 0.42 * (0.5 + w * 0.5), bone, top=0.01, n=8)
        if 0.1 < u < 0.69:
            for s in (-1, 1):
                c, d = -math.sin(t) * s, math.cos(t) * s
                if (i, s) not in ((10, 1), (18, -1)):  # some are broken off
                    pipe(smooth([(p[0], p[1], p[2]), (p[0] + c * w * 0.6, p[1] + d * w * 0.6, p[2] + 0.1), (p[0] + c * w, p[1] + d * w, p[2] * 0.62), (p[0] + c * w * 0.92, p[1] + d * w * 0.92, 0.15), (p[0] + c * w * 0.66, p[1] + d * w * 0.66, -0.35)], 4), 0.062, bone)
hx, hy = -11.7, 6.2  # its skull, turned to the table
loft(smooth([(hx, hy, 0.75, 0.42, 0.36), (hx + 0.55, hy - 0.45, 0.72, 0.5, 0.4), (hx + 1.15, hy - 0.95, 0.56, 0.33, 0.27), (hx + 1.8, hy - 1.5, 0.42, 0.2, 0.15)], 4), bone, n=18); loft(smooth([(hx + 0.4, hy - 0.4, 0.25, 0.36, 0.1), (hx + 1.05, hy - 0.98, 0.12, 0.27, 0.09), (hx + 1.65, hy - 1.5, 0.1, 0.14, 0.07)], 4), bone, n=14)
for s in (-1, 1):
    ox, oy = 0.63 * s, 0.77 * s; ball((hx + 0.72 + 0.34 * ox, hy - 0.58 + 0.34 * oy, 0.86), 0.14, plain((0.004, 0.003, 0.003), 1)); horn([(hx + 0.1 + 0.25 * ox, hy - 0.1 + 0.25 * oy, 0.95), (hx - 0.4 + 0.5 * ox, hy + 0.35 + 0.5 * oy, 1.25), (hx - 0.75 + 0.8 * ox, hy + 0.9 + 0.8 * oy, 1.1)], 0.1, bone)
    for i in range(6):
        e = i / 5; tube((hx + 1.0 + 0.72 * e + 0.2 * ox * (1.3 - e), hy - 0.85 - 0.6 * e + 0.2 * oy * (1.3 - e), 0.42 - 0.03 * i), 0.035, 0.2, bone, top=0.004, rot=(math.pi, 0, 0), n=7)
# the engine: a frame on four wheels, a throwing arm that broke, stones beside it, spears and shields around
def beam(a, b, w=0.11):
    pipe([a, b], w, plank)
ex, ey, t = 11.0, 0.5, 0.35; f = lambda a, b, h=0.0: (ex + a * math.cos(t) - b * math.sin(t), ey + a * math.sin(t) + b * math.cos(t), 0.35 + h + 0.18 * a)
for a in (-0.75, 0.75):
    beam(f(a, -1.7), f(a, 1.7), 0.13); beam(f(a, -0.2), f(a * 0.7, 0.35, 1.7)); beam(f(a, 1.1), f(a * 0.7, 0.35, 1.7))
    for b in (-1.3, 1.3):
        c = f(a * 1.35, b, 0.05); ring(c, 0.48, 0.07, plank, rot=(0, math.pi / 2, t)); ring(c, 0.5, 0.03, iron, rot=(0, math.pi / 2, t)); ball(c, 0.12, iron)
        for i in range(4):
            u = i * math.pi / 4; o = 0.46; beam((c[0] - o * math.cos(u) * math.sin(t), c[1] + o * math.cos(u) * math.cos(t), c[2] + o * math.sin(u)), (c[0] + o * math.cos(u) * math.sin(t), c[1] - o * math.cos(u) * math.cos(t), c[2] - o * math.sin(u)), 0.03)
for b in (-1.6, -0.6, 0.6, 1.6):
    beam(f(-0.85, b), f(0.85, b), 0.09)
beam(f(-0.6, 0.35, 1.7), f(0.6, 0.35, 1.7), 0.1); beam(f(0, -1.5, 0.25), f(0.05, 0.5, 1.75), 0.1); beam(f(0.1, 0.9, 1.5), f(-0.5, 3.0, 0.1), 0.09); [ring(f(0, 0.35, 1.7 + 0.0 * i), 0.16 + 0.02 * i, 0.03, plain((0.35, 0.27, 0.16), 0.9), rot=(0, math.pi / 2, t)) for i in range(4)]
for i in range(9):
    model('moon_rock_01', (10.2 + q.uniform(-0.7, 0.9), -2.6 + q.uniform(-0.7, 0.5), q.uniform(-0.1, 0.3)), q.random() * 6, width=q.uniform(0.4, 0.62), tint=(0.42, 0.38, 0.38))
for i in range(13):
    k = 1 if i % 3 else -1; x, y = k * q.uniform(10.0, 12.6), q.uniform(-6.5, 5); a = q.uniform(-0.4, 0.4); pipe([(x, y, -0.3), (x + a, y + q.uniform(-0.5, 0.5), 1.9)], 0.028, plank); tube((x + a, y, 1.85), 0.06, 0.3, iron, top=0.003, n=6)
for x, y, u in ((10.3, 3.4, 0.4), (12.0, -4.4, 1.9), (9.9, -5.2, 2.6), (-10.0, 0.4, 1.2), (-12.5, -1.9, 0.2)):
    model('kite_shield', (x, y, 0.25), u, 1.15, tilt=(1.35, 0.15), tint=(0.62, 0.45, 0.42))
for x, y in ((11.4, 4.9), (-12.4, 2.6)):  # stones with a cut that glows
    box((x, y, -0.4), (0.8, 0.8, 2.6), black, turn=0.4, bevel=0.06, tilt=(0.08, 0.06)); [box((x + 0.42 * math.cos(0.4 + a), y + 0.42 * math.sin(0.4 + a), 0.4), (0.05, 0.12, 1.3), seam, turn=0.4 + a, group='live', bevel=0) for a in (0, math.pi / 2, math.pi, -math.pi / 2)]; lamp((x * 0.94, y - 0.6, 1.2), 30, RED, 'live', 0.3)
for k in (-1, 1):
    lamp((k * 11.2, -1, 7), 260, (0.7, 0.66, 0.85), 'steady', 5, 'AREA', to=(k * 10.8, -0.6, 0))
age(0.45, 0.6, (0.26, 0.22, 0.22))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('monastery_stone_floor', 0.24)
save('blackspire', '/w/rooms')
