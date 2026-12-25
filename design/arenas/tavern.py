"""An adventurers' tavern at night: a great hearth, tables pushed to the walls, casks and a bar."""
import random
from kit import *
reset()
world((0.05, 0.05, 0.08), 0.4)
r = random.Random(21)
planks, wall = tex('wood_floor_deck', 0.3, (0.42, 0.3, 0.21)), tex('rock_wall_08', 0.3, (0.44, 0.38, 0.33), bump=1.4)
wood, dark = tex('medieval_wood', 0.45, (0.42, 0.29, 0.19)), tex('dark_wood', 0.4, (0.36, 0.24, 0.16))
plaster, brick = plain((0.42, 0.33, 0.23), 0.95), tex('church_bricks_03', 0.4, (0.45, 0.34, 0.28), bump=1.4)
iron, brass, wax = plain((0.05, 0.05, 0.055), 0.45, 0.85), plain((0.7, 0.45, 0.16), 0.3, 1), plain((0.8, 0.7, 0.52), 0.6)
B = 6.3
box((0, 0, -0.4), (24, 20, 0.4), planks, bevel=0)
box((0, B + 0.5, 0), (24, 1, 1.5), wall, bevel=0.02); box((0, B + 0.55, 1.5), (24, 1, 6), plaster, bevel=0)
for k in (-1, 1):
    box((k * 10.6, 0, 0), (1, 20, 1.5), wall, bevel=0.02); box((k * 10.65, 0, 1.5), (1, 20, 6), plaster, bevel=0)
for x in (-9.8, -7.0, -2.9, 2.9, 7.0, 9.8):
    box((x, B, 0), (0.36, 0.3, 7), wood, bevel=0.04)
for a, b in ((-9.8, -7.0), (-7.0, -2.9), (2.9, 7.0), (7.0, 9.8)):
    pipe([(a, B - 0.02, 2.1), (b, B - 0.02, 5.2)], 0.12, wood)
box((0, B, 1.45), (24, 0.32, 0.3), wood, bevel=0.04); box((0, B, 5.1), (24, 0.32, 0.3), wood, bevel=0.04)
for k in (-1, 1):
    for y in (4.6, 0.8, -3.0, -6.8):
        box((k * 10.1, y, 0), (0.3, 0.36, 7), wood, bevel=0.04)
    box((k * 10.1, 0, 1.45), (0.32, 20, 0.3), wood, bevel=0.04)
# ---- the hearth
box((0, B - 0.35, 0), (4.4, 1.3, 0.3), brick, bevel=0.05)
for k in (-1, 1):
    box((k * 1.75, B - 0.3, 0.2), (0.75, 1.1, 2.5), brick, bevel=0.05)
box((0, B - 0.3, 2.5), (4.5, 1.2, 0.45), wood, bevel=0.06); box((0, B - 0.1, 2.9), (3.5, 0.9, 3.5), brick, bevel=0.06); box((0, B + 0.15, 0.2), (2.8, 0.2, 2.4), plain((0.02, 0.015, 0.012), 1), bevel=0)
box((0, B - 0.35, 0.28), (2.2, 0.7, 0.12), plain((0.03, 0.005, 0), 1, glow=(1, 0.16, 0.015), k=0.5), group='live', bevel=0)
for i in range(6):
    pipe([(-0.95 + 0.1 * i, B - 0.6 + 0.07 * i, 0.45 + 0.05 * i), (0.95 - 0.12 * i, B - 0.35 - 0.05 * i, 0.5 + 0.06 * i)], 0.1, dark)
mark('fire', (-1.15, B - 0.7, 0.3), (1.15, B - 0.7, 0.3), (0, B - 0.7, 2.2)); lamp((0, B - 1.3, 1.1), 520, (1, 0.46, 0.15), 'live', 0.5)
model('mantel_clock_01', (0, B - 0.55, 2.95), 0, 0.75); model('bull_head', (0, B - 0.75, 4.2), 0, 1.2); model('brass_goblets', (1.3, B - 0.6, 2.95), 0.4, 0.35); model('wine_bottles_01', (-1.4, B - 0.55, 2.95), 0.4, 0.55)
model('ornate_war_hammer', (-4.9, B - 0.35, 2.4), 0, 2.1, tilt=(0, 0.5)); model('kite_shield', (4.9, B - 0.25, 2.5), 0, 1.7)
# ---- the bar at the left, with casks behind it
box((-8.3, 1.4, 0), (0.7, 5.2, 1.15), wood, bevel=0.04); box((-8.3, 1.4, 1.15), (1.0, 5.5, 0.12), dark, bevel=0.03); pipe([(-7.75, -1.1, 0.25), (-7.75, 3.9, 0.25)], 0.045, brass)
for y in (3.6, 2.2, 0.8, -0.6):
    tube((-9.5, y, 1.75), 0.62, 1.0, tex('dark_wood', 0.6, (0.45, 0.3, 0.2)), rot=(0, math.pi / 2, 0), n=32, bevel=0.03)
    for d in (-0.38, 0.38):
        ring((-9.5 + d, y, 1.75), 0.62, 0.03, iron, rot=(0, math.pi / 2, 0))
    tube((-8.95, y, 1.45), 0.05, 0.2, brass, rot=(0, math.pi / 2, 0))
box((-9.5, 1.5, 0.95), (1.1, 5.6, 0.14), wood, bevel=0.03)
for i, y in enumerate((3.5, 2.7, 1.6, 0.4, -0.7)):
    model(('jug_01', 'brass_goblets', 'wine_bottles_01', 'jug_01', 'brass_goblets')[i], (-8.3 + r.uniform(-0.15, 0.15), y, 1.27), r.random() * 6, (0.42, 0.34, 0.55, 0.4, 0.34)[i])
for y in (3.0, 1.4, -0.2):
    model('wooden_stool_01', (-7.25, y, 0), r.random(), 0.8, tint=(0.7, 0.55, 0.45))
# ---- tables with candles, dice and cards; stools
def table(x, y, t, w):
    h, size = model('round_wooden_table_01', (x, y, 0), t, width=w, tint=(0.7, 0.52, 0.4)); z = size.z
    tube((x, y, z), 0.13, 0.03, brass); tube((x, y, z + 0.02), 0.05, 0.26, wax, n=16); candle((x, y, z + 0.28), 42, 0.17)
    model('brass_goblets', (x + 0.4, y - 0.3, z), 1, 0.3); model('jug_01', (x - 0.42, y + 0.2, z), 2, 0.38)
    for i in range(3):
        box((x + 0.05 + 0.14 * i, y - 0.42, z + 0.004 * i), (0.17, 0.24, 0.01), plain((0.5, 0.42, 0.3), 0.6), turn=0.25 * i - 0.2, bevel=0)
    for i in range(3):
        a = t + i * 2.1 + 0.5; model('wooden_stool_01', (x + w * 0.72 * math.cos(a), y + w * 0.72 * math.sin(a), 0), a, 0.62, tint=(0.7, 0.55, 0.45))
table(8.4, 3.9, 0.3, 1.7); table(8.6, -0.9, 1.0, 1.7); table(8.2, -5.2, 0.6, 1.6); table(-8.3, -4.4, 0.2, 1.7); table(-5.6, 5.0, 0.4, 1.4); table(5.4, 5.0, 0.4, 1.4)
model('wine_barrel_01', (9.7, 5.5, 0), 0.4, 1.4); model('wooden_barrels_01', (-9.4, 5.2, 0), 0.4, 1.6); model('wooden_crate_01', (9.5, 1.6, 0), 0.3, width=1.0); model('antique_estoc', (7.4, 1.0, 0.08), 0.5, 2.0, tilt=(math.pi / 2, 0))
for x in (-8.4, 8.4):  # windows with the blue of the night
    box((x, B - 0.0, 2.4), (1.5, 0.14, 2.0), plain((0.02, 0.03, 0.06), 1, glow=(0.12, 0.22, 0.5), k=1.0), bevel=0)
    for d in (-0.38, 0, 0.38):
        box((x + d, B - 0.08, 2.4), (0.05, 0.06, 2.0), wood, bevel=0)
    for d in (0.65, 1.3):
        box((x, B - 0.08, 2.4 + d), (1.5, 0.06, 0.05), wood, bevel=0)
# ---- the floor: a worn rug with a round board painted on it
rug = tex('quatrefoil_jacquard_fabric', 0.45, (0.36, 0.09, 0.06)); trim = plain((0.75, 0.52, 0.22), 0.4, 0.9)
box((0, -0.6, 0), (11.8, 7.8, 0.03), rug, bevel=0.01)
for w, h in ((11.4, 7.4), (11.0, 7.0)):
    pipe([(-w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 - h / 2, 0.035), (w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 + h / 2, 0.035), (-w / 2, -0.6 - h / 2, 0.035)], 0.018, trim)
ring((0, -0.6, 0.035), 2.9, 0.025, trim)
p = lambda q, t: (q * math.cos(t), q * math.sin(t) - 0.6, 0.035)
for i in range(6):  # a die of twenty sides, seen from above: a hexagon around a triangle
    pipe([p(2.6, math.pi / 2 + i * math.pi / 3), p(2.6, math.pi / 2 + (i + 1) * math.pi / 3)], 0.022, trim)
for i in range(3):
    a = math.pi / 2 + i * 2 * math.pi / 3
    pipe([p(1.65, a), p(1.65, a + 2 * math.pi / 3)], 0.022, trim)
    for d in (-math.pi / 3, 0, math.pi / 3):
        pipe([p(1.65, a), p(2.6, a + d)], 0.022, trim)
for x, y in ((-6.6, -6.2), (6.6, -6.2)):
    candles((x, y, 0), 1.3, 5, 0.32)
lamp((0, -2, 9), 520, (1, 0.82, 0.62), 'steady', 8, 'AREA', to=(0, 0, 0)); lamp((0, 0.8, 6), 190, (1, 0.6, 0.3), 'live', 1.0)
save('tavern', '/w/rooms')
