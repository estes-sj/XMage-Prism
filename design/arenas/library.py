"""A library at night: shelves up to the ceiling, a round window with the moon, green lamps and a brass globe."""
from kit import *
from kit import _noise, _ramp
from mathutils import Matrix
reset()
world((0.05, 0.06, 0.12), 0.4)
oak, panel = tex('dark_wood', 0.3, (0.7, 0.5, 0.38)), tex('dark_paneled_wood', 0.32, (0.58, 0.44, 0.34))
gold, iron, dark = plain((0.75, 0.48, 0.17), 0.28, 1), plain((0.05, 0.045, 0.05), 0.45, 0.9), plain((0.01, 0.007, 0.005), 0.9)
box((0, 0, -0.4), (26, 18, 0.4), tex('herringbone_parquet', 0.22, (0.34, 0.22, 0.15), rough=0.34))
rug = tex('quatrefoil_jacquard_fabric', 0.5, (0.12, 0.36, 0.36), rough=1)
box((0, -0.4, 0), (12.8, 7.8, 0.035), rug, bevel=0.01)
for a, b in ((12.4, 7.4), (11.9, 6.9)):
    for y in (-b / 2, b / 2):
        box((0, y - 0.4, 0.03), (a, 0.06, 0.012), gold, bevel=0)
    for x in (-a / 2, a / 2):
        box((x, -0.4, 0.03), (0.06, b, 0.012), gold, bevel=0)
B, S, W, H = 6.0, 9.6, 1.9, 5.2
bays = []


def make(at):
    """one bay of shelves, built out of sight and copied from there"""
    old = set(bpy.data.objects)
    x = at
    box((x, 0.22, 0), (W, 0.06, H), dark, bevel=0)
    for k in (-1, 1):
        box((x + k * W / 2, 0, 0), (0.14, 0.52, H), oak)
    box((x, -0.05, 0), (W, 0.6, 0.5), panel); box((x, -0.05, H), (W + 0.16, 0.7, 0.3), oak, bevel=0.05)
    for i in range(6):
        z = 0.5 + i * 0.78
        box((x, 0, z), (W, 0.46, 0.06), oak, bevel=0.01)
        books(x - W / 2 + 0.1, x + W / 2 - 0.1 - 0.35 * (i % 3 == 1), 0.02, z + 0.06, 0.62, 0.32)
    bays.append((at, [o for o in bpy.data.objects if o not in old]))


for i in range(3):
    make(-60.0 - 5 * i)
bpy.context.view_layer.update()


def bay(i, x, y, turn):
    at, parts = bays[i % 3]
    m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Translation((-at, 0, 0))
    for o in parts:
        c = o.copy()
        c.matrix_world = m @ o.matrix_world
        bpy.context.scene.collection.objects.link(c)


for i, x in enumerate((-8.55, -6.6, -4.65, -2.75, 2.75, 4.65, 6.6, 8.55)):
    bay(i, x, B - 0.1, 0)
for i in range(6):
    bay(i + 1, -S + 0.1, 4.5 - 1.95 * i, math.pi / 2)
    bay(i + 2, S - 0.1, 4.5 - 1.95 * i, -math.pi / 2)
# ---- the round window between the shelves
box((0, B + 0.3, 0), (3.7, 0.3, 6), panel)
glass = night(1.6, 4.6)
tube((0, B + 0.1, 3.1), 1.45, 0.08, glass, rot=(math.pi / 2, 0, 0), n=80).visible_shadow = False
ring((0, B + 0.02, 3.1), 1.5, 0.14, oak, rot=(math.pi / 2, 0, 0)); ring((0, B - 0.03, 3.1), 0.55, 0.045, iron, rot=(math.pi / 2, 0, 0))
for i in range(8):
    a = i * math.pi / 4
    pipe([(0.55 * math.cos(a), B - 0.02, 3.1 + 0.55 * math.sin(a)), (1.48 * math.cos(a), B - 0.02, 3.1 + 1.48 * math.sin(a))], 0.035, iron)
_n = __import__('random').Random(4); stars(60, lambda: (lambda a, q: (q * math.cos(a), B + 0.05, 3.1 + q * math.sin(a)))(_n.uniform(0, 6.28), 1.4 * _n.random() ** 0.5), _n, 0.006); moon((0.72, B + 0.05, 3.62), 0.27)
mark('window', (-1.02, B - 0.05, 2.08), (1.02, B - 0.05, 2.08), (1.02, B - 0.05, 4.12), (-1.02, B - 0.05, 4.12))
lamp((0, B - 0.4, 3.1), 90, (0.35, 0.52, 1), 'steady', 2, 'AREA', to=(0, 0, 0))
lamp((2.5, 17, 10.5), 2400, (0.42, 0.6, 1), 'steady', 0.12, 'SPOT', to=(0, 2.4, 0), spread=0.3)
model('GothicCommode_01', (0, B - 0.35, 0), 0, 1.25); model('mantel_clock_01', (0, B - 0.4, 1.2), 0, 0.6)
for x in (-0.75, 0.75):
    candles((x, B - 0.4, 1.2), 0.3, 3, 0.17, gold, 7, 0.22)
# ---- the globe, a ladder, desks with green lamps
gx, gy = -7.4, -3.4
tube((gx, gy, 0), 0.6, 0.12, oak); tube((gx, gy, 0.1), 0.1, 0.6, gold); ring((gx, gy, 1.45), 0.95, 0.045, gold, rot=(0.4, 0.2, 0)); ring((gx, gy, 1.45), 0.95, 0.04, gold, rot=(math.pi / 2, 0, 0.5))
earth = plain((0.1, 0.24, 0.28), 0.301)  # seas, coasts and lands of a world of its own
_t = earth.node_tree; _, _q = _noise(_t.nodes, _t.links, 1.25, 9, 0.3); _c = _ramp(_t.nodes, ((0.0, (0.03, 0.12, 0.17)), (0.5, (0.07, 0.24, 0.28)), (0.525, (0.75, 0.6, 0.32)), (0.56, (0.34, 0.33, 0.12)), (0.75, (0.42, 0.24, 0.1))))
_t.links.new(_q.outputs[0], _c.inputs[0]); _t.links.new(_c.outputs[0], _t.nodes['Principled BSDF'].inputs['Base Color'])
ball((gx, gy, 1.45), 0.8, earth); lamp((gx + 1.2, gy - 1.4, 3.2), 22, (1, 0.82, 0.55), 'steady', 0.3)
for k in (-0.3, 0.3):
    pipe([(5.6 + k, 4.6, 0), (5.6 + k, 5.5, 4.9)], 0.05, oak)
for i in range(11):
    f = (i + 0.6) / 11.5
    pipe([(5.3, 4.6 + 0.9 * f, 4.9 * f), (5.9, 4.6 + 0.9 * f, 4.9 * f)], 0.035, oak)
green = plain((0.02, 0.22, 0.08), 0.2, glow=(0.04, 0.6, 0.2), k=0.5)
for x, y, t in ((8.1, -2.2, -1.57), (-8.1, 1.4, 1.57)):
    box((x, y, 0.95), (1.1, 2.3, 0.1), oak); box((x, y, 0), (0.8, 1.9, 0.95), panel)
    tube((x, y + 0.6, 1.05), 0.16, 0.05, gold); tube((x, y + 0.6, 1.05), 0.03, 0.5, gold); tube((x, y + 0.6, 1.5), 0.3, 0.2, green, top=0.12)
    lamp((x, y + 0.6, 1.45), 26, (1, 0.8, 0.42), 'steady', 0.1); lamp((x - math.copysign(0.6, x), y + 0.6, 1.9), 9, (0.3, 1, 0.5), 'steady', 0.3)
    for j in range(5):
        box((x + 0.05 * math.sin(j * 2), y - 0.5, 1.05 + j * 0.09), (0.5, 0.36, 0.085), plain(((0.16, 0.03, 0.03), (0.03, 0.07, 0.05), (0.04, 0.05, 0.12))[j % 3], 0.6), turn=j * 0.4, bevel=0.01)
model('ArmChair_01', (7.7, 1.6, 0), -1.9, 1.9, tint=(0.12, 0.2, 0.14)); model('ArmChair_01', (-7.8, -0.9, 0), 1.3, 1.9, tint=(0.12, 0.2, 0.14))
model('marble_bust_01', (3.2, 5.0, 1.0), 0.2, 0.95); tube((3.2, 5.0, 0), 0.36, 1.0, panel, top=0.3)
model('marble_bust_01', (-3.2, 5.0, 1.0), -0.2, 0.95); tube((-3.2, 5.0, 0), 0.36, 1.0, panel, top=0.3)
for x, y in ((-8.4, 4.4), (8.4, 4.2), (8.3, -5.3), (-8.4, -5.4)):
    candles((x, y, 0), 1.6, 5, 0.32, iron, 9)
# ---- scrolls of gold in the carpet, books on the floor and the desks, maps, a cabinet of finds
import random
r = random.Random(8)
for k in (-1, 1):
    for l in (-1, 1):
        scroll(k * 5.6, l * 3.1 - 0.4, -k, -l, 1.6, gold)
ring((0, -0.4, 0.035), 2.2, 0.035, gold); ring((0, -0.4, 0.035), 2.0, 0.014, gold); ring((0, -0.4, 0.035), 0.7, 0.025, gold)
for i in range(12):  # a rose of the winds, as on old maps
    a = i * math.pi / 6; q = 1.85 if i % 3 == 0 else 1.35; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) + w * math.cos(a) - 0.4, 0.035)
    pipe([f(0.78, 0.13), f(q, 0), f(0.78, -0.13)], 0.018, gold)
for x, y, n in ((-6.6, 4.9, 7), (-6.0, 5.1, 4), (6.5, 4.6, 6), (7.0, 4.1, 3), (-8.6, -1.9, 5), (8.6, 0.4, 6), (-8.5, 3.2, 8), (7.9, -4.3, 5), (-6.9, -5.4, 4), (7.0, -5.6, 7)):
    pile(x, y, 0, n, r)
paper = plain((0.62, 0.5, 0.33), 0.8)
for x, y, t in ((8.0, -2.9, 0.2), (-8.1, 0.7, 1.4), (-5.9, -5.9, 0.6)):  # maps and rolled papers
    z = 1.06 if abs(x) > 7 else 0.01; box((x, y, z), (0.7, 0.5, 0.012), paper, turn=t, bevel=0)
    for d in (-0.1, 0.1):
        tube((x + 0.2, y + 0.45 + d, z + 0.05), 0.045, 0.6, paper, rot=(0, 1.57, t), n=14)
model('brass_goblets', (8.1, -1.1, 1.05), 0.3, width=0.45); model('chemistry_set', (-8.1, 1.0, 1.05), 1.57, width=0.8)
model('round_wooden_table_01', (-6.9, -1.9, 0), 0, width=0.9, tint=(0.5, 0.36, 0.3)); model('brass_vase_01', (-6.9, -1.9, 0.7), 0, 0.4); model('brass_vase_03', (2.15, 5.1, 0), 0, 1.1); model('brass_vase_03', (-2.15, 5.1, 0), 0, 1.1)
for k in (-1, 1):  # curtains beside the window
    cloth((k * 1.45, B - 0.25, 5.0), (k * 1.9, B - 0.25, 5.0), 4.0, tex('quatrefoil_jacquard_fabric', 0.7, (0.04, 0.12, 0.09), rough=1), 3, 0.08)
lamp((0, -3, 9), 250, (1, 0.8, 0.6), 'steady', 7, 'AREA', to=(0, 0, 0)); lamp((0, 1, 7), 170, (1, 0.7, 0.46), 'steady', 6, 'AREA', to=(0, 6, 1.5))
mark('shaft', (-1.8, 1.2, 0), (1.8, 1.2, 0), (1.2, 5.9, 4.2), (-1.2, 5.9, 4.2), color=[0.08, 0.13, 0.3])
mark('books', (-7.0, 4.7, 0.9), (7.0, 4.7, 0.9), (7.0, 4.7, 4.9), (-7.0, 4.7, 4.9), color=[0.5, 0.42, 0.25])
save('library', '/w/rooms')
