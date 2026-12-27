"""The deck of a pirate ship at night: the captain's cabin with its lamps lit, cannons at the rails, a moonlit sea, and arms from the deep over the side."""
import random
from kit import *
reset()
world((0.03, 0.045, 0.085), 0.7)
r = random.Random(17)
planks, hull = tex('wood_floor_deck', 0.34, (0.46, 0.34, 0.24)), tex('medieval_wood', 0.4, (0.32, 0.2, 0.13))
dark, panel = tex('dark_wood', 0.4, (0.36, 0.23, 0.15)), tex('dark_paneled_wood', 0.4, (0.62, 0.4, 0.26))
gold, brass, iron = plain((0.8, 0.53, 0.18), 0.26, 1), plain((0.66, 0.43, 0.16), 0.32, 1), plain((0.035, 0.036, 0.04), 0.42, 0.9)
rope, red = plain((0.4, 0.29, 0.16), 0.9), plain((0.2, 0.02, 0.02), 0.5)
WARM, MOON = (1, 0.56, 0.2), (0.5, 0.68, 1)
S, B, T = 7.9, 6.0, 2.5  # half the deck's width, the cabin's front, the upper deck
# ---- the sea, and the sky down to it
HAZE = (0.03, 0.05, 0.095)


def sea():
    m = bpy.data.materials.new('sea'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.008, 0.032, 0.05, 1); b.inputs['Roughness'].default_value = 0.14
    at, put, big, small, add, bump = [n.new('ShaderNode' + k) for k in ('NewGeometry', 'Mapping', 'TexNoise', 'TexNoise', 'Math', 'Bump')]
    put.inputs['Scale'].default_value = (0.8, 1.5, 1); big.inputs['Scale'].default_value, small.inputs['Scale'].default_value = 0.55, 2.6; big.inputs['Detail'].default_value = 6; big.inputs['Distortion'].default_value = 0.7; small.inputs['Detail'].default_value = 5
    l.new(at.outputs['Position'], put.inputs[0]); l.new(put.outputs[0], big.inputs['Vector']); l.new(put.outputs[0], small.inputs['Vector']); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = 0.22
    l.new(small.outputs[0], add.inputs[0]); l.new(big.outputs[0], add.inputs[2]); l.new(add.outputs[0], bump.inputs['Height']); bump.inputs['Strength'].default_value = 0.9; bump.inputs['Distance'].default_value = 0.9; l.new(bump.outputs[0], b.inputs['Normal']); return m


box((0, 10, -2.7), (110, 60, 0.1), sea(), bevel=0)
box((0, 40, -3), (150, 0.2, 60), sky([(0.4, (0.002, 0.005, 0.018)), (0.55, (0.006, 0.013, 0.04)), (0.68, (0.025, 0.045, 0.1)), (0.82, (0.09, 0.13, 0.22))], 0.09, 0.8, (1, 1, 2.4), ('Z', 7, -2, HAZE)), bevel=0)
stars(260, lambda: (r.uniform(-40, 40), 39.7, r.uniform(2, 30)), r, 0.06)
moon((-19, 39.5, 11), 2.6)
h, _ = model('dutch_ship_large_01', (17.5, 24, -2.7), 0.7, 11.5); lamp((15, 21, 0.6), 90, WARM, 'steady', 0.6)
for x, y, w in ((-17, 17, 7), (-20.5, 20, 9), (20, 12, 5)):
    model('coast_rocks_01', (x, y, -3.0), x, width=w, tint=(0.4, 0.45, 0.55))
for k in (-1, 1):  # moonlight that moves on the waves beside the hull
    a, b = sorted((k * 8.6, k * 13.4)); mark('water', (a, -7, -2.6), (b, -7, -2.6), (b, 9, -2.6), (a, 9, -2.6), color=[0.2, 0.32, 0.5])
# ---- the deck: long planks, a hatch line of brass, the sides with rails and gun ports
box((0, -0.5, -0.4), (2 * S, 14.4, 0.4), planks, bevel=0)
for i in range(-7, 8):
    box((i * 1.05, -0.5, 0.0), (0.02, 14.4, 0.006), plain((0.012, 0.008, 0.006), 0.9), bevel=0)
_nail = ball((0, 0, -50), 0.022, iron, 0.5)
for y in (-5.6, -2.2, 1.4, 4.6):
    for i in range(-7, 8):
        for d in (-0.12, 0.12):
            c = _nail.copy(); c.location = (i * 1.05 + 0.5 * d + 0.52, y, 0.0); bpy.context.scene.collection.objects.link(c)
PORTS = (3.2, -0.4, -4.0)
for k in (-1, 1):
    x = k * (S + 0.1)
    box((x, -0.5, -2.9), (0.35, 14.6, 2.9), hull, bevel=0.03)
    for y0, y1 in ((-7.8, -4.55), (-3.45, -0.95), (0.15, 2.65), (3.75, 6.3)):  # between the ports
        box((x, (y0 + y1) / 2, 0), (0.3, y1 - y0, 1.05), panel, bevel=0.02)
    for y in PORTS:
        box((x, y, 0), (0.3, 1.1, 0.16), hull, bevel=0.02); box((x + k * 0.28, y, 0.98), (0.55, 1.05, 0.06), red, bevel=0.02, tilt=(0, k * -0.35))  # the port, its lid raised
    box((x, -0.75, 1.05), (0.52, 14.2, 0.12), dark, bevel=0.03); pipe([(x - k * 0.2, -7.8, 0.88), (x - k * 0.2, 6.2, 0.88)], 0.035, gold); pipe([(x - k * 0.2, -7.8, 0.1), (x - k * 0.2, 6.2, 0.1)], 0.05, gold)
    for i in range(10):
        y = -7.2 + i * 1.45
        if min(abs(y - p) for p in PORTS) > 0.62:
            box((x - k * 0.18, y, 0), (0.12, 0.2, 1.05), dark, bevel=0.02)
    for i in range(5):  # pins with rope made fast
        y = -6.4 + i * 2.6 + 0.35; tube((x, y, 1.12), 0.035, 0.24, brass, top=0.045, n=12); ring((x - k * 0.24, y, 0.86), 0.17, 0.045, rope, rot=(0, math.pi / 2, 0)); ring((x - k * 0.27, y + 0.03, 0.78), 0.2, 0.04, rope, rot=(0.1, math.pi / 2, 0))
    for y in PORTS:  # cannons run out
        model('cannon_01', (k * (S - 0.95), y, 0), k * math.pi / 2, width=2.1, tint=(0.6, 0.55, 0.5))
        for a, b, z in ((0, 0, 0), (0.2, 0, 0), (0, 0.2, 0), (0.2, 0.2, 0), (0.1, 0.1, 0.15)):
            ball((k * (S - 0.45) - k * a, y + 0.85 + b, 0.1 + z), 0.1, iron)
    # the shrouds: ropes that climb to the mast, with rungs between them
    foot = [(x, y, 1.15) for y in (-2.3, -1.75, -1.2, -0.65)]; top = (k * 5.2, 0.6, 12.0); at = lambda f, u: tuple(a + (b - a) * u for a, b in zip(f, top))
    for f in foot:
        pipe([f, top], 0.032, rope); ball((f[0], f[1], f[2] + 0.12), 0.09, dark, 1.2)
    for i in range(1, 22):
        pipe([at(f, i * 0.036) for f in foot], 0.018, rope)
# ---- the cabin: a carved front under the upper deck, windows with light behind them
box((0, B + 1.2, 0), (2 * S - 0.4, 2.4, T), panel, bevel=0.03)
box((0, B + 1.0, T), (2 * S, 3.0, 0.16), planks, bevel=0.03); box((0, B - 0.42, T - 0.12), (2 * S, 0.22, 0.32), dark, bevel=0.04); pipe([(-S, B - 0.55, T + 0.04), (S, B - 0.55, T + 0.04)], 0.045, gold); pipe([(-S, B - 0.12, 0.2), (S, B - 0.12, 0.2)], 0.05, gold)
lit = sky([(0.35, (0.22, 0.07, 0.012)), (0.55, (0.75, 0.3, 0.06)), (0.75, (1.4, 0.72, 0.2))], 1.1, 0.4)
for x in (-3.9, -2.2, 2.2, 3.9):
    box((x, B - 0.06, 0.55), (1.0, 0.1, 1.0), lit, group='live', bevel=0); tube((x, B - 0.06, 1.55), 0.5, 0.1, lit, rot=(math.pi / 2, 0, 0), group='live')
    arch = [(x - 0.55, B - 0.13, 0.5), (x - 0.55, B - 0.13, 1.55)] + [(x + 0.55 * math.cos(a), B - 0.13, 1.55 + 0.55 * math.sin(a)) for a in np.linspace(math.pi, 0, 15)[1:-1]] + [(x + 0.55, B - 0.13, 1.55), (x + 0.55, B - 0.13, 0.5), (x - 0.55, B - 0.13, 0.5)]
    pipe(arch, 0.06, gold)
    for d in (-0.18, 0.18):  # lead between the panes, crossed
        pipe([(x + d, B - 0.14, 0.5), (x + d, B - 0.14, 2.0)], 0.018, iron)
    for z in (0.85, 1.2, 1.55):
        pipe([(x - 0.5, B - 0.14, z), (x + 0.5, B - 0.14, z)], 0.018, iron)
    lamp((x, B - 0.7, 1.2), 60, WARM, 'live', 0.5)
for x in (-4.75, -3.05, -1.35, 1.35, 3.05, 4.75):  # turned pilasters
    tube((x, B - 0.2, 0), 0.15, 0.3, dark, top=0.12, n=20); tube((x, B - 0.2, 0.3), 0.09, 1.75, dark, top=0.08, n=20); tube((x, B - 0.2, 2.05), 0.1, 0.32, dark, top=0.19, n=20); ring((x, B - 0.2, 0.32), 0.12, 0.03, gold); ring((x, B - 0.2, 2.02), 0.11, 0.03, gold)
for k in (-1, 1):  # the double door
    box((k * 0.47, B - 0.12, 0), (0.9, 0.12, 2.1), dark, bevel=0.03)
    for z in (0.18, 1.15):
        box((k * 0.47, B - 0.2, z), (0.62, 0.06, 0.78), panel, bevel=0.04)
    ring((k * 0.14, B - 0.24, 1.02), 0.07, 0.018, gold, rot=(math.pi / 2, 0, 0))
ring((0, B - 0.22, 2.32), 0.26, 0.05, gold, rot=(math.pi / 2, 0, 0)); model('lion_head', (0, B - 0.35, 2.08), 0, 0.5, tint=(1.0, 0.65, 0.25))
# the upper deck: a railing of turned posts, stairs at both sides, the wheel
for i in range(25):
    x = -6.0 + i * 0.5
    if abs(x) > 0.7:
        tube((x, B - 0.35, T + 0.16), 0.05, 0.28, dark, top=0.075, n=12); tube((x, B - 0.35, T + 0.44), 0.075, 0.3, dark, top=0.04, n=12)
for k in (-1, 1):
    box((k * 3.45, B - 0.35, T + 0.72), (5.5, 0.2, 0.1), dark, bevel=0.03); pipe([(k * 0.75, B - 0.46, T + 0.77), (k * 6.2, B - 0.46, T + 0.77)], 0.022, gold)
    for i in range(9):
        box((k * 7.0, B - 2.95 + i * 0.32, 0.27 * i), (1.25, 0.36, 0.1), planks, bevel=0.015); box((k * 7.0, B - 2.95 + i * 0.32 + 0.14, 0.27 * i - 0.17), (1.2, 0.05, 0.19), dark, bevel=0)
    for d in (-0.62, 0.62):
        pipe([(k * 7.0 + d, B - 3.1, 0.12), (k * 7.0 + d, B - 0.25, 2.5)], 0.07, dark); pipe([(k * 7.0 + d, B - 3.1, 0.95), (k * 7.0 + d, B - 0.25, 3.3)], 0.04, dark)
        for i in range(4):
            tube((k * 7.0 + d, B - 3.05 + 0.93 * i, 0.15 + 0.79 * i), 0.035, 0.84, dark, n=10)
    # great stern lanterns
    x = k * 6.25; tube((x, B - 0.35, T + 0.16), 0.09, 0.75, brass, n=16); tube((x, B - 0.35, T + 0.9), 0.12, 0.42, plain((0, 0, 0), 0.4, glow=(1, 0.5, 0.13), k=1.5), top=0.2, n=6, group='live'); tube((x, B - 0.35, T + 1.32), 0.26, 0.25, brass, top=0.03, n=6); lamp((x, B - 0.9, T + 1.0), 110, WARM, 'live', 0.25)
    for i in range(6):
        a = i * math.pi / 3; pipe([(x + 0.13 * math.cos(a), B - 0.35 + 0.13 * math.sin(a), T + 0.9), (x + 0.22 * math.cos(a), B - 0.35 + 0.22 * math.sin(a), T + 1.33)], 0.018, brass)
WZ = T + 0.86
box((0, B + 0.12, T + 0.16), (0.3, 0.3, 0.75), dark, bevel=0.04); tube((0, B - 0.02, WZ), 0.13, 0.2, brass, rot=(math.pi / 2, 0, 0)); ring((0, B - 0.08, WZ), 0.5, 0.05, dark, rot=(math.pi / 2, 0, 0)); ring((0, B - 0.12, WZ), 0.5, 0.02, gold, rot=(math.pi / 2, 0, 0))
for i in range(8):
    a = i * math.pi / 4 + 0.2; e = lambda q: (q * math.cos(a), B - 0.08, WZ + q * math.sin(a)); pipe([e(0.1), e(0.56)], 0.026, dark); pipe([e(0.56), e(0.74)], 0.036, dark); ball(e(0.75), 0.04, brass)
lamp((0, B - 1.6, T + 1.5), 45, WARM, 'live', 0.4)
# ---- in the planks: a rose of the winds in brass
Y = -0.8
ring((0, Y, 0.0), 3.3, 0.05, brass); ring((0, Y, 0.0), 3.0, 0.022, brass); ring((0, Y, 0.0), 1.0, 0.035, brass); ring((0, Y, 0.0), 0.82, 0.014, brass)
for i in range(16):
    a = i * math.pi / 8; q = (2.85, 1.55, 2.15, 1.55)[i % 4]; w = (0.34, 0.1, 0.22, 0.1)[i % 4]; f = lambda u, v: (u * math.cos(a) - v * math.sin(a), Y + u * math.sin(a) + v * math.cos(a), 0.008)
    g = bpy.data.meshes.new('ray'); g.from_pydata([f(1.03, 0), f(1.03 + w, w), f(q, 0), f(1.03 + w, -w)], [], [(0, 2, 1), (0, 3, 2)]); g.materials.append(brass); g.materials.append(iron); g.polygons[1].material_index = 1; bpy.context.scene.collection.objects.link(bpy.data.objects.new('ray', g))
    pipe([f(1.03, 0), f(1.03 + w, w), f(q, 0), f(1.03 + w, -w), f(1.03, 0)], 0.014, gold)
for i in range(72):
    a = i * math.pi / 36; f = lambda u: (u * math.cos(a), Y + u * math.sin(a), 0.0); pipe([f(3.06), f(3.24 if i % 3 else 3.16)], 0.012, brass)
# ---- what lies about: casks, crates, coils of rope, plunder, a chart on a cask
def coil(x, y, q, z=0.0):
    pipe([(x + (q - 0.028 * (i / 12)) * math.cos(i * 0.52), y + (q - 0.028 * (i / 12)) * math.sin(i * 0.52), z + 0.05 + 0.03 * (i // 60)) for i in range(int(12 * q / 0.05))], 0.034, rope)
    pipe(smooth([(x + q, y, z + 0.04), (x + q + 0.25, y - 0.3, 0.04), (x + q + 0.15, y - 0.7, 0.04), (x + q + 0.55, y - 0.95, 0.04)], 8), 0.034, rope)
coil(-5.4, -5.9, 0.55); coil(5.2, 4.7, 0.5); coil(6.2, -6.2, 0.48)
for x, y, s in ((-5.55, 4.85, 1.0), (-4.75, 5.15, 0.95), (6.6, -2.2, 0.95)):
    model('wine_barrel_01', (x, y, 0), r.random() * 6, 1.05 * s, tint=(0.75, 0.6, 0.5))
model('wooden_crate_02', (-6.6, 1.4, 0), 0.2, width=1.0, tint=(0.7, 0.6, 0.5)); model('wooden_crate_01', (6.5, 1.35, 0), -0.3, 0.85, tint=(0.7, 0.6, 0.5)); model('wooden_crate_01', (-6.45, -2.2, 0), 0.5, 0.8, tint=(0.7, 0.6, 0.5)); model('wooden_bucket_01', (4.9, 5.35, 0), 0, 0.5)
model('treasure_chest', (4.0, 5.0, 0), -0.25, 0.95); coin = plain((0.95, 0.6, 0.16), 0.25, 1)
for i in range(60):
    q = abs(r.gauss(0, 0.5)); a = r.uniform(3.6, 6.0); tube((4.0 + q * math.cos(a), 4.55 + q * math.sin(a), 0.01 + 0.02 * r.random()), 0.055, 0.012, coin, n=14)
model('Lantern_01', (-6.5, -2.2, 0.8), 0.4, 0.55); lamp((-6.2, -2.4, 1.25), 34, WARM, 'live', 0.12); model('Lantern_01', (6.5, 1.3, 0.85), 0.4, 0.55); lamp((6.2, 1.1, 1.3), 34, WARM, 'live', 0.12)
tube((-5.55, 4.85, 1.05), 0.52, 0.03, dark, n=40); paper = plain((0.58, 0.45, 0.27), 0.85); box((-5.5, 4.8, 1.085), (0.8, 0.6, 0.008), paper, turn=0.3, bevel=0); tube((-5.1, 4.95, 1.13), 0.04, 0.6, paper, rot=(math.pi / 2, 0, 0.3), n=14); model('seadogs_compass', (-5.7, 4.65, 1.095), 0.6, width=0.24)
pipe(smooth([(-5.75, 4.95, 1.097), (-5.6, 4.8, 1.097), (-5.45, 4.9, 1.097), (-5.3, 4.72, 1.097)], 6), 0.007, red)
model('antique_estoc', (-5.6, -3.0, 0.04), 0.9, 1.7, tilt=(math.pi / 2, 0))
# the anchor, made fast at the foot of the stairs
with placed((5.75, 3.4, 0.0), (-0.35, 0, -0.5), 1.15):
    tube((0, 0, 0.18), 0.07, 1.5, iron, n=16); pipe([(-0.42, 0, 1.45), (0.42, 0, 1.45)], 0.055, dark); ring((0, 0, 1.8), 0.14, 0.03, iron, rot=(math.pi / 2, 0, 0)); pipe(smooth([(-0.62, 0, 0.62), (-0.42, 0, 0.26), (0, 0, 0.1), (0.42, 0, 0.26), (0.62, 0, 0.62)], 8), 0.07, iron)
    for k in (-1, 1):
        plate([(k * 0.62, 0.86), (k * 0.78, 0.5), (k * 0.44, 0.56)][::k], 0.05, iron, 0.025)
# ---- the arms of something large, over the side
skin = tex('rock_wall_08', 0.9, (0.46, 0.09, 0.14), rough=0.16, bump=0.7); pale = plain((0.62, 0.32, 0.3), 0.3)


_cup, _pit = ring((0, 0, -50), 0.27, 0.1, pale), ball((0, 0, -50), 0.17, skin, 0.6)


def _again(o, at, size, turn):
    c = o.copy(); c.location, c.rotation_euler, c.scale = at, turn, tuple(size * v for v in (1, 1, 0.6 if o is _pit else 1)); bpy.context.scene.collection.objects.link(c)


def tentacle(points, thick, inner, seed):
    """a body that thins to its tip, two rows of suckers along the side toward `inner`"""
    if WHOLE:  # a slow wave runs along it to the tip
        mark('curl', *points, speed=0.62 + 0.09 * seed, thick=thick)
    c = smooth(points, 14); n = len(c); w = [thick * (1 - 0.93 * (i / (n - 1)) ** 0.8) for i in range(n)]
    loft([(*p, q, q * 0.92) for p, q in zip(c, w)], skin, 26)
    for i in range(3, n - 2, 2):
        p, d = Vector(c[i]), (Vector(c[i + 1]) - Vector(c[i - 1])).normalized(); to = Vector(inner(i / n)); to = (to - d * to.dot(d)).normalized(); side = d.cross(to)
        for k in (-1, 1):
            o = p + (to * 0.82 + side * k * 0.52).normalized() * w[i] * 0.95; e = (to * 0.82 + side * k * 0.52).to_track_quat('Z', 'Y').to_euler(); _again(_cup, o, w[i], e); _again(_pit, o, w[i], e)


tentacle([(10.4, -1.3, -3.2), (9.6, -1.7, -0.4), (8.8, -1.9, 1.5), (7.6, -2.1, 2.0), (6.75, -2.4, 1.35), (6.35, -2.9, 0.5), (5.75, -3.35, 0.22), (5.1, -3.2, 0.2), (4.95, -2.75, 0.18), (5.3, -2.6, 0.15)], 0.56, lambda u: (-0.5, 0, -1), 1)
tentacle([(-11.0, 2.6, -3.2), (-10.2, 2.2, 0.4), (-9.5, 1.7, 2.6), (-8.5, 1.4, 3.7), (-7.6, 1.5, 3.6), (-7.2, 1.8, 2.9), (-7.55, 2.0, 2.45), (-7.95, 1.9, 2.7)], 0.5, lambda u: (0.8, -0.1, -0.6), 2)
tentacle([(11.2, 5.6, -3.2), (10.6, 5.2, 0.6), (10.0, 4.8, 2.8), (9.6, 4.6, 4.2), (9.0, 4.5, 4.8), (8.5, 4.4, 4.5), (8.6, 4.4, 4.05)], 0.44, lambda u: (-1, -0.3, 0), 3)
if not WHOLE:
    for x0, x1, y, z in ((7.4, 10.0, -2.1, 2.7), (-10.8, -7.0, 1.7, 4.0), (8.2, 11.0, 4.7, 5.0)):  # they feel their way about
        mark('sway', (x0, y, 1.0), (x1, y, 1.0), (x1, y, z), (x0, y, z), speed=0.55)
# ---- light: the moon over the left side, a soft fill for the deck
lamp((-14, 16, 17), 3.4, MOON, 'steady', 0.03, 'SUN', to=(0, 0, 0)); lamp((0, -3, 9), 330, (0.72, 0.8, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((0, 0, 6), 150, (1, 0.66, 0.36), 'live', 1.5)
age(0.5, 0.6)
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('wood_floor_deck', 0.34)
save('galleon', '/w/rooms')
