"""A copper foundry: coils that arc, fans that turn, a furnace behind its grate."""
from kit import *
reset()
world((0.03, 0.05, 0.1), 0.35)
wallm, floor = tex('castle_brick_07', 0.3, (0.42, 0.42, 0.46)), tex('hangar_concrete_floor', 0.16, (0.5, 0.5, 0.54), rough=0.5)
stone = tex('monastery_stone_floor', 0.4, (0.32, 0.32, 0.35))
steel, dark = tex('metal_plate', 0.5, (0.3, 0.3, 0.33), 0.45, 0.8), plain((0.03, 0.032, 0.036), 0.4, 0.9)
copper, brass = plain((0.72, 0.27, 0.11), 0.27, 1), plain((0.7, 0.47, 0.18), 0.3, 1)
BLUE, WARM = (0.25, 0.5, 1), (1, 0.42, 0.12)
box((0, 0, -0.4), (26, 18, 0.4), floor)
B, S = 6.0, 9.6
box((0, B + 0.3, 0), (22, 0.6, 5.6), wallm)
for k in (-1, 1):
    box((k * (S + 0.3), -1, 0), (0.6, 16, 5.6), wallm)
    for y in (-5.5, -1.6, 2.3):
        box((k * (S - 0.15), y, 0), (0.5, 0.8, 5.6), stone, bevel=0.06)
for x in (-7.6, -2.6, 2.6, 7.6):
    box((x, B - 0.1, 0), (0.8, 0.5, 5.6), stone, bevel=0.06)
    box((x, B - 0.16, 0), (1.0, 0.7, 0.5), stone, bevel=0.06)
    box((x, B - 0.16, 4.2), (1.0, 0.7, 0.35), stone, bevel=0.06)
# the floor is laid with plates of steel, each riveted at its corners
_a, _b = tex('metal_plate', 0.42, (2.2, 2.4, 3.6), 0.45, 0.35), tex('metal_plate', 0.42, (3.2, 3.5, 5.2), 0.5, 0.35)
for i in range(-4, 5):
    for j in range(-4, 4):
        x, y = i * 2.15, j * 1.75 + 0.3
        box((x, y, 0), (2.09, 1.69, 0.012), _b if (i * 7 + j * 5) % 3 else _a, bevel=0.006)
        for u in (-0.93, 0.93):
            for v in (-0.73, 0.73):
                ball((x + u, y + v, 0.012), 0.032, brass, 0.6)
# the emblem in the floor: the dial of a great pressure gauge
tube((0, -0.6, 0), 3.15, 0.026, dark, n=96); ring((0, -0.6, 0.0), 3.15, 0.09, brass); ring((0, -0.6, 0.0), 2.75, 0.03, brass)
_d = lambda q, a: (q * math.cos(a), q * math.sin(a) - 0.6, 0.03)
for i in range(41):  # its scale runs from the lower left over the top to the lower right, the last part in red
    a = math.radians(225 - i * 6.75); pipe([_d(2.6, a), _d(2.1 if i % 5 == 0 else 2.35, a)], 0.045 if i % 5 == 0 else 0.022, plain((0.45, 0.05, 0.03), 0.35, 0.6) if i > 32 else brass)
pipe([_d(1.85, math.radians(225 - i * 6.75)) for i in range(41)], 0.025, copper)
a = math.radians(62); pipe([_d(-0.75, a), _d(0.2, a + 0.5), _d(1.95, a), _d(0.2, a - 0.5), _d(-0.75, a)], 0.045, brass); tube((0, -0.6, 0), 0.3, 0.07, brass, bevel=0.02); ring((0, -0.6, 0.03), 0.55, 0.03, copper)
pipe([(-9.2, -0.6, 0.01), (-3.2, -0.6, 0.01)], 0.045, steel)
pipe([(3.2, -0.6, 0.01), (9.2, -0.6, 0.01)], 0.045, copper)


def fan(at, r, side=None):
    """side None: in the back wall, else flat on a stand"""
    x, y, z = at
    if side is None:
        ring((x, y, z), r, r * 0.13, stone, rot=(math.pi / 2, 0, 0)); tube((x, y + 0.12, z), r, 0.1, dark, rot=(math.pi / 2, 0, 0))
        q = [(x - r, y - 0.05, z - r), (x + r, y - 0.05, z - r), (x + r, y - 0.05, z + r), (x - r, y - 0.05, z + r)]
    else:
        tube((x, y, 0), r * 1.25, z, steel, bevel=0.05); ring((x, y, z), r * 1.1, r * 0.13, dark); tube((x, y, z), r, 0.02, dark)
        for i in range(12):
            a = i * math.pi / 6
            ball((x + 1.1 * r * math.cos(a), y + 1.1 * r * math.sin(a), z + 0.14), 0.05, brass)
        q = [(x - r, y - r, z + 0.05), (x + r, y - r, z + 0.05), (x + r, y + r, z + 0.05), (x - r, y + r, z + 0.05)]
    mark('fan', *q, color=[0.3, 0.26, 0.23] if side is None else [0.42, 0.24, 0.14], speed=1.1 if side is None else 0.7)


fan((-5.1, B - 0.1, 2.6), 1.25); fan((7.9, -4.7, 0.7), 1.25, 1)
# ---- the furnace, in the middle of the back wall
box((0, B - 0.35, 0), (3.6, 1.1, 3.1), steel, bevel=0.08)
tube((0, B - 0.75, 1.35), 1.0, 0.5, dark, rot=(math.pi / 2, 0, 0)); ring((0, B - 1.0, 1.35), 1.0, 0.14, copper, rot=(math.pi / 2, 0, 0))
tube((0, B - 0.98, 1.35), 0.93, 0.06, plain((0.02, 0.005, 0), 0.9, glow=(1, 0.2, 0.02), k=1.1), rot=(math.pi / 2, 0, 0), group='live')
mark('fire', (-0.85, B - 1.05, 0.55), (0.85, B - 1.05, 0.55), (0, B - 1.05, 2.2))
for x in (-0.62, -0.31, 0, 0.31, 0.62):
    pipe([(x, B - 1.12, 1.35 - math.sqrt(max(0, 0.9 - x * x))), (x, B - 1.12, 1.35 + math.sqrt(max(0, 0.9 - x * x)))], 0.045, dark)
lamp((0, B - 1.9, 1.3), 330, WARM, 'live', 0.5)
for x, d in ((-1.35, 0.24), (1.35, 0.24), (-1.35, -0.4), (1.35, -0.4)):
    z = 2.35 + d
    tube((x, B - 0.95, z), 0.26, 0.12, brass, rot=(math.pi / 2, 0, 0)); tube((x, B - 1.03, z), 0.21, 0.02, plain((0.8, 0.7, 0.5), 0.5, glow=(1, 0.7, 0.35), k=0.12), rot=(math.pi / 2, 0, 0))
    box((x + 0.05, B - 1.05, z), (0.02, 0.02, 0.17), dark, tilt=(0, 0.6 + d), bevel=0)
box((0, B - 0.35, 3.1), (3.9, 1.3, 0.25), steel, bevel=0.06)
# ---- pipes over the walls
for z, r, m in ((4.75, 0.2, copper), (4.25, 0.13, copper), (3.9, 0.08, brass)):
    pipe([(-9.2, B - 0.55, z), (9.2, B - 0.55, z), (9.2, -8, z)], r, m, flanges=brass)
pipe([(1.0, B - 0.4, 3.3), (1.0, B - 0.4, 4.0), (4.2, B - 0.4, 4.0), (4.2, B - 0.5, 0.1)], 0.17, copper, flanges=brass)
pipe([(-1.0, B - 0.4, 3.3), (-1.0, B - 0.4, 4.7)], 0.17, copper, flanges=brass)
# ---- three coils on the left, before blue windows
glass = night(0.6, 3.6, (0.03, 0.11, 0.42), (0.006, 0.02, 0.1))
for y in (3.9, 0.35, -3.6):
    box((-S + 0.02, y, 0.7), (0.06, 1.1, 2.9), glass, bevel=0)
    for d in (-0.55, -0.18, 0.18, 0.55):
        box((-S + 0.08, y + d, 0.6), (0.08, 0.05, 3.1), dark, bevel=0)
    lamp((-S + 0.5, y, 2.1), 45, BLUE, 'steady', 1.4, 'AREA', to=(-4, y, 0))
tops = []
for x, y in ((-8.3, 3.9), (-8.3, 1.4), (-8.3, -1.1)):
    tube((x, y, 0), 0.62, 0.35, stone, bevel=0.05); tube((x, y, 0.35), 0.3, 1.9, dark)
    for i in range(12):
        ring((x, y, 0.5 + i * 0.145), 0.4, 0.055, copper)
    ring((x, y, 2.45), 0.38, 0.17, brass); tube((x, y, 2.4), 0.2, 0.5, copper, top=0.06); ball((x, y, 3.05), 0.19, plain((0.9, 0.93, 1), 0.08, 1, glow=(0.4, 0.6, 1), k=0.8))
    tops.append((x, y, 3.05))
for a, b in zip(tops, tops[1:]):
    mark('arc', a, b)
    lamp(((a[0] + b[0]) / 2 + 0.4, (a[1] + b[1]) / 2, 3.3), 260, (0.45, 0.65, 1), 'live', 0.3)
# ---- the boiler on the right
bx, by = 7.9, 1.0
tube((bx, by, 0), 1.35, 0.5, stone, bevel=0.06); ball((bx, by, 2.15), 1.72, copper)
for r in (0.0, 1.05, 2.1):
    ring((bx, by, 2.15), 1.73, 0.06, brass, rot=(math.pi / 2, 0, r))
ring((bx, by, 2.15), 1.74, 0.09, brass); tube((bx, by, 3.75), 0.42, 0.7, brass, top=0.3)
pipe([(bx, by, 4.3), (bx, by, 5.0), (bx, B - 0.4, 5.0)], 0.24, copper, flanges=brass)
for a in range(16):
    t = a * math.pi / 8
    ball((bx + 1.77 * math.cos(t), by + 1.77 * math.sin(t), 2.15), 0.06, dark)
tube((bx - 1.5, by - 0.75, 2.4), 0.42, 0.2, brass, rot=(0, -1.35, 0.45)); tube((bx - 1.6, by - 0.8, 2.42), 0.33, 0.06, plain((0.9, 0.6, 0.2), 0.4, glow=(1, 0.42, 0.08), k=0.9), rot=(0, -1.35, 0.45))
mark('pulse', *[(bx - 1.66, by - 0.8 + a, 2.42 + b) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], color=[1.1, 0.5, 0.12], speed=0.9)
lamp((bx - 2.3, by - 1.2, 2.6), 60, (1, 0.6, 0.25), 'steady', 0.4)
# ---- glass tanks in the near corner
for i, (x, y) in enumerate(((-8.5, -4.9), (-7.7, -5.5), (-8.7, -6.2))):
    h = 2.3 - 0.3 * i
    tube((x, y, 0), 0.46, 0.25, brass, bevel=0.03); tube((x, y, 0.25), 0.36, h, night(0.25, 0.25 + h, (0.002, 0.02, 0.11), (0.02, 0.16, 0.6), 1.4)); [ball((x + 0.2 * math.sin(q * 2.4), y - 0.34, 0.45 + q * 0.27), 0.028 + 0.014 * (q % 3), plain((0, 0, 0), 1, glow=(0.3, 0.65, 1), k=0.7)) for q in range(7 - i)]; tube((x, y, 0.25 + h), 0.46, 0.22, brass, bevel=0.03)
    ring((x, y, 0.25 + h / 2), 0.38, 0.05, brass)
lamp((-7.2, -4.6, 1.6), 55, BLUE, 'steady', 0.6)
mark('pulse', (-10.4, -7, 1.2), (-6.4, -7, 1.2), (-6.4, -3.8, 1.8), (-10.4, -3.8, 1.8), color=[0.06, 0.2, 0.65], speed=0.6)
# ---- the great trip hammer: a beam on a stand, its head over a block of steel; it is modeled raised
hx, hy, hz, UP = 5.75, 4.55, 1.55, 0.42
for d in (-0.4, 0.4):
    box((hx, hy + d, 0), (0.42, 0.16, 1.95), steel, bevel=0.03); tube((hx, hy + d * 1.28, hz), 0.24, 0.1, brass, rot=(math.pi / 2, 0, 0))
box((hx, hy, 0), (1.1, 1.3, 0.22), stone, bevel=0.05); gear((hx, hy - 0.66, hz), 0.5, brass, 14)
_bx = hx - 2.15
box((_bx, hy, 0), (1.15, 1.05, 0.35), stone, bevel=0.05); box((_bx, hy, 0.35), (0.72, 0.7, 0.5), steel, bevel=0.05); box((_bx, hy, 0.85), (0.85, 0.8, 0.12), dark, bevel=0.03)
box((_bx, hy, 0.97), (0.5, 0.2, 0.06), plain((0.3, 0.05, 0), 0.5, glow=(1, 0.3, 0.035), k=5), bevel=0.015, group='live'); lamp((_bx, hy - 0.2, 1.5), 26, WARM, 'live', 0.15)
_had = set(bpy.data.objects)
with placed((hx, hy, hz), (0, UP, 0)):
    box((-0.75, 0, -0.13), (2.9, 0.3, 0.26), tex('dark_wood', 0.6, (1.0, 0.72, 0.5)), bevel=0.03)
    for x in (-1.6, -0.9, 0.35):
        box((x, 0, -0.16), (0.1, 0.36, 0.32), brass, bevel=0.01)
    box((-2.15, 0, -0.5), (0.5, 0.52, 0.74), plain((0.32, 0.33, 0.37), 0.32, 1), bevel=0.05); box((-2.15, 0, -0.52), (0.58, 0.6, 0.13), dark, bevel=0.02); box((-2.15, 0, 0.12), (0.58, 0.6, 0.1), copper, bevel=0.02)
    tube((0, 0.31, 0), 0.13, 0.62, brass, rot=(math.pi / 2, 0, 0))
lamp((hx - 1.8, 1.9, 3.8), 260, (1, 0.8, 0.6), 'steady', 0.7, 'SPOT', to=(hx - 1.1, hy, 1.4), spread=0.85); lamp((hx - 3.0, 3.6, 2.6), 40, WARM, 'live', 0.4)
_beam = [o for o in bpy.data.objects if o not in _had]
swing(_beam, (hx, hy, hz), (hx - 1.05, hy, hz), (hx, hy, hz + 1.05), UP, speed=3)
mark('blow', (_bx - 1.0, hy - 0.42, 0.1), (_bx + 1.0, hy - 0.42, 0.1), (_bx + 1.0, hy - 0.42, 2.1), (_bx - 1.0, hy - 0.42, 2.1), color=[1.5, 0.7, 0.25])
model('industrial_caged_sconce', (S - 0.35, 4.3, 3.0), -1.57, 0.7)
# ---- wheels on the wall, a bench with tools, plates and rivets in the floor
import random
r = random.Random(6)
gear((3.95, B - 0.5, 2.9), 0.85, brass, 18); gear((5.2, B - 0.55, 2.15), 0.62, copper, 14, 0.12); gear((5.35, B - 0.5, 3.35), 0.5, steel, 12); gear((-3.3, B - 0.5, 3.3), 0.55, copper, 12); gear((-2.55, B - 0.55, 2.55), 0.42, brass, 10, 0.2)
wood = tex('dark_wood', 0.5, (0.6, 0.45, 0.35))
box((-3.9, 5.1, 0.95), (2.2, 0.9, 0.12), wood)
for x in (-4.8, -3.0):
    box((x, 5.1, 0), (0.14, 0.75, 0.95), dark)
model('ornate_war_hammer', (-4.5, 5.0, 1.12), 0.5, width=0.9, tilt=(0, 0)); tube((-3.3, 5.1, 1.07), 0.2, 0.3, brass); ball((-3.3, 5.1, 1.42), 0.15, plain((0.9, 0.93, 1), 0.08, 1, glow=(0.3, 0.55, 1), k=1.2)); lamp((-3.3, 4.7, 1.7), 22, BLUE, 'steady', 0.2)
for i in range(4):
    tube((-3.9 + 0.14 * i, 5.0, 1.07), 0.05, 0.22 + 0.06 * (i % 2), copper)
model('wooden_crate_01', (8.7, 4.7, 0), 0.3, 1.0); model('wooden_crate_01', (8.6, 4.8, 1.0), 0.7, 0.75); model('wooden_barrels_01', (-8.7, 5.2, 0), 0.2, width=1.5); model('brass_pot_01', (6.8, 4.7, 0), 0, 0.6)
for k in (-1, 1):
    for y in (-6.0, -3.0, 3.2):
        box((k * 5.6, y, 0.0), (2.0, 1.7, 0.02), tex('metal_plate', 0.5, (1.4, 1.5, 2.2), 0.45, 0.4), bevel=0.005)
        for u in (-0.88, 0.88):
            for v in (-0.72, 0, 0.72):
                ball((k * 5.6 + u, y + v, 0.02), 0.045, brass, 0.6)
for x in (-6.2, 6.3, 2.0):
    chain(x, B - 0.9, 5.4, 11, dark, 0.11); ring((x, B - 0.9, 3.25), 0.17, 0.04, dark, rot=(math.pi / 2, 0, 0))
for i in range(24):  # teeth around the emblem
    a = i * math.pi / 12; box((3.4 * math.cos(a), 3.4 * math.sin(a) - 0.6, 0), (0.3, 0.42, 0.03), brass, turn=a, bevel=0.01)
for y in (-6.4, -5.6, 3.6):  # cables from the coils
    pipe([(-9.3, y, 0.06), (-7.3, y + 0.4, 0.06), (-6.9, y + 1.6, 0.06), (-8.3, y + 2.2, 0.06)], 0.05, dark)
lamp((0, -3, 9), 640, (0.75, 0.85, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
lamp((3, 1, 7), 120, (1, 0.7, 0.5), 'steady', 4, 'AREA', to=(5, 6, 1)); lamp((-3, 1, 7), 90, (0.5, 0.7, 1), 'steady', 4, 'AREA', to=(-7, 3, 1))
for x, y, z, w in ((2.4, 5.35, 0.3, 1.0), (7.9, 1.0, 4.4, 0.8), (-1.0, 5.4, 4.6, 0.9)):  # valves that let go
    mark('steam', (x - 1.5, y, z), (x + 1.5, y, z), (x + 1.5, y, z + 3.2), (x - 1.5, y, z + 3.2), color=[0.75, 0.78, 0.85], speed=w)
age(0.45, 0.7, (0.24, 0.23, 0.25))
sys.modules['kit'].CLOSE = 2.2
save('foundry', '/w/rooms')
