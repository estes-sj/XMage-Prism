"""An old manor by candlelight: fire in the hearth, moonlight through a tall window."""
from kit import *
reset()
world((0.05, 0.07, 0.14), 0.35)
oak, panel, stone = tex('dark_wood', 0.3, (0.75, 0.6, 0.5)), tex('dark_paneled_wood', 0.32, (0.62, 0.5, 0.42)), tex('castle_brick_07', 0.3, (0.5, 0.46, 0.44))
marble = tex('marble_01', 0.35, (0.42, 0.38, 0.36), rough=0.35)
gold, iron, black = plain((0.75, 0.48, 0.17), 0.28, 1), plain((0.05, 0.045, 0.05), 0.45, 0.9), plain((0.004, 0.004, 0.004), 0.95)
box((0, 0, -0.4), (26, 18, 0.4), tex('herringbone_parquet', 0.24, (0.42, 0.3, 0.23), rough=0.38))
B, S = 6.0, 9.6  # the back wall and the side walls
# the carpet under the cards: dark, with a plain field
rug = tex('quatrefoil_jacquard_fabric', 0.55, (0.42, 0.06, 0.07), rough=1)
box((0, -0.4, 0), (12.6, 7.6, 0.035), rug, bevel=0.01)
for a, b in ((12.2, 7.2), (11.6, 6.6)):
    for y in (-b / 2, b / 2):
        box((0, y - 0.4, 0.03), (a, 0.07, 0.012), gold, bevel=0)
    for x in (-a / 2, a / 2):
        box((x, -0.4, 0.03), (0.07, b, 0.012), gold, bevel=0)


def wall(x0, x1, y, side=0):
    """panels, a rail and a cornice; side -1 or 1 stands it along the left or right wall"""
    n = max(1, round((x1 - x0) / 1.6))
    w = (x1 - x0) / n

    def put(x, off, z, sx, sy, sz, m, bevel=0.02):
        if side:
            box((side * (S - off), x, z), (sy, sx, sz), m, bevel=bevel)
        else:
            box((x, y - off, z), (sx, sy, sz), m, bevel=bevel)
    put((x0 + x1) / 2, -0.15, 0, x1 - x0, 0.3, 5.4, panel)
    put((x0 + x1) / 2, 0.08, 0, x1 - x0, 0.2, 0.34, oak)
    put((x0 + x1) / 2, 0.08, 1.75, x1 - x0, 0.16, 0.12, oak)
    put((x0 + x1) / 2, 0.14, 4.9, x1 - x0, 0.34, 0.34, oak)
    for i in range(n):
        x = x0 + w * (i + 0.5)
        for z, h in ((0.5, 1.1), (2.05, 2.6)):
            put(x, 0.05, z, w * 0.72, 0.1, h, oak)
            put(x, 0.1, z + 0.09, w * 0.72 - 0.2, 0.06, h - 0.18, panel)
    for i in range(n + 1):
        put(x0 + w * i, 0.1, 0, 0.2, 0.24, 4.95, oak)


wall(-9.6, -2.1, B); wall(2.1, 9.6, B); wall(-9, 0.6, 0, -1); wall(3.4, 6, 0, -1); wall(-9, 6, 0, 1)
# ---- the hearth
box((0, B + 0.2, 0), (4.4, 0.8, 5.6), stone)
for x in (-1.55, 1.55):
    box((x, B - 0.45, 0), (0.75, 0.9, 1.9), marble, bevel=0.05)
    box((x, B - 0.62, 0), (0.9, 0.9, 0.24), marble, bevel=0.05)
    model('lion_head', (x, B - 0.93, 1.05), 0, 0.5)
box((0, B - 0.5, 1.9), (4.2, 1.05, 0.4), marble, bevel=0.06)
box((0, B - 0.55, 2.3), (4.6, 1.25, 0.16), marble, bevel=0.05)
box((0, B - 0.17, 0.01), (2.4, 0.1, 1.95), black)
box((0, B - 0.9, 0), (3.6, 1.3, 0.1), stone)
for x, t in ((-0.45, 0.5), (0.1, -0.35), (0.5, 0.25), (0, 0.05)):
    tube((x, B - 0.75, 0.3 + abs(t) * 0.3), 0.11, 1.0, tex('bark_brown_02', 0.8, (0.022, 0.014, 0.01)), rot=(0, 1.57, t), n=14)
box((0, B - 0.75, 0.1), (2.0, 0.75, 0.1), plain((0.03, 0.005, 0), 1, glow=(1, 0.16, 0.015), k=0.3), group='live', bevel=0)
for i in range(90):  # coals over the embers, so only the gaps glow
    box((-0.95 + (i % 18) * 0.112 + (i * 7 % 5) * 0.012, B - 1.08 + (i // 18) * 0.16 + (i * 3 % 4) * 0.015, 0.21), (0.1, 0.13, 0.07 + (i * 5 % 4) * 0.02),
        plain((0.012, 0.008, 0.007), 0.95), bevel=0.02)
lamp((0, B - 1.0, 1.2), 40, (1, 0.4, 0.12), 'live', 0.4)
lamp((0, B - 1.8, 0.9), 380, (1, 0.42, 0.14), 'live', 0.3)
mark('fire', (-0.95, B - 0.85, 0.24), (0.95, B - 0.85, 0.24), (0, B - 0.85, 1.75))
model('mantel_clock_01', (0, B - 0.65, 2.46), 0, 0.62)
model('ornate_mirror_01', (0, B - 0.24, 3.05), 0, 1.9)
for x in (-1.75, 1.75):
    candles((x, B - 0.65, 2.46), 0.35, 3, 0.2, gold, 4, 0.22)
# ---- the window with the moon, on the left wall
W = -S
glass = night(0.9, 4.5)
box((W - 0.05, 2.0, 0.9), (0.1, 2.5, 3.6), glass, bevel=0).visible_shadow = False
_n = __import__('random').Random(4); stars(30, lambda: (W + 0.005, _n.uniform(0.8, 3.2), _n.uniform(1.6, 4.4)), _n, 0.006); moon((W + 0.005, 2.3, 3.4), 0.3, True)
for y in (0.7, 1.35, 2.0, 2.65, 3.3):
    box((W + 0.02, y, 0.9), (0.12, 0.07, 3.6), iron)
for z in (0.9, 1.8, 2.7, 3.6, 4.4):
    box((W + 0.02, 2, z), (0.12, 2.6, 0.07), iron)
for y in (0.35, 3.65):
    for i in range(5):  # curtains, in folds
        tube((W + 0.32 + 0.07 * (i % 2), y + (i - 2) * 0.13, 0.05), 0.1, 4.6, tex('quatrefoil_jacquard_fabric', 0.8, (0.34, 0.03, 0.05), rough=1), n=16)
pipe([(W + 0.35, -0.2, 4.72), (W + 0.35, 4.2, 4.72)], 0.05, gold)
# the moon falls through the bars onto the floor
lamp((-17, 4.6, 9.5), 2600, (0.42, 0.6, 1), 'steady', 0.12, 'SPOT', to=(-6.4, 1.0, 0), spread=0.36)
lamp((W + 0.5, 2, 2.7), 60, (0.35, 0.52, 1), 'steady', 2.2, 'AREA', to=(-4, 1, 0))
mark('storm', (W + 0.05, 0.75, 0.95), (W + 0.05, 3.25, 0.95), (W + 0.05, 3.25, 4.45), (W + 0.05, 0.75, 4.45), color=[0.35, 0.5, 0.95])
mark('flash', (-8.2, 0.9, 0.06), (-3.6, -0.6, 0.06), (-3.6, 2.4, 0.06), (-8.2, 3.1, 0.06), color=[0.5, 0.62, 1.0])
# ---- furniture along the walls: nothing stands where cards lie
model('large_castle_door', (6.6, B - 0.12, 0), 0, 4.0)
model('wooden_bookshelf_worn', (-6.9, B - 0.5, 0), 0, 3.3, tint=(0.5, 0.35, 0.27))
model('wooden_bookshelf_worn', (-4.7, B - 0.5, 0), 0, 3.3, tint=(0.5, 0.35, 0.27))
model('vintage_grandfather_clock_01', (3.35, B - 0.45, 0), 0, 3.4)
model('GothicCabinet_01', (S - 0.7, 3.2, 0), -1.57, 3.6)
model('GothicCommode_01', (S - 0.6, -0.4, 0), -1.57, 1.5)
model('marble_bust_01', (S - 0.6, 0.1, 1.42), -1.4, 0.9)
model('ArmChair_01', (-7.7, -2.6, 0), 1.35, 2.0, tint=(0.3, 0.05, 0.06))
model('ArmChair_01', (7.9, -3.7, 0), -1.9, 2.0)
model('gothic_statue', (-8.4, 5.0, 0), 0.7, 2.7)
model('treasure_chest', (-8.2, -4.4, 0), 1.2, 1.1)
model('fancy_picture_frame_01', (S - 0.32, -3.2, 2.5), -1.57, 1.7)
candles((S - 0.6, -1.0, 1.42), 0.45, 3, 0.2, gold, 9, 0.24)
tube((-7.9, 0.2, 0), 0.4, 1.1, oak, top=0.34)
candles((-7.9, 0.2, 1.1), 0.5, 3, 0.22, gold, 9, 0.24)
for x, y in ((-2.85, 5.0), (2.75, 4.8), (8.7, 5.1), (-8.6, -1.2), (8.5, -5.6)):
    candles((x, y, 0), 1.6, 5, 0.32, iron, 7)
for x in (-6.9, -4.7):
    for i, (z, h) in enumerate(((0.17, 0.42), (0.63, 0.4), (1.07, 0.42), (1.54, 0.45), (2.04, 0.55), (2.66, 0.5))):
        # the boards of this shelf, measured; some rows end early and leave room for a find
        end = x + 0.93 - (0.55 if (i + int(-x)) % 3 == 0 else 0)
        books(x - 0.93, end, B - 0.72, z, h, 0.38, 2.1, gold)
        if end < x + 0.6:
            model(('brass_vase_03', 'jug_01', 'brass_goblets')[i % 3], (x + 0.66, B - 0.72, z), i, h * 0.72)
    lamp((x, B - 2.6, 3.4), 60, (1, 0.62, 0.34), 'live', 0.5, 'SPOT', to=(x, B - 0.7, 1.3), spread=1.3)
# ---- the small things of a lived-in house
import random
r = random.Random(4)
for k in (-1, 1):
    for l in (-1, 1):
        scroll(k * 5.5, l * 3.0 - 0.4, -k, -l, 1.5, gold)
ring((0, -0.4, 0.035), 1.9, 0.03, gold); ring((0, -0.4, 0.035), 1.7, 0.014, gold)
for mid, deep, turn, thick in ((1.3, 0.24, 0, 0.022), (0.86, 0.2, math.pi, 0.018), (0.42, 0.1, 0, 0.014)):  # a rose of eight petals
    pipe([((mid + deep * math.cos(8 * a + turn)) * math.cos(a), (mid + deep * math.cos(8 * a + turn)) * math.sin(a) - 0.4, 0.035) for a in np.linspace(0, 2 * math.pi, 193)], thick, gold)
pipe([(-1.5, B - 1.75, 0.1), (-1.5, B - 1.75, 0.5), (1.5, B - 1.75, 0.5), (1.5, B - 1.75, 0.1)], 0.035, gold)  # the fender, tools and wood by the fire
for i in range(13):
    pipe([(-1.38 + i * 0.23, B - 1.75, 0.08), (-1.38 + i * 0.23, B - 1.75, 0.5)], 0.014, gold)
for i in range(3):
    pipe([(2.15 + i * 0.12, B - 0.95, 0.05), (2.15 + i * 0.12, B - 0.7, 1.3)], 0.022, iron)
for i in range(9):
    tube((-2.2 + 0.2 * (i % 3) - 0.1 * (i // 3 % 2), B - 1.0, 0.13 + 0.18 * (i // 3)), 0.095, 0.75, tex('bark_brown_02', 0.8, (0.45, 0.34, 0.26)), rot=(math.pi / 2, 0, 0), n=14)
model('kite_shield', (S - 0.32, 1.3, 1.75), -1.57, 1.5); model('bull_head', (S - 0.3, -5.4, 2.1), -1.57, 1.2)
model('round_wooden_table_01', (8.1, -2.0, 0), 0, width=1.3, tint=(0.55, 0.4, 0.34)); model('brass_goblets', (8.0, -2.0, 0.95), 0.4, width=0.6); model('wine_bottles_01', (8.4, -1.8, 0.95), 0.3, 0.55)
model('round_wooden_table_01', (-8.6, -3.6, 0), 0, width=1.0, tint=(0.55, 0.4, 0.34)); pile(-8.6, -3.6, 0.78, 4, r); pile(-7.1, -4.9, 0, 6, r); pile(-6.5, -5.5, 0, 3, r); pile(7.0, -5.6, 0, 5, r)
model('brass_vase_01', (-2.9, B - 0.6, 0), 0, 1.0); model('brass_vase_03', (8.9, 4.7, 0), 0, 1.2); model('antique_ceramic_vase_01', (-8.8, 3.95, 0), 0, 1.1, tint=(0.35, 0.5, 0.75))
cloth((S - 0.25, -2.0, 4.4), (S - 0.25, -0.9, 4.4), 1.9, tex('quatrefoil_jacquard_fabric', 0.6, (0.3, 0.03, 0.05), rough=1), 3, 0.05, point=0.45); model('painted_wooden_bench', (-8.8, -5.9, 0), 1.57, width=2.0, tint=(0.5, 0.36, 0.3))
lamp((0, -3, 9), 420, (1, 0.8, 0.62), 'steady', 7, 'AREA', to=(0, 0, 0))
lamp((3, 1, 7), 130, (1, 0.72, 0.5), 'steady', 5, 'AREA', to=(2, 6, 1))
age(0.5, 0.6)
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('herringbone_parquet', 0.24)
save('manor', '/w/rooms')
