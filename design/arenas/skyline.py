"""A roof high over a night city of our own making: wet stone with a sunburst of brass, stepped towers with lit windows, a water tank on legs, a greenhouse, stone herons, two searchlights in the rain."""
import random
from kit import *
reset()
world((0.05, 0.06, 0.12), 0.6)
r = random.Random(47)
roof, stone = tex('hangar_concrete_floor', 0.2, (1.5, 1.55, 1.85), rough=0.34, bump=0.7), tex('sandstone_blocks_08', 0.3, (0.42, 0.4, 0.46), rough=0.6)
dark, steel = plain((0.03, 0.035, 0.05), 0.4, 0.6), plain((0.16, 0.18, 0.23), 0.35, 0.85)
brass, wood = plain((0.82, 0.54, 0.22), 0.26, 1), tex('dark_wood', 0.4, (0.5, 0.33, 0.24))
WARM, ROSE, SEA = (1, 0.68, 0.32), (1, 0.22, 0.36), (0.16, 0.66, 0.9)
rose, sea, warm = plain((0, 0, 0), 1, glow=ROSE, k=1.7), plain((0, 0, 0), 1, glow=SEA, k=1.5), plain((0, 0, 0), 1, glow=WARM, k=1.8)
# ---- the sky over it: low clouds that carry the light of the streets
box((0, 70, -50), (260, 0.2, 130), sky([(0.36, (0.006, 0.009, 0.026)), (0.52, (0.02, 0.02, 0.06)), (0.66, (0.09, 0.045, 0.1)), (0.8, (0.26, 0.12, 0.14))], 0.04, 1.2, (1, 1, 2.4), ('Z', 14, -14, (0.2, 0.09, 0.1))), bevel=0)


def facade(k, color, seed):
    """rows of windows, about a third of them lit, by where a wall stands"""
    def wire(n, l, e):
        at, part = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'); l.new(at.outputs['Position'], part.inputs[0])
        side = n.new('ShaderNodeMath'); side.operation = 'ADD'; l.new(part.outputs['X'], side.inputs[0]); l.new(part.outputs['Y'], side.inputs[1])
        put = n.new('ShaderNodeCombineXYZ'); l.new(side.outputs[0], put.inputs[0]); l.new(part.outputs['Z'], put.inputs[1]); put.inputs[2].default_value = seed
        b = n.new('ShaderNodeTexBrick'); b.offset = 0.0
        for q, v in (('Scale', 1.0), ('Mortar Size', 0.13), ('Mortar Smooth', 0.1), ('Bias', 0.0), ('Brick Width', 0.42 * k), ('Row Height', 0.62 * k)):
            b.inputs[q].default_value = v
        b.inputs['Color1'].default_value, b.inputs['Color2'].default_value, b.inputs['Mortar'].default_value = (0, 0, 0, 1), (1, 1, 1, 1), (0, 0, 0, 1); l.new(put.outputs[0], b.inputs['Vector'])
        c = _r(n, ((0.0, (0.008, 0.01, 0.022)), (0.62, (0.012, 0.014, 0.03)), (0.7, tuple(0.35 * v for v in color)), (1.0, color))); l.new(b.outputs['Color'], c.inputs[0]); l.new(c.outputs[0], e.inputs[0]); e.inputs['Strength'].default_value = 0.85
    return shine('facade', wire)


from kit import _ramp as _r
walls = [facade(k, c, i * 7.3) for i, (k, c) in enumerate(((1.0, (1, 0.66, 0.34)), (1.35, (0.9, 0.78, 0.6)), (0.85, (0.55, 0.75, 1)), (1.6, (1, 0.52, 0.28))))]


def tower(x, y, w, top, i, cap):
    """steps back twice on its way up; `cap`: 0 a stepped crown, 1 a needle, 2 a dome of ribs, 3 a flat roof with a sign of light"""
    m = walls[i % 4]; z = -40
    for k, h in ((1.0, 0.62), (0.76, 0.24), (0.52, 0.14)):
        g = (top + 40) * h; box((x, y, z), (w * k, w * k, g), m, bevel=0); box((x, y, z + g), (w * k * 1.03, w * k * 1.03, 0.22), dark, bevel=0); z += g
        for s in (-1, 1):
            box((x + s * w * k * 0.5, y - w * k * 0.5, z - g), (0.16, 0.16, g + 0.5), dark, bevel=0)
    if cap == 0:
        for j in range(4):
            box((x, y, z + j * 0.5), (w * (0.42 - 0.1 * j), w * (0.42 - 0.1 * j), 0.52), steel, bevel=0); box((x, y - w * (0.21 - 0.05 * j) - 0.02, z + j * 0.5 + 0.1), (w * (0.3 - 0.07 * j), 0.05, 0.1), warm, bevel=0)
    elif cap == 1:
        tube((x, y, z), w * 0.2, 5.5, steel, top=0.03, n=8); ball((x, y, z + 5.6), 0.16, rose, 1, 'live')
    elif cap == 2:
        ball((x, y, z), w * 0.25, steel, 1.0)
        for j in range(9):
            a = j * math.pi / 8; pipe([(x + w * 0.255 * math.cos(b) * math.cos(a), y - abs(w * 0.255 * math.cos(b) * math.sin(a)), z + w * 0.255 * math.sin(b)) for b in np.linspace(0, math.pi / 2, 9)], 0.05, warm)
    else:
        c = (rose, sea)[i % 2]
        for j in range(7):  # an open fan
            a = math.pi * (0.14 + 0.12 * j); pipe([(x + 0.5 * math.cos(a), y - w * 0.27, z + 0.7 + 0.5 * math.sin(a)), (x + 1.9 * math.cos(a), y - w * 0.27, z + 0.7 + 1.9 * math.sin(a))], 0.055, c, 'live')
        pipe([(x, y - w * 0.2, z), (x, y - w * 0.2, z + 2.4)], 0.07, dark)


for i, (x, y, w, t, c) in enumerate(((-24, 30, 8, 9, 0), (-15, 36, 7, 14, 1), (-7.5, 31, 6, 5.5, 3), (0.5, 40, 8, 12, 2), (8, 32, 6.4, 6.5, 0), (15, 37, 7.4, 15.5, 1), (23, 30, 7.6, 8, 3), (-32, 40, 9, 16, 2), (31, 41, 9, 13, 0), (-19, 22, 6, 1.0, 3), (18.5, 21, 5.4, 0.5, 2), (-3.4, 24, 5, -1.5, 0), (4.6, 23, 4.6, -2.5, 1))):
    tower(x, y, w, t, i, c)
for i in range(46):  # the city goes on, small and hazy
    x = r.uniform(-60, 60); w = r.uniform(2.5, 5); box((x, r.uniform(50, 62), -40), (w, w, 40 + r.uniform(-3, 9)), walls[i % 4], bevel=0)
# ---- the roof: wet slabs, a sunburst of brass let into them, a wall with stepped posts
box((0, -0.6, -0.6), (21, 15.4, 0.6), roof, bevel=0.05)
Y = -0.6
ring((0, Y, 0), 3.7, 0.055, brass); ring((0, Y, 0), 1.2, 0.04, brass); ring((0, Y, 0), 1.05, 0.015, brass)
for i in range(32):
    a = i * math.pi / 16; u = 3.6 if i % 2 == 0 else 2.7; c, s = math.cos(a), math.sin(a)
    pipe([(1.25 * c - 0.05 * s, 1.25 * s + Y + 0.05 * c, 0), (u * c, u * s + Y, 0), (1.25 * c + 0.05 * s, 1.25 * s + Y - 0.05 * c, 0)], 0.015, brass)
for x0, y0, x1, y1 in ((-9.4, 6.6, 9.4, 6.6), (-9.9, 6.6, -9.9, -7.4), (9.9, 6.6, 9.9, -7.4)):
    l = math.dist((x0, y0), (x1, y1)); n = round(l / 2.7); t = math.atan2(y1 - y0, x1 - x0); box(((x0 + x1) / 2, (y0 + y1) / 2, 0), (l, 0.32, 0.72), stone, turn=t, bevel=0.03); box(((x0 + x1) / 2, (y0 + y1) / 2, 0.72), (l, 0.44, 0.1), steel, turn=t, bevel=0.02)
    for i in range(n + 1):
        x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
        for k, h in ((0.62, 0.9), (0.48, 1.12), (0.32, 1.32)):
            box((x, y, 0), (k, k, h), stone, turn=t, bevel=0.02)
        ball((x, y, 1.42), 0.12, warm, 1, 'live') if i % 2 else tube((x, y, 1.32), 0.1, 0.32, brass, top=0.0, n=4)
for x, y, z in ((-9.6, 0.9, 2.2), (9.6, 0.9, 2.2), (-4.1, 6.3, 2.0), (4.1, 6.3, 2.0)):
    lamp((x, y, z), 34, WARM, 'live', 0.25)


def heron(x, y, turn, k):
    """a stone bird that watches the streets, its wings half open, cut in flat steps like the towers"""
    with placed((x, y, 0.0), (0, 0, turn), k):
        box((0, 0, 0), (0.95, 1.1, 0.95), stone, bevel=0.03); box((0, 0, 0.95), (0.75, 0.9, 0.14), brass, bevel=0.02)
        loft([(0, -0.35, 1.15, 0.12, 0.1), (0, -0.1, 1.35, 0.26, 0.26), (0, 0.2, 1.62, 0.3, 0.32), (0, 0.38, 1.95, 0.2, 0.22), (0, 0.42, 2.3, 0.1, 0.12), (0, 0.5, 2.6, 0.08, 0.09), (0, 0.62, 2.82, 0.11, 0.11), (0, 0.8, 2.86, 0.07, 0.07), (0, 1.28, 2.74, 0.012, 0.015)], stone, 12)
        for s in (-1, 1):
            for j in range(5):
                plate([(0, 0), (0.16, 0.0), (0.2, 1.25 - 0.17 * j), (0.08, 1.4 - 0.17 * j), (0, 1.2 - 0.17 * j)], 0.07, stone); o = bpy.context.object; o.rotation_euler = (0.25, s * (0.35 + 0.2 * j), s * 0.3); o.location = (s * (0.2 + 0.1 * j), 0.16 - 0.1 * j, 1.35 - 0.04 * j)


for k in (-1, 1):
    heron(k * 8.9, 5.6, -k * 0.55, 1.15)
# ---- a water tank on its legs, a hut with a door, vents that steam
T = (-7.4, 3.0)
for a in range(4):
    x, y = T[0] + 0.95 * math.cos(a * math.pi / 2 + 0.785), T[1] + 0.95 * math.sin(a * math.pi / 2 + 0.785); box((x, y, 0), (0.14, 0.14, 2.0), steel, bevel=0.01)
    x1, y1 = T[0] + 0.95 * math.cos(a * math.pi / 2 + 2.356), T[1] + 0.95 * math.sin(a * math.pi / 2 + 2.356); pipe([(x, y, 0.2), (x1, y1, 1.8)], 0.03, steel); pipe([(x, y, 1.8), (x1, y1, 0.2)], 0.03, steel)
tube((*T, 1.95), 1.25, 0.12, steel, n=32); tube((*T, 2.05), 1.15, 1.7, wood, top=1.08, n=26); tube((*T, 3.75), 1.25, 0.75, steel, top=0.05, n=26); ball((*T, 4.52), 0.09, rose, 1, 'live')
for z in (2.25, 2.8, 3.45):
    ring((*T, z), 1.17 - 0.035 * (z - 2), 0.028, dark)
for i in range(9):
    pipe([(T[0] + 1.02, T[1] - 0.75, 0.1 + i * 0.22), (T[0] + 0.72, T[1] - 1.02, 0.1 + i * 0.22)], 0.018, steel)
box((7.6, 3.1, 0), (2.5, 2.3, 2.3), stone, bevel=0.04); box((7.6, 3.1, 2.3), (2.8, 2.6, 0.16), steel, bevel=0.03); box((7.6, 3.1, 2.46), (1.7, 1.6, 0.3), stone, bevel=0.03)
box((7.2, 1.93, 0.05), (1.0, 0.08, 1.85), dark, bevel=0.01); box((7.2, 1.88, 1.2), (0.6, 0.05, 0.5), warm, bevel=0.01, group='live'); box((7.2, 1.7, 2.02), (1.4, 0.55, 0.07), brass, bevel=0.01); lamp((7.2, 1.2, 1.7), 30, WARM, 'live', 0.2)
for x, y, h in ((-4.9, 5.2, 0.9), (-4.2, 5.4, 0.6), (8.6, -1.4, 0.8)):
    tube((x, y, 0), 0.24, h, steel, n=20); tube((x, y, h), 0.36, 0.14, steel, top=0.1, n=20); mark('steam', (x - 0.6, y, h), (x + 0.6, y, h), (x + 0.6, y, h + 2.2), (x - 0.6, y, h + 2.2), color=[0.4, 0.38, 0.5])
# ---- a greenhouse with something growing in it, on the other corner of the roof
G = (-7.9, -2.6)
for x in (-0.9, 0.9):
    for y in (-1.1, 0, 1.1):
        pipe([(G[0] + x, G[1] + y, 0), (G[0] + x, G[1] + y, 1.35), (G[0], G[1] + y, 2.1)], 0.035, brass)
    for z in (0.05, 0.7, 1.35):
        pipe([(G[0] + x, G[1] - 1.1, z), (G[0] + x, G[1] + 1.1, z)], 0.026, brass)
pipe([(G[0], G[1] - 1.1, 2.1), (G[0], G[1] + 1.1, 2.1)], 0.035, brass)
for y in (-0.6, 0.55):
    box((G[0] - 0.45, G[1] + y, 0), (0.6, 0.9, 0.4), wood, bevel=0.02); model('fern_02', (G[0] - 0.4, G[1] + y, 0.38), y, height=0.75); model('shrub_04', (G[0] + 0.4, G[1] + y, 0), y * 3, height=0.85)
lamp((G[0], G[1], 1.7), 30, (0.75, 1, 0.7), 'steady', 0.3)
# ---- a work bench of somebody who mends things up here: tools, coils that spark, a chair, a string of bulbs
model('wooden_table_02', (7.9, -3.9, 0), -1.45, width=2.1, tint=(0.6, 0.5, 0.45)); model('wooden_stool_01', (6.6, -3.6, 0), 0.4, 0.62); model('wooden_crate_02', (8.7, -5.9, 0), 0.4, 0.8)
for y in (-4.5, -3.4):
    tube((8.0, y, 0.95), 0.17, 0.09, brass, n=24); tube((8.0, y, 1.04), 0.05, 0.5, dark, n=12)
    for j in range(8):
        ring((8.0, y, 1.08 + j * 0.055), 0.085, 0.02, brass)
    ball((8.0, y, 1.62), 0.11, steel)
line = smooth([(-9.6, -7.0, 2.5), (-9.0, -1.0, 2.35), (-7.4, 3.0, 3.9)], 9); pipe(line, 0.014, dark)
for p in line[1::2]:
    ball((p[0], p[1], p[2] - 0.09), 0.065, warm, 1, 'live')
# ---- two searchlights that sweep the clouds
for k in (-1, 1):
    x, y = k * 2.7, 5.5; tube((x, y, 0), 0.42, 0.22, dark, n=28, bevel=0.02)
    for s in (-1, 1):
        box((x + s * 0.44, y, 0.2), (0.08, 0.2, 0.85), steel, bevel=0.01)
    with placed((x, y, 0.95), (-0.6, k * 0.32, 0)):
        tube((0, 0, -0.35), 0.3, 0.75, steel, top=0.42, n=32); ring((0, 0, 0.4), 0.42, 0.045, brass); tube((0, 0, 0.36), 0.39, 0.03, plain((0, 0, 0), 1, glow=(0.85, 0.92, 1), k=5), n=32)
    mark('shaft', (x - 0.4, y + 0.3, 1.2), (x + 0.4, y + 0.3, 1.2), (x + k * 6.4, y + 9, 13), (x + k * 3.2, y + 9, 13), color=[0.2, 0.24, 0.32], speed=0.5)
# ---- a cool moon behind the clouds, a soft fill over the table
lamp((-10, 20, 18), 0.8, (0.6, 0.72, 1), 'steady', 0.2, 'SUN', to=(0, 0, 0)); lamp((0, -3, 10), 620, (0.8, 0.82, 1), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((-9, 9, 3), 120, ROSE, 'live', 2); lamp((9, 9, 3), 120, SEA, 'live', 2)
# ---- what else is on the roof, seen from above: a skylight with a warm room under it, a lounge, a loft for pigeons, ducts, beds of herbs
q = random.Random(33)
glass, cloth_, leafy = plain((0, 0, 0), 0.2, glow=(1, 0.62, 0.28), k=0.55), [tex('quatrefoil_jacquard_fabric', 0.8, c, rough=1) for c in ((0.42, 0.07, 0.12), (0.08, 0.22, 0.3), (0.6, 0.4, 0.16))], [plain(c, 0.7) for c in ((0.09, 0.22, 0.05), (0.16, 0.32, 0.08))]
X, Y1 = 7.75, 0.35  # the skylight: a low curb, panes that lean on a ridge, bars of brass
box((X, Y1, 0), (2.0, 1.9, 0.34), stone, bevel=0.03)
for s in (-1, 1):
    g = bpy.data.meshes.new('pane'); g.from_pydata([(X + s * 0.9, Y1 - 0.85, 0.36), (X + s * 0.9, Y1 + 0.85, 0.36), (X, Y1 + 0.85, 0.8), (X, Y1 - 0.85, 0.8)], [], [(0, 1, 2, 3)]); g.materials.append(glass); bpy.context.scene.collection.objects.link(bpy.data.objects.new('live pane', g))
    for i in range(5):
        y = Y1 - 0.85 + i * 0.425; pipe([(X + s * 0.92, y, 0.37), (X, y, 0.82)], 0.025, brass)
    pipe([(X + s * 0.46, Y1 - 0.85, 0.6), (X + s * 0.46, Y1 + 0.85, 0.6)], 0.018, brass); pipe([(X + s * 0.92, Y1 - 0.88, 0.37), (X + s * 0.92, Y1 + 0.88, 0.37)], 0.035, brass)
pipe([(X, Y1 - 0.88, 0.82), (X, Y1 + 0.88, 0.82)], 0.035, brass); lamp((X, Y1, 1.5), 45, WARM, 'live', 0.6)
# the lounge on the left: a rug, chairs of canvas, a crate for a table, a radio, a lantern
box((-7.95, 0.55, 0.0), (1.9, 1.5, 0.02), cloth_[0], bevel=0.008); border_ = [(-8.8, -0.1, 0.03), (-7.1, -0.1, 0.03), (-7.1, 1.2, 0.03), (-8.8, 1.2, 0.03), (-8.8, -0.1, 0.03)]; pipe(border_, 0.02, brass)
def deckchair(x, y, t, m):
    with placed((x, y, 0), (0, 0, t)):
        for s in (-0.34, 0.34):
            pipe([(s, -0.55, 0.0), (s, 0.6, 0.85)], 0.03, wood); pipe([(s, 0.5, 0.0), (s, -0.45, 0.42)], 0.03, wood)
        c = smooth([(0, -0.5, 0.42), (0, -0.05, 0.24), (0, 0.3, 0.42), (0, 0.6, 0.86)], 6); g = bpy.data.meshes.new('canvas'); g.from_pydata([(s, p[1], p[2]) for p in c for s in (-0.31, 0.31)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(c) - 1)]); g.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('canvas', g))
        for i in (-0.31, 0.31):
            pass
deckchair(-8.55, 0.75, -0.5, cloth_[1]); deckchair(-7.3, 0.85, 0.5, cloth_[2]); model('wooden_crate_01', (-7.95, 0.25, 0.02), 0.3, 0.45); model('tea_set_01', (-7.95, 0.25, 0.47), 0.4, width=0.45); model('Lantern_01', (-6.95, -0.35, 0), 0.3, 0.5); lamp((-6.95, -0.55, 0.45), 20, WARM, 'live', 0.12)
# beds of herbs along the wall, a watering can's worth of green
for x, y, w, d in ((-9.1, -5.6, 0.9, 2.3), (-7.4, -6.3, 1.7, 0.8), (9.15, 1.0, 0.7, 0.1)):
    if d < 0.5:
        continue
    box((x, y, 0), (w, d, 0.42), wood, bevel=0.03); box((x, y, 0.36), (w - 0.14, d - 0.14, 0.07), plain((0.06, 0.04, 0.028), 1), bevel=0.01)
    for i in range(int(w * d * 60)):
        px, py, h = x + q.uniform(-0.5, 0.5) * (w - 0.25), y + q.uniform(-0.5, 0.5) * (d - 0.25), q.uniform(0.04, 0.3)
        [leaf((px, py, 0.42 + h * j / 3), 0.2, q.choice(leafy), q) for j in range(4)]
        if i % 5 == 0:
            [leaf((px, py, 0.48 + h), 0.12, plain(q.choice(((0.85, 0.25, 0.3), (0.9, 0.7, 0.25), (0.6, 0.4, 0.85))), 0.6), q) for _ in range(4)]
# the pigeons' loft and its birds, on the right
box((8.75, -2.35, 0.25), (1.1, 1.3, 0.95), wood, bevel=0.02); [box((8.75 + s * 0.33, -2.35, 1.27), (0.82, 1.5, 0.06), steel, tilt=(0, s * 0.42), bevel=0.01) for s in (-1, 1)]; [tube((8.18, -2.75 + 0.27 * i, 0.55 + 0.3 * j), 0.085, 0.04, plain((0.004, 0.004, 0.006), 1), rot=(0, math.pi / 2, 0), n=16) for i in range(4) for j in range(2)]
for a, b in ((-0.45, -0.55), (0.45, -0.55), (-0.45, 0.55), (0.45, 0.55)):
    box((8.75 + a, -2.35 + b, 0), (0.09, 0.09, 0.3), wood, bevel=0.01)
for x, y, t in ((7.2, -2.2, 0.5), (7.55, -1.75, 2.1), (7.0, -1.45, -0.8), (6.85, -5.3, 1.2), (-6.8, -4.7, 0.2), (-6.95, 1.75, 2.6), (6.9, 1.75, 4.0)):
    with placed((x, y, 0.02), (0, 0, t), 1.15):
        g = q.choice((plain((0.2, 0.22, 0.27), 0.7), plain((0.42, 0.42, 0.45), 0.7))); loft([(0, -0.2, 0.13, 0.015, 0.012), (0, -0.1, 0.13, 0.055, 0.045), (0, 0.02, 0.13, 0.075, 0.07), (0, 0.11, 0.17, 0.045, 0.05), (0, 0.15, 0.24, 0.036, 0.036), (0, 0.2, 0.25, 0.01, 0.01)], g, 12)
        [pipe([(s * 0.025, 0.03, 0.08), (s * 0.03, 0.04, 0)], 0.006, plain((0.6, 0.2, 0.1), 0.6)) for s in (-1, 1)]
# ducts with a fan, pipes along the wall, cables, lamps on the floor along the walk
box((-9.05, -2.7, 0), (0.75, 1.5, 0.6), steel, bevel=0.04); [box((-9.05, -3.2 + 0.2 * i, 0.6), (0.6, 0.05, 0.03), dark, bevel=0) for i in range(6)]
box((8.9, -4.9, 0), (0.95, 0.95, 0.55), steel, bevel=0.04); ring((8.9, -4.9, 0.57), 0.36, 0.03, dark); [box((8.9 + 0.17 * math.cos(a), -4.9 + 0.17 * math.sin(a), 0.55), (0.32, 0.1, 0.02), dark, turn=a, tilt=(0.3, 0), bevel=0) for a in np.linspace(0, 2 * math.pi, 5, endpoint=False)]
for k in (-1, 1):
    pipe([(k * 9.45, -7, 0.14), (k * 9.45, 5.2, 0.14)], 0.07, steel); pipe([(k * 9.3, -7, 0.09), (k * 9.3, 4.6, 0.09)], 0.045, brass)
    for i in range(10):
        y = -6.6 + i * 1.15; box((k * 6.75, y, 0), (0.09, 0.4, 0.03), warm, bevel=0.008, group='live')
    pipe([(k * 6.75, -7.2, 0.003), (k * 6.75, 5.0, 0.003)], 0.018, brass)
    lamp((k * 8.3, -1.0, 6.0), 190, (0.9, 0.8, 0.95), 'steady', 4, 'AREA', to=(k * 8.1, -1, 0))
seam_ = plain((0.012, 0.013, 0.02), 0.8)  # the roof is paved: joints between large slabs, a band of dark stone around the sunburst
for i in range(-6, 7):
    if abs(i) > 2:
        pipe([(i * 1.6, -8, -0.004), (i * 1.6, 6.4, -0.004)], 0.018, seam_)
for i in range(-5, 5):
    for s in (-1, 1):
        pipe([(s * 4.8, i * 1.6 + 0.2, -0.004), (s * 9.8, i * 1.6 + 0.2, -0.004)], 0.018, seam_)
ring((0, Y, -0.01), 4.25, 0.03, seam_); ring((0, Y, 0), 4.55, 0.03, brass)
age(0.4, 0.65, (0.24, 0.26, 0.32))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('hangar_concrete_floor', 0.2)
save('skyline', '/w/rooms')
