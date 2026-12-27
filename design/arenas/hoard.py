"""A dragon's hoard: heaps of gold in a cave, and two eyes in the dark behind them."""
import random
from kit import *
from mathutils import noise
reset()
world((0.03, 0.03, 0.05), 0.4)
r = random.Random(12)
rock, slab = tex('rock_face_03', 0.2, (0.3, 0.27, 0.27), bump=2.2), tex('monastery_stone_floor', 0.2, (0.3, 0.27, 0.25), bump=1.6)
gold, old = plain((0.95, 0.62, 0.18), 0.24, 1), plain((0.6, 0.36, 0.12), 0.4, 1)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=240, y_subdivisions=220, size=1, location=(0, 2, -0.12))
g = bpy.context.object; g.scale = (40, 34, 1); bpy.ops.object.transform_apply(scale=True)
for v in g.data.vertices:
    x, y = v.co.x, v.co.y + 2
    far = max(0, max(abs(x) / 8.6, y / 6.6) - 1)
    mouth = max(0, 1 - ((x / 3.4) ** 2)) if y > 5 else 0
    v.co.z = noise.noise((x * 0.7, y * 0.7, 1)) * 0.12 + min(8, far * 11) * (0.75 + 0.6 * noise.noise((x * 0.35, y * 0.35, 5))) * (1 - 0.97 * mouth)
g.data.materials.append(rock); bpy.ops.object.shade_smooth()
box((0, -0.6, -0.35), (12.4, 8.6, 0.38), slab, bevel=0.14)
# ---- the way into the dark, with what lives there
box((0, 12, -1), (14, 0.4, 9), plain((0.004, 0.003, 0.004), 1), bevel=0)
for k in (-1, 1):
    for i in range(7):  # teeth of stone around it
        a = 0.25 + i * 0.2; x, z = 3.7 * math.cos(a) * k, 4.6 * math.sin(a)
        o = ball((x, 6.8, z), 0.85 + 0.25 * r.random(), rock, 1.2); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.5; d.texture, d.strength, d.texture_coords = t, 0.8, 'GLOBAL'
        if i > 2:
            tube((x * 0.86, 6.5, z - 1.35), 0.02, 1.0 + 0.4 * r.random(), rock, top=0.2, n=9)
def scales(low=(0.012, 0.004, 0.004), mid=(0.11, 0.014, 0.012), rim=(0.23, 0.028, 0.018), many=11):
    """a hide of overlapping scales: cells that bulge, with a lighter rim; dark red unless told otherwise"""
    m = bpy.data.materials.new('scales'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new
    g, v, e, c, n, u = N('ShaderNodeNewGeometry'), N('ShaderNodeTexVoronoi'), N('ShaderNodeTexVoronoi'), N('ShaderNodeValToRGB'), N('ShaderNodeTexNoise'), N('ShaderNodeBump')
    v.inputs['Scale'].default_value = e.inputs['Scale'].default_value = many; e.feature = 'DISTANCE_TO_EDGE'; n.inputs['Scale'].default_value = 1.3
    for q in (v, e, n):
        L(g.outputs['Position'], q.inputs['Vector'])
    r = c.color_ramp.elements; r[0].position, r[0].color, r[1].position, r[1].color = 0.0, (*low, 1), 0.3, (*rim, 1); r.new(0.12).color = (*mid, 1)
    L(e.outputs['Distance'], c.inputs[0]); x = N('ShaderNodeVectorMath'); x.operation = 'MULTIPLY_ADD'; x.inputs[1].default_value = (1.7,) * 3; x.inputs[2].default_value = (0.15,) * 3
    w = N('ShaderNodeVectorMath'); w.operation = 'MULTIPLY'; L(n.outputs[0], x.inputs[0]); L(c.outputs[0], w.inputs[0]); L(x.outputs[0], w.inputs[1]); L(w.outputs[0], b.inputs['Base Color'])
    s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; s.inputs[0].default_value = 1; L(v.outputs['Distance'], s.inputs[1]); L(s.outputs[0], u.inputs['Height']); u.inputs['Strength'].default_value, u.inputs['Distance'].default_value = 1, 0.05
    L(u.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.34; b.inputs['Coat Weight'].default_value = 0.25
    return m


hide, horn, bone, black = scales(), plain((0.2, 0.14, 0.09), 0.35, clear=0.3), plain((0.72, 0.62, 0.44), 0.35), plain((0.004, 0.003, 0.003), 0.5)
eye = plain((0.1, 0.02, 0), 0.25, glow=(1, 0.5, 0.05), k=3.2)
dark_horn = plain((0.035, 0.022, 0.02), 0.4)


def spike(at, way, long, wide, m=None):
    d = Vector(way).normalized(); p = Vector(at)
    loft([(*(p + d * long * t + Vector((0, 0, -0.12 * long * t * t))), wide * (1 - t) ** 0.8 + 0.004, wide * (1 - t) ** 0.8 + 0.004) for t in (0, 0.25, 0.5, 0.75, 0.92, 1)], m or dark_horn, 10)


# ---- the dragon: its head lies on the gold before the cave, one eye open for whoever comes
skull = [(0, 10.6, 3.3, 1.25, 1.1), (0, 9.4, 3.0, 1.05, 0.95), (0, 8.5, 2.45, 1.0, 0.85), (0, 7.9, 2.2, 1.28, 0.86), (0, 7.3, 2.08, 1.3, 0.8), (0, 6.8, 1.92, 1.02, 0.66), (0, 6.25, 1.74, 0.72, 0.48), (0, 5.7, 1.64, 0.6, 0.4), (0, 5.2, 1.6, 0.6, 0.4), (0, 4.88, 1.55, 0.5, 0.33), (0, 4.7, 1.5, 0.24, 0.16)]
loft(smooth(skull, 5), hide, 44, flat=0.45)
jaw = [(0, 8.2, 1.35, 1.05, 0.4), (0, 7.2, 1.18, 0.98, 0.3), (0, 6.2, 1.06, 0.62, 0.22), (0, 5.3, 1.04, 0.5, 0.2), (0, 4.95, 1.08, 0.34, 0.14)]
loft(smooth(jaw, 5), hide, 36, flat=0.2)
loft([(0, 7.6, 1.36, 0.8, 0.1), (0, 5.2, 1.2, 0.4, 0.08)], plain((0.1, 0.01, 0.006), 0.5, glow=(1, 0.2, 0.02), k=0.5), 20, group='live')  # heat behind its teeth
for k in (-1, 1):
    # brow, eye, nostril, cheek
    loft(smooth([(k * 0.98, 7.75, 2.62, 0.16, 0.13), (k * 0.98, 7.2, 2.62, 0.24, 0.17), (k * 0.84, 6.7, 2.36, 0.19, 0.13), (k * 0.6, 6.25, 2.1, 0.07, 0.06)], 5), hide, 16)
    ball((k * 0.93, 6.93, 2.17), 0.23, eye, 0.86, group='live'); box((k * 0.955, 6.71, 2.0), (0.045, 0.05, 0.34), black, bevel=0.015)
    loft(smooth([(k * 1.06, 7.2, 1.9, 0.16, 0.1), (k * 0.92, 6.72, 1.92, 0.16, 0.08), (k * 0.72, 6.4, 1.92, 0.05, 0.04)], 5), hide, 14)
    loft(smooth([(k * 0.3, 5.55, 1.96, 0.13, 0.09), (k * 0.3, 5.15, 1.98, 0.17, 0.13), (k * 0.27, 4.92, 1.86, 0.1, 0.08)], 5), hide, 14); ball((k * 0.31, 4.93, 1.82), 0.085, black, 0.7)
    mark('smoke', (k * 0.31 - 0.75, 4.85, 1.85), (k * 0.31 + 0.75, 4.85, 1.85), (k * 0.31 + 0.75, 4.85, 4.1), (k * 0.31 - 0.75, 4.85, 4.1))
    # great horns that sweep back and up, smaller ones behind the jaw
    loft(smooth([(k * 0.7, 8.0, 2.7, 0.3, 0.27), (k * 1.3, 8.15, 2.95, 0.26, 0.24), (k * 1.95, 7.8, 3.0, 0.2, 0.19), (k * 2.45, 7.1, 2.95, 0.14, 0.13), (k * 2.55, 6.4, 3.2, 0.08, 0.07), (k * 2.4, 5.95, 3.55, 0.015, 0.015)], 6), [horn, horn, dark_horn], 18)
    for i, (y, z, l) in enumerate(((8.0, 2.1, 1.0), (7.7, 1.7, 0.85), (7.35, 1.4, 0.65))):
        spike((k * 1.15, y, z), (k, 0.5, 0.18 - 0.1 * i), l, 0.13, horn)
    for i in range(9):  # teeth, long at the front
        y = 5.0 + 0.24 * i; x = np.interp(y, [4.9, 5.3, 6.3, 7.2], [0.36, 0.53, 0.63, 0.9]); l = (0.36, 0.3, 0.2, 0.17, 0.24, 0.17, 0.15, 0.13, 0.11)[i]
        spike((k * x, y, 1.42), (0, -0.12, -1), l, 0.055, bone)
        if i % 2:
            spike((k * x * 0.92, y - 0.1, 1.16), (0, -0.05, 1), l * 0.8, 0.045, bone)
    # a forefoot on the gold
    loft(smooth([(k * 3.1, 8.6, 1.6, 0.6, 0.6), (k * 2.9, 7.4, 1.5, 0.5, 0.45), (k * 2.35, 6.3, 1.25, 0.42, 0.34), (k * 2.15, 5.7, 1.1, 0.5, 0.26)], 5), hide, 24)
    for i, a in enumerate((-0.75, -0.25, 0.25, 0.75)):
        dx, dy = math.sin(a), -math.cos(a); b = (k * 2.15 + dx * 0.3, 5.6 + dy * 0.1)
        loft(smooth([(b[0], b[1], 1.12, 0.17, 0.15), (b[0] + dx * 0.4, b[1] + dy * 0.4, 1.16, 0.15, 0.15), (b[0] + dx * 0.72, b[1] + dy * 0.72, 0.98, 0.13, 0.12)], 5), hide, 14)
        loft(smooth([(b[0] + dx * 0.66, b[1] + dy * 0.66, 1.03, 0.1, 0.1), (b[0] + dx * 0.95, b[1] + dy * 0.95, 0.98, 0.07, 0.07), (b[0] + dx * 1.12, b[1] + dy * 1.12, 0.74, 0.01, 0.01)], 5), horn, 12)
    lamp((k * 1.4, 5.7, 3.0), 34, (1, 0.6, 0.25), 'live', 0.3)
for i in range(9):  # the crest
    y = 7.2 + i * 0.4; spike((0, y, np.interp(y, [7.2, 7.9, 8.5, 9.4, 10.6], [2.85, 3.02, 3.25, 3.9, 4.35])), (0, 0.75, 1), 0.42 + 0.06 * i, 0.12)
for i in range(4):
    spike((0, 5.75 + 0.36 * i, 2.0 + 0.12 * i), (0, 0.6, 1), 0.16 + 0.03 * i, 0.06)
tail = smooth([(3.9, 9.0, 1.2, 0.95, 0.85), (5.2, 7.3, 1.5, 0.8, 0.72), (6.9, 6.2, 1.9, 0.64, 0.58), (8.5, 4.9, 1.9, 0.5, 0.46), (9.1, 3.2, 1.45, 0.38, 0.35), (8.7, 1.7, 1.15, 0.27, 0.25), (7.7, 0.9, 1.0, 0.18, 0.16), (6.9, 1.25, 0.75, 0.1, 0.09), (6.6, 1.9, 0.5, 0.05, 0.05)], 8)
loft(tail, hide, 26)  # the tail, round the heaps at the right
for i in range(3, len(tail) - 4, 3):
    x, y, z, w, h = tail[i]; spike((x, y, z + h * 0.92), (0.1, 0.35, 1), 0.2 + w * 0.6, 0.05 + w * 0.13)
plate_ = loft([(6.66, 1.7, 0.56, 0.05, 0.05), (6.58, 1.95, 0.5, 0.3, 0.05), (6.5, 2.4, 0.4, 0.02, 0.02)], dark_horn, 12)
# ---- gold: struck coins of three metals that follow the slope of their heap, in one mesh
GOLDS = [plain((1.0, 0.66, 0.2), 0.2, 1), plain((0.85, 0.5, 0.13), 0.27, 1), plain((0.95, 0.74, 0.4), 0.22, 1)]
bed = plain((0.2, 0.1, 0.025), 0.55, 1)
_n = 14
_ring = [(math.cos(i * 2 * math.pi / _n), math.sin(i * 2 * math.pi / _n)) for i in range(_n)]
SHAPE = np.array([(q * c, q * s, z) for q, z in ((1, -0.1), (1, 0.1), (0.82, 0.1), (0.76, 0.05)) for c, s in _ring] + [(0, 0, 0.05)])
FACES = [(j * _n + i, j * _n + (i + 1) % _n, (j + 1) * _n + (i + 1) % _n, (j + 1) * _n + i) for j in range(3) for i in range(_n)] + [(3 * _n + i, 3 * _n + (i + 1) % _n, 4 * _n) for i in range(_n)] + [tuple(range(_n))[::-1]]
if os.environ.get('REAL'):  # walked through, each coin is a clean disk of few faces; thinned, they would turn to flakes
    _n = 10; _ring = [(math.cos(i * 2 * math.pi / _n), math.sin(i * 2 * math.pi / _n)) for i in range(_n)]
    SHAPE = np.array([(c, s, z) for z in (-0.1, 0.1) for c, s in _ring]); FACES = [(i, (i + 1) % _n, _n + (i + 1) % _n, _n + i) for i in range(_n)] + [tuple(range(_n, 2 * _n))]
coins = []


def coin(x, y, z, up=(0, 0, 1), size=None, loose=0.35):
    d = (Vector(up).normalized() + Vector((r.gauss(0, loose), r.gauss(0, loose), 0))).normalized()
    m = np.array(d.to_track_quat('Z', 'Y').to_matrix()); coins.append((SHAPE * (size or r.choice((0.075, 0.09, 0.09, 0.105, 0.12))) @ m.T + np.array((x, y, z)), r.randrange(3)))


def field(x, y):
    return not (-5.7 < x < 5.7 and -4.8 < y < 3.3)


def mound(x, y, w, h, n, deep=1.0):
    ball((x, y, -0.12), w * 0.97, bed, h / w * 0.94)
    for _ in range(n):
        a, q = r.random() * 2 * math.pi, math.sqrt(r.random()) * 1.1; c, s = math.cos(a), math.sin(a); px, py = x + w * q * c, y + w * q * s
        if not field(px, py):
            continue
        t = min(q, 0.97); e = math.sqrt(1 - t * t); z = max(0.02, -0.12 + h * (math.sqrt(max(0, 1 - q * q)))) + r.uniform(0, 0.05)
        coin(px, py, z, (h * t * c / w, h * t * s / w, e) if q < 0.99 else (0, 0, 1))


HEAPS = ((-7.9, 4.6, 2.3, 1.7, 3000), (7.6, 4.2, 2.1, 1.35, 2400), (-8.5, 0.2, 1.8, 1.05, 1900), (8.5, -0.6, 1.8, 1.0, 1900), (-8.0, -4.7, 1.9, 1.1, 2100), (8.1, -5.0, 1.9, 1.0, 2100), (-4.3, 5.7, 1.9, 1.05, 2000), (4.3, 5.7, 1.9, 1.0, 2000), (0, 5.7, 2.3, 0.85, 3000), (-2.4, 5.4, 1.5, 0.8, 1300), (2.4, 5.4, 1.5, 0.8, 1300))
for q in HEAPS:
    mound(*q)
for _ in range(420):  # what rolled away
    a = r.random() * 2 * math.pi; k = r.expovariate(2.2); x, y = (6.25 + k) * math.cos(a), -0.6 + (4.4 + k) * math.sin(a)
    if field(x, y) or r.random() < 0.25:
        coin(x, y, 0.03, loose=0.04)
for x, y, n in ((-6.6, 2.3, 9), (-6.35, 2.55, 5), (6.6, -2.2, 8), (6.4, -2.5, 4), (-6.5, -2.0, 6), (6.7, 3.3, 7)):  # stacks
    for i in range(n):
        coin(x + r.gauss(0, 0.012), y + r.gauss(0, 0.012), 0.02 + i * 0.022, size=0.11, loose=0.01)


def top(x, y):
    """how high the heaps are at a place"""
    return max([0.0] + [-0.12 + h * math.sqrt(max(0, 1 - ((x - a) ** 2 + (y - b) ** 2) / w ** 2)) for a, b, w, h, _ in HEAPS])


# ---- cut stones, bars, crowns, cups, ropes of pearls, a scepter, chests that overflow
GEMS = [plain(c, 0.03, 0, glow=c, k=0.03, clear=1) for c in ((0.75, 0.01, 0.03), (0.01, 0.42, 0.14), (0.02, 0.1, 0.8), (0.42, 0.04, 0.7), (0.75, 0.85, 0.95))]
pearl = plain((0.85, 0.8, 0.74), 0.15, clear=0.6)


crystal = gem


def gem(x, y, z, s, m, tilt=(0.4, 0.2)):
    with placed((x, y, z), (tilt[0], tilt[1], r.random() * 3), s):
        for a, b, h, z0 in ((1, 0.62, 0.42, 0), (0.05, 1, 0.85, -0.85)):
            bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=a, radius2=b, depth=h, location=(0, 0, z0 + h / 2)); bpy.context.object.data.materials.append(m)


def crown(x, y, z, s, tilt, m):
    with placed((x, y, z), (*tilt, 0), s):
        n = 48; v = [(math.cos(i * math.pi / 24) * q, math.sin(i * math.pi / 24) * q, h) for q, h in ((1, 0), (1.12, 0.5), (1.12, None)) for i in range(n) for h in [h if h is not None else 0.72 + 0.42 * abs(math.cos(i * math.pi / 8)) ** 2]]
        g = bpy.data.meshes.new('crown'); g.from_pydata(v, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)]); g.materials.append(GOLDS[0]); o = bpy.data.objects.new('crown', g); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = 0.09
        ring((0, 0, 0.04), 1.03, 0.09, GOLDS[0]); ring((0, 0, 0.46), 1.13, 0.06, GOLDS[0])
        for i in range(8):
            a = i * math.pi / 4; ball((1.12 * math.cos(a), 1.12 * math.sin(a), 1.2), 0.1, pearl); ball((1.1 * math.cos(a), 1.1 * math.sin(a), 0.25), 0.12, GEMS[(i + m) % 4])


def cup(x, y, z, s, tilt):
    with placed((x, y, z), (*tilt, 0), s):
        loft([(0, 0.001 * i, h, q, q) for i, (h, q) in enumerate(((0, 0.42), (0.06, 0.4), (0.12, 0.12), (0.5, 0.09), (0.56, 0.16), (0.62, 0.1), (0.7, 0.3), (0.95, 0.46), (1.3, 0.5), (1.31, 0.44), (0.95, 0.38)))], GOLDS[0], 28, cap=False)
        for i in range(6):
            ball((0.48 * math.cos(i * 1.047), 0.48 * math.sin(i * 1.047), 1.02), 0.07, GEMS[i % 3])


def chest(x, y, z, turn, s):
    wood, band = tex('dark_wood', 0.6, (0.5, 0.32, 0.2)), plain((0.55, 0.34, 0.1), 0.35, 1)
    with placed((x, y, z), (0, 0, turn), s):
        for q, w, d in (((0, -0.33, 0), 1.3, 0.07), ((0, 0.33, 0), 1.3, 0.07), ((-0.62, 0, 0), 0.07, 0.7), ((0.62, 0, 0), 0.07, 0.7)):
            box(q, (w, d, 0.62), wood, bevel=0.015)
        box((0, 0, 0.3), (1.2, 0.62, 0.2), bed); ball((0, 0, 0.42), 0.56, bed, 0.42)
        for u in (-0.5, 0, 0.5):
            box((u, -0.375, 0), (0.09, 0.03, 0.63), band, bevel=0.01)
        box((0, -0.385, 0.4), (0.2, 0.04, 0.2), band, bevel=0.02)
        with placed((0, 0.36, 0.62), (-1.15, 0, 0)):  # the lid, thrown back
            for i in range(9):
                a = i * math.pi / 8; box((0, -0.36 + 0.36 * math.cos(a), 0.3 * math.sin(a)), (1.32, 0.16, 0.05), wood, tilt=(math.pi / 2 + a, 0), bevel=0.01)
            for u in (-0.5, 0, 0.5):
                pipe([(u, -0.36 + 0.4 * math.cos(a), 0.34 * math.sin(a)) for a in np.linspace(0, math.pi, 11)], 0.035, band)
    c, k = math.cos(turn), math.sin(turn)
    for _ in range(420):
        u, w = r.uniform(-0.58, 0.58), r.uniform(-0.32, 0.32); h = 0.42 + 0.26 * math.sqrt(max(0, 1 - (u / 0.6) ** 2 - (w / 0.36) ** 2 * 0.6)); coin(x + s * (u * c - w * k), y + s * (u * k + w * c), z + s * h, (0, 0, 1), 0.085)
    for _ in range(60):  # over its edge
        u, w = r.uniform(-0.6, 0.6), -0.4 - r.expovariate(5); coin(x + s * (u * c - w * k), y + s * (u * k + w * c), max(0.03, z * 0.4 + 0.03), (0, 0, 1), 0.085, 0.2)
    for i in range(4):
        u, w = r.uniform(-0.4, 0.4), r.uniform(-0.25, 0.1); gem(x + s * (u * c - w * k), y + s * (u * k + w * c), z + s * 0.72, 0.09, GEMS[i])


chest(-6.9, 3.2, 0.05, 0.5, 1.15); chest(7.0, 0.2, 0.05, -0.65, 1.05); chest(-7.0, -2.9, 0.05, 0.75, 1.0); chest(7.0, -3.6, 0.05, -0.5, 0.95)
for i in range(46):
    a, b, w, h, _ = HEAPS[i % len(HEAPS)]; t = r.random() * 6.28; q = w * math.sqrt(r.random()) * 0.9; x, y = a + q * math.cos(t), b + q * math.sin(t)
    if field(x, y):
        gem(x, y, top(x, y) + 0.07, r.choice((0.07, 0.09, 0.12, 0.15)), GEMS[i % 5], (r.uniform(-0.7, 0.7), r.uniform(-0.7, 0.7)))
for x, y, s, t, m in ((-4.0, 5.0, 0.3, (0.35, 0.2), 0), (7.0, 5.3, 0.3, (0.3, -0.25), 1), (-8.2, -3.8, 0.28, (0.4, 0.25), 2), (3.3, 4.75, 0.24, (0.5, -0.4), 3)):
    crown(x, y, top(x, y) + 0.05, s, t, m)
for x, y, s, t in ((-7.3, 5.6, 0.42, (0.2, 0.3)), (-5.2, 4.6, 0.36, (0.9, 0.5)), (5.3, 4.7, 0.4, (0.15, -0.2)), (8.1, -4.2, 0.4, (0.3, -0.3)), (-7.9, 0.6, 0.4, (0.2, 0.2)), (7.9, -1.0, 0.36, (1.3, 0.4)), (1.2, 4.4, 0.3, (0.2, 0.1))):
    cup(x, y, top(x, y) - 0.03, s, t)
for x, y, t in ((-6.7, 1.2, 0.4), (6.6, 2.3, -0.5), (6.6, -5.4, 0.3)):  # bars
    for i, (u, w, l) in enumerate(((0, -0.17, 0), (0, 0.17, 0), (0, 0, 1))):
        with placed((x, y, 0.02 + 0.13 * l), (0, 0, t)):
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.24, radius2=0.18, depth=0.13, location=(u, w, 0.065), rotation=(0, 0, math.pi / 4)); o = bpy.context.object; o.scale = (1.55, 0.72, 1); o.rotation_euler = (0, 0, 0); o.data.transform(__import__('mathutils').Matrix.Rotation(math.pi / 4, 4, 'Z')); o.data.materials.append(GOLDS[i % 3]); b_ = o.modifiers.new('b', 'BEVEL'); b_.width, b_.segments = 0.012, 2
for pts in (((-6.6, 4.0), (-7.0, 4.4), (-7.5, 4.0), (-7.9, 3.5), (-7.5, 3.0)), ((3.4, 5.0), (3.8, 4.6), (4.4, 4.5), (4.9, 4.9), (4.6, 5.4)), ((7.4, -4.4), (7.9, -4.7), (8.4, -4.3), (8.9, -4.6))):  # pearls
    for x, y, _ in smooth([(*q, 0) for q in pts], 14):
        ball((x, y, top(x, y) + 0.07), 0.045, pearl)
x, y = -8.4, 4.9; spike((x, y, top(x, y) - 0.2), (0.25, -0.35, 1), 2.0, 0.055, GOLDS[0]); ball((x + 0.42, y - 0.6, top(x, y) + 1.35), 0.17, GEMS[2])
for x, y, t in ((-3.2, 5.0, (0.12, 0.3)), (5.0, 5.6, (0.15, -0.35)), (8.6, -4.8, (0.1, -0.2))):
    model('antique_estoc', (x, y, top(x, y) - 0.25), 0.3, 1.9, tilt=t)
model('kite_shield', (-5.6, 5.6, 0.75), 0.35, 1.5, tilt=(-0.45, 0.1)); model('ornate_medieval_mace', (6.7, -3.0, 0.12), 0.4, 1.3, tilt=(math.pi / 2, 0)); model('brass_vase_01', (-6.6, -0.9, 0.05), 0, 1.0); model('brass_vase_03', (6.7, 1.3, 0.05), 0, 0.85); model('marble_bust_01', (-8.9, 2.4, 0.6), 0.7, 1.0)
g = bpy.data.meshes.new('coins'); k = len(SHAPE); at = np.concatenate([c for c, _ in coins])
g.from_pydata(at.tolist(), [], [tuple(i * k + j for j in f) for i in range(len(coins)) for f in FACES])
for m in GOLDS:
    g.materials.append(m)
g.polygons.foreach_set('material_index', np.repeat([m for _, m in coins], len(FACES))); o = bpy.data.objects.new('coins', g); bpy.context.scene.collection.objects.link(o); print('coins', len(coins))
# ---- the dragon's wing, folded over the heaps at the left: an arm, four long fingers, skin between them
from bard import sheet
skin_ = plain((0.16, 0.022, 0.016), 0.55); skin_.use_backface_culling = False
elbow, wrist = Vector((-4.7, 9.0, 5.2)), Vector((-6.9, 7.9, 5.0))
loft(smooth([(-2.4, 10.4, 3.4, 0.7, 0.6), (-3.6, 9.8, 4.6, 0.46, 0.42), (*elbow, 0.34, 0.32), (-5.9, 8.4, 5.35, 0.25, 0.24), (*wrist, 0.22, 0.2)], 6), hide, 22)
spike(tuple(wrist), (-0.35, -0.2, 1), 0.7, 0.13)
tips = [Vector(q) for q in ((-10.0, 6.2, 3.3), (-9.2, 5.9, 2.35), (-7.6, 6.3, 2.0), (-5.9, 6.9, 2.0), (-4.2, 8.0, 2.2))]
fingers = []
for i, q in enumerate(tips):
    way = [wrist.lerp(q, u) + Vector((0, -0.1, 0.5 - 0.1 * i)) * math.sin(math.pi * u) for u in np.linspace(0, 1, 12)]; fingers.append(way)
    loft([(*p, 0.09 * (1 - 0.8 * u) + 0.012, 0.09 * (1 - 0.8 * u) + 0.012) for p, u in zip(way, np.linspace(0, 1, 12))], hide, 12); spike(tuple(way[-1]), tuple(way[-1] - way[-2]), 0.24, 0.04)
for a, b in zip(fingers, fingers[1:]):  # it hangs between two fingers and is cut in at its edge
    rows = []
    for j, (p, q) in enumerate(zip(a, b)):
        u = j / 11; rows.append([p.lerp(q, v) + Vector((0.0, 0.16, 0.42 * u * u)) * math.sin(math.pi * v) * (0.3 + 0.7 * u) for v in np.linspace(0, 1, 9)])
    o = sheet(rows, skin_, 'wing'); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = 0.02
    for v in (0.3, 0.65):  # veins
        pipe([tuple(rows[j][round(v * 8)] + Vector((0, -0.02, 0))) for j in range(3, 11)], 0.012, hide)
lamp((-6.4, 4.6, 4.6), 90, (1, 0.55, 0.25), 'live', 0.4)
# ---- a nest on the left heap: three eggs under scales of their own; something moves in the third
nx, ny = -8.0, 0.35; nz = top(nx, ny) - 0.08
for i in range(38):  # torn standards, ribs of ships, spears: whatever keeps them from rolling
    a, q = r.uniform(0, 6.28), r.uniform(0.72, 0.95); c, d = math.cos(a), math.sin(a); t = a + math.pi / 2 + r.uniform(-0.35, 0.35); l = r.uniform(0.35, 0.65)
    pipe([(nx + q * c - l * math.cos(t), ny + q * d - l * math.sin(t), nz + r.uniform(0.0, 0.3)), (nx + q * c + l * math.cos(t), ny + q * d + l * math.sin(t), nz + r.uniform(0.05, 0.38))], r.uniform(0.022, 0.045), r.choice((old, dark_horn, tex('dark_wood', 0.6, (0.4, 0.26, 0.16)), bone)))
for x, y, s, tilt, c in ((-0.3, 0.2, 0.4, (0.25, -0.2), ((0.002, 0.012, 0.014), (0.01, 0.08, 0.085), (0.05, 0.3, 0.27))), (0.27, 0.27, 0.37, (-0.2, 0.3), ((0.01, 0.003, 0.014), (0.06, 0.02, 0.1), (0.24, 0.1, 0.36))), (0.06, -0.3, 0.42, (0.15, 0.12), ((0.014, 0.008, 0.002), (0.13, 0.06, 0.012), (0.42, 0.24, 0.06)))):
    with placed((nx + x, ny + y, nz + 0.05), (*tilt, 0), s):
        loft(smooth([(0, 0, 0.0, 0.3, 0.3), (0, 0, 0.18, 0.72, 0.72), (0, 0, 0.62, 0.98, 0.98), (0, 0, 1.15, 0.92, 0.92), (0, 0, 1.7, 0.6, 0.6), (0, 0, 2.05, 0.22, 0.22), (0, 0, 2.12, 0.04, 0.04)], 5), scales(*c, many=9), 36)
        if y < 0:  # it is about to hatch
            split = plain((0.3, 0.05, 0), 0.6, glow=(1, 0.35, 0.04), k=2.4)
            for a, z0, n in ((-1.6, 1.25, 6), (-1.15, 1.42, 4), (-2.1, 1.05, 4)):
                pts = []
                for j in range(n):
                    z = z0 + 0.13 * j - 0.05; w = np.interp(z, [0.62, 1.15, 1.7, 2.05], [0.99, 0.935, 0.62, 0.24]); b = a + 0.17 * (-1) ** j; pts.append((w * math.cos(b), w * math.sin(b), z))
                pipe(pts, 0.026, split, 'live')
lamp((nx + 0.5, ny - 0.7, nz + 0.9), 26, (1, 0.6, 0.25), 'live', 0.2)
# ---- one who came for the gold and stayed: he leans on it, helmet on, the lamp beside him still burns
plate_iron, rust = plain((0.2, 0.19, 0.19), 0.38, 0.95), plain((0.13, 0.06, 0.03), 0.8, 0.4)
with placed((-6.3, -5.35, 0.06), (0, 0, 2.3), 1.15):
    pelvis, chest_ = (0, 0.1, 0.12), (0, 0.32, 0.66)
    ball(pelvis, 0.14, bone, 0.7); pipe(smooth([pelvis, (0, 0.24, 0.36), chest_, (0.02, 0.3, 0.86)], 4), 0.032, bone)
    for i in range(6):
        z = 0.42 + 0.06 * i; w = 0.15 + 0.012 * i; y = 0.24 + 0.02 * i
        for k in (-1, 1):
            pipe(smooth([(0, y + 0.02, z), (k * w, y - 0.02, z - 0.01), (k * w * 0.9, y - 0.17, z - 0.05), (k * 0.03, y - 0.22, z - 0.05)], 4), 0.014, bone)
    ball((0.03, 0.22, 1.0), 0.115, bone, 1.05); box((0.03, 0.14, 0.87), (0.1, 0.1, 0.07), bone, bevel=0.02); [ball((0.03 + k * 0.042, 0.125, 1.0), 0.03, black) for k in (-1, 1)]; ball((0.03, 0.108, 0.955), 0.013, black)
    ball((0.03, 0.235, 1.06), 0.145, plate_iron, 0.8); tube((0.03, 0.235, 1.035), 0.2, 0.02, plate_iron, n=32); pipe([(0.03, 0.08, 1.05), (0.03, 0.095, 1.19), (0.03, 0.235, 1.19), (0.03, 0.37, 1.09)], 0.016, rust)
    for k in (-1, 1):
        ball((k * 0.21, 0.3, 0.78), 0.1, plate_iron, 0.8); knee, foot = (k * 0.2, -0.32, 0.34 if k < 0 else 0.12), (k * 0.26, -0.72, 0.05)
        pipe([(k * 0.09, 0.08, 0.13), knee], 0.03, bone); pipe([knee, foot], 0.026, bone); ball(knee, 0.05, bone); loft([(foot[0], foot[1] + 0.05, 0.1, 0.06, 0.07), (foot[0], foot[1] - 0.05, 0.07, 0.06, 0.06), (foot[0], foot[1] - 0.18, 0.05, 0.045, 0.03)], rust, 12)
    pipe([(-0.22, 0.28, 0.76), (-0.36, 0.1, 0.5)], 0.024, bone); pipe([(-0.36, 0.1, 0.5), (-0.24, -0.16, 0.36)], 0.02, bone); pipe([(0.22, 0.28, 0.76), (0.4, 0.18, 0.44)], 0.024, bone); pipe([(0.4, 0.18, 0.44), (0.56, -0.04, 0.1)], 0.02, bone)
    for i in range(4):
        pipe([(0.56, -0.04, 0.1), (0.57 + 0.025 * i, -0.12 - 0.01 * i, 0.03)], 0.008, bone); pipe([(-0.24, -0.16, 0.36), (-0.22 + 0.02 * i, -0.23, 0.33)], 0.008, bone)
    cup_ = (0.66, -0.2, 0.0); loft([(cup_[0], cup_[1], 0, 0.07, 0.07), (cup_[0], cup_[1], 0.03, 0.02, 0.02), (cup_[0], cup_[1], 0.1, 0.02, 0.02), (cup_[0], cup_[1], 0.19, 0.075, 0.075)], GOLDS[0], 20)
    cloth((-0.3, 0.42, 0.8), (0.3, 0.42, 0.8), 0.75, plain((0.05, 0.08, 0.16), 0.95), folds=3, deep=0.05, air=0.4)
model('Lantern_01', (-5.95, -5.95, 0.03), 0.6, 0.55); lamp((-5.8, -5.75, 0.55), 22, (1, 0.62, 0.25), 'live', 0.12); model('antique_estoc', (-6.75, -5.95, 0.06), 1.1, 1.5, tilt=(math.pi / 2, 0)); model('kite_shield', (-6.95, -5.05, 0.05), 2.0, 1.2, tilt=(-0.5, 0.1))
# ---- the best pieces: a knight of gold sunk to his knees, a ship of gold, a mirror, a tall clock, shields of fallen houses
from heraldry import arms
model('horse_statue_01', (-5.0, 5.75, top(-5.0, 5.75) - 0.15), 0.35, 1.45, tilt=(0.08, -0.12), tint=(1.9, 1.15, 0.36))
model('dutch_ship_large_01', (8.0, 3.7, top(8.0, 3.7) - 0.06), -0.7, width=1.9, tilt=(0.06, 0.1), tint=(1.8, 1.15, 0.45))
model('ornate_mirror_01', (-9.3, -3.3, 0.55), 1.15, 1.9, tilt=(-0.3, 0.08)); model('vintage_grandfather_clock_01', (9.3, -3.9, 0.4), -1.2, 2.5, tilt=(-0.16, 0.1), tint=(0.9, 0.7, 0.5))
model('brass_candleholders', (5.9, 5.0, top(5.9, 5.0) - 0.04), 0.3, 0.75); model('GothicCommode_01', (-9.4, 2.6, 0.35), 1.1, 1.0, tilt=(0.0, 0.12)); model('antique_ceramic_vase_01', (9.2, 1.3, top(9.2, 1.3) - 0.1), 0, 0.85, tilt=(0.3, 0.2))
arms((6.35, 5.1, 0.72), -0.45, 1.05, 'blue', 'white', 'tower', 'white'); arms((-6.2, 5.0, 0.62), 0.4, 0.95, 'green', 'gold', 'pine', 'gold')
for i in range(5):  # deep scratches where it lands
    x = 5.0 + 0.16 * i; pipe(smooth([(x - 0.35, -4.15 + 0.03 * i, 0.034), (x - 0.1, -3.7, 0.034), (x + 0.22, -3.1 - 0.05 * i, 0.034)], 5), 0.022, black)
if WHOLE:  # the roof of the cave comes down in teeth of stone
    for i in range(34):
        a = r.uniform(0.1, math.pi - 0.1); q = r.uniform(8.8, 11.5); x, y = q * math.cos(a), 1.0 + 0.75 * q * math.sin(a); l = r.uniform(0.8, 2.6); tube((x, y, 7.8 - l), 0.03, l + 1, rock, top=r.uniform(0.25, 0.5), n=10)
# ---- a seal of gold in the floor
ring((0, -0.6, 0.045), 3.2, 0.06, gold); ring((0, -0.6, 0.05), 2.95, 0.02, gold); ring((0, -0.6, 0.045), 0.9, 0.04, gold)
for i in range(12):
    a = i * math.pi / 6; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) - 0.6 + w * math.cos(a), 0.05)
    pipe([f(0.95, 0.12), f(1.8, 0.27), f(2.9, 0), f(1.8, -0.27), f(0.95, -0.12)], 0.022, gold)
for x, y in ((-6.6, 5.0), (6.6, 5.2), (-7.0, -1.2), (7.0, -1.6)):  # torches left by those who came before
    pipe([(x, y, 0), (x, y, 1.9)], 0.06, old); tube((x, y, 1.8), 0.08, 0.3, old, top=0.18, n=10); lamp((x, y - 0.1, 2.5), 125, (1, 0.5, 0.18), 'live', 0.2); mark('flame', (x, y, 2.0), (x, y, 2.9))
for x, y, c in ((-9.5, -2.2, (0.3, 0.7, 1)), (9.6, 2.4, (0.55, 0.35, 1)), (-9.4, 6.0, (0.3, 0.7, 1)), (9.5, -3.0, (0.55, 0.35, 1))):  # crystals
    for i in range(6):
        crystal((x + r.uniform(-0.4, 0.4), y + r.uniform(-0.4, 0.4), 0.2), r.uniform(0.12, 0.24), 0.3, r.uniform(0.6, 1.4), cut(tuple(v * v for v in c), 0.7), plain((0, 0, 0), 1, glow=tuple(0.4 + 0.6 * v for v in c), k=0.26), (r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), 0.1))
    lamp((x * 0.95, y, 1.8), 22, c, 'steady', 0.4)
# the client lets it breathe, blink and wake: foot and top of the head, a cheek, both eyes, the edge of a lid
mark('dragon', (0, 6.0, 0.95), (0, 7.5, 3.3), (1.6, 7.0, 2.0), (-0.93, 6.75, 2.17), (0.93, 6.75, 2.17), (-0.93, 6.75, 2.42))
lamp((0, -2, 10), 260, (0.85, 0.8, 0.9), 'steady', 7, 'AREA', to=(0, 0, 0)); lamp((0, 3.6, 7), 150, (1, 0.6, 0.35), 'steady', 1.4, 'AREA', to=(0, 6.8, 1.2))
slab['aged'] = rock['aged'] = True  # they meet all over the floor, and `age` would take that for edges
age(0.3, 0.6)
sys.modules['kit'].CLOSE = 1.8
save('hoard', '/w/rooms')
