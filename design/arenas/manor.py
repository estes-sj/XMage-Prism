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
rug = tex('quatrefoil_jacquard_fabric', 0.55, (0.2, 0.035, 0.045), rough=1)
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
    tube((x, B - 0.75, 0.3 + abs(t) * 0.3), 0.11, 1.0, tex('dark_wood', 0.8, (0.2, 0.12, 0.08)), rot=(0, 1.57, t), n=14)
for x in (-0.6, 0, 0.6):
    ball((x, B - 0.78, 0.2), 0.16, plain((0.02, 0.005, 0), 0.9, glow=(1, 0.16, 0.02), k=3), 0.6, 'live')
lamp((0, B - 1.0, 0.75), 420, (1, 0.4, 0.12), 'live', 0.4)
lamp((0, B - 1.7, 0.9), 260, (1, 0.42, 0.14), 'live', 0.3)
mark('fire', (-1.05, B - 0.8, 0.22), (1.05, B - 0.8, 0.22), (0, B - 0.8, 1.85))
model('mantel_clock_01', (0, B - 0.65, 2.46), 0, 0.62)
model('ornate_mirror_01', (0, B - 0.24, 3.05), 0, 1.9)
for x in (-1.75, 1.75):
    candles((x, B - 0.65, 2.46), 0.35, 3, 0.2, gold, 4, 0.22)
# ---- the window with the moon, on the left wall
W = -S
glass = plain((0.02, 0.05, 0.12), 0.1, glow=(0.16, 0.32, 0.85), k=0.14)
box((W - 0.05, 2.0, 0.9), (0.1, 2.5, 3.6), glass, bevel=0).visible_shadow = False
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
mark('window', (W + 0.05, 0.75, 0.95), (W + 0.05, 3.25, 0.95), (W + 0.05, 3.25, 4.45), (W + 0.05, 0.75, 4.45))
# ---- furniture along the walls: nothing stands where cards lie
model('large_castle_door', (6.6, B - 0.12, 0), 0, 4.0)
model('wooden_bookshelf_worn', (-6.9, B - 0.5, 0), 0, 3.3)
model('wooden_bookshelf_worn', (-4.7, B - 0.5, 0), 0, 3.3)
model('vintage_grandfather_clock_01', (3.35, B - 0.45, 0), 0, 3.4)
model('GothicCabinet_01', (S - 0.7, 3.2, 0), -1.57, 3.6)
model('GothicCommode_01', (S - 0.6, -0.4, 0), -1.57, 1.5)
model('marble_bust_01', (S - 0.6, 0.1, 1.42), -1.4, 0.9)
model('ArmChair_01', (-7.7, -2.6, 0), 1.35, 2.0, tint=(0.3, 0.05, 0.06))
model('ArmChair_01', (7.9, -3.7, 0), -1.9, 2.0)
model('gothic_statue', (-8.4, 5.0, 0), 0.7, 2.7)
model('treasure_chest', (-8.2, -4.4, 0), 1.2, 1.1)
model('fancy_picture_frame_01', (S - 0.2, -3.2, 2.5), -1.57, 1.7)
candles((S - 0.6, -1.0, 1.42), 0.45, 3, 0.2, gold, 9, 0.24)
tube((-7.9, 0.2, 0), 0.4, 1.1, oak, top=0.34)
candles((-7.9, 0.2, 1.1), 0.5, 3, 0.22, gold, 9, 0.24)
for x, y in ((-2.85, 5.0), (2.75, 4.8), (8.7, 5.1), (-8.6, -1.2), (8.5, -5.6)):
    candles((x, y, 0), 1.6, 5, 0.32, iron, 7)
for x in (-6.9, -4.7):
    for z in (0.42, 1.17, 1.9, 2.6):
        books(x - 0.92, x + 0.9, B - 0.5, z, 0.52)
lamp((0, -3, 9), 260, (1, 0.8, 0.62), 'steady', 7, 'AREA', to=(0, 0, 0))
lamp((3, 1, 7), 130, (1, 0.72, 0.5), 'steady', 5, 'AREA', to=(2, 6, 1))
save('manor', '/w/rooms')
