"""A hall under the ice: a frozen floor, blue braziers, the northern lights behind the arches."""
import random
from kit import *
reset()
world((0.04, 0.08, 0.16), 0.5)
r = random.Random(3)
wallm = tex('rock_wall_08', 0.22, (0.36, 0.46, 0.6), bump=1.4)
slab, trim = tex('marble_tiles', 0.22, (0.2, 0.28, 0.38), rough=0.16), tex('monastery_stone_floor', 0.4, (0.36, 0.44, 0.55))
snow = tex('snow_02', 0.3, (0.6, 0.72, 0.9), bump=1.5)
ice = plain((0.35, 0.62, 0.9), 0.12, glow=(0.02, 0.1, 0.3), k=0.2); facet, rim = cut((0.13, 0.5, 1), 0.75), plain((0, 0, 0), 1, glow=(0.4, 0.75, 1), k=0.32)
silver = plain((0.55, 0.62, 0.72), 0.28, 1)
COLD = (0.25, 0.6, 1)
B, S = 6.0, 9.6
box((0, 0, -0.4), (26, 18, 0.4), slab)
for k in (-1, 1):
    box((k * (S + 0.5), 0, 0), (0.8, 18, 5.8), wallm)
# no higher than the wall before it: above that the 3D table shows a real sky
box((0, B + 1.6, -0.2), (26, 0.1, 5.7), sky([(0.4, (0.002, 0.006, 0.022)), (0.52, (0.003, 0.035, 0.05)), (0.62, (0.012, 0.17, 0.11)), (0.74, (0.12, 0.5, 0.3))], 0.55, 0.9, (1, 1, 0.16), ('Z', 2.6, 0.2, (0.02, 0.05, 0.1))), bevel=0); stars(130, lambda: (r.uniform(-10, 10), B + 1.5, r.uniform(1.2, 5.5)), r, 0.02)
for q, h, m in ((1.45, 1.5, (0.012, 0.03, 0.06)), (1.4, 0.95, (0.004, 0.011, 0.024))):  # mountains far off
    plate([(-11, 0)] + [(-11 + i * 0.55, h * (0.55 + 0.45 * abs(math.sin(i * 1.9 + q * 9)) + 0.25 * math.sin(i * 0.7))) for i in range(41)] + [(11, 0)], 0.01, plain((0, 0, 0), 1, glow=m, k=1.0), B + q)
# arches at the back, open to the night
xs = (-8.4, -4.2, 0, 4.2, 8.4)
for x in [a + 2.1 for a in xs[:-1]]:
    tube((x, B, 0), 0.62, 0.4, trim, bevel=0.05); tube((x, B, 0.4), 0.42, 3.0, wallm, top=0.38); tube((x, B, 3.4), 0.42, 0.35, trim, top=0.62)
for x in xs:
    for i in range(13):
        a = i * math.pi / 12
        box((x + 1.92 * math.cos(a), B, 3.6 + 1.3 * math.sin(a)), (0.5, 0.75, 0.42), trim, tilt=(0, -a + math.pi / 2), bevel=0.05)
box((0, B, 5.05), (24, 0.9, 1.2), wallm, bevel=0.05); box((0, B + 0.05, 0), (24, 0.35, 0.5), trim)
for i, x in enumerate(xs):
    c = [(0.08, 0.75, 0.42), (0.06, 0.6, 0.6), (0.1, 0.8, 0.5), (0.2, 0.35, 0.8), (0.08, 0.7, 0.45)][i]
    mark('shaft', (x - 1.65, B + 1.4, 0.3), (x + 1.65, B + 1.4, 0.3), (x + 1.65, B + 1.4, 5.6), (x - 1.65, B + 1.4, 5.6), color=list(c))
    lamp((x, B + 1.0, 2.8), 60, c, 'steady', 1.5, 'AREA', to=(x * 0.8, 0, 0))
# the star in the floor
ring((0, -0.5, 0.0), 3.5, 0.05, silver); ring((0, -0.5, 0.0), 3.2, 0.02, silver)
for i in range(8):
    a = i * math.pi / 4
    L = 3.1 if i % 2 == 0 else 2.0
    p = [(0.42 * math.cos(a + s * 0.39) , 0.42 * math.sin(a + s * 0.39) - 0.5, 0.012) for s in (-1, 1)]
    for q in p:
        pipe([q, (L * math.cos(a), L * math.sin(a) - 0.5, 0.012)], 0.022, silver)


def crystal(x, y, h, w, n=5):
    for i in range(n):
        a, k = r.uniform(0, 6.28), 1 if i == 0 else r.uniform(0.35, 0.75)
        d = 0 if i == 0 else w * 1.2
        lean = (0.0 if i == 0 else 0.45) * r.uniform(0.6, 1)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=w * k, radius2=w * k * 0.75, depth=h * k, location=(x + d * math.cos(a) + math.cos(a) * lean * h * k / 2, y + d * math.sin(a) + math.sin(a) * lean * h * k / 2, h * k / 2), rotation=(-math.sin(a) * lean, math.cos(a) * lean, a))
        o = bpy.context.object
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data)
        top = [v for v in bm.verts if v.co.z > 0]
        for v in top:
            v.co.x *= 0.12; v.co.y *= 0.12; v.co.z += w * k * 1.3
        mid = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, h * k * 0.28), plane_no=(0, 0, 1))['geom_cut']
        for v in mid:
            if hasattr(v, 'co'):
                q = math.hypot(v.co.x, v.co.y); v.co.x *= w * k * 0.85 / q; v.co.y *= w * k * 0.85 / q
        bm.to_mesh(o.data)
        o.data.materials.append(facet); e = o.copy(); e.data = o.data.copy(); e.data.materials.clear(); e.data.materials.append(rim); bpy.context.scene.collection.objects.link(e); e.modifiers.new('w', 'WIREFRAME').thickness = 0.005 + 0.012 * w * k


for x, y, h, w in ((-8.6, 4.6, 3.1, 0.5), (8.7, 4.7, 3.4, 0.55), (-8.9, -5.0, 2.0, 0.42), (9.0, -4.6, 2.3, 0.45), (-9.0, 0.2, 1.6, 0.34), (9.1, 1.0, 1.5, 0.32), (4.3, 5.1, 1.3, 0.26), (-4.2, 5.2, 1.2, 0.25)):
    crystal(x, y, h, w)
    lamp((x * 0.93, y - 0.7, 0.9), 34, (0.3, 0.62, 1), 'steady', 0.5)
# drifts of snow along the walls
for k in (-1, 1):
    for i in range(6):
        drift((k * r.uniform(9.2, 9.8), -6.6 + i * 2.3 + r.uniform(-0.5, 0.5), 0), r.uniform(1.5, 2.2), r.uniform(1.0, 1.5), r.uniform(0.5, 0.95), snow, k * r.uniform(1.2, 1.9))
for i in range(9):
    drift((-9 + i * 2.25 + r.uniform(-0.4, 0.4), r.uniform(5.7, 6.3), 0), r.uniform(1.0, 1.7), r.uniform(0.6, 0.95), r.uniform(0.3, 0.6), snow, r.uniform(-0.3, 0.3))
# braziers with cold fire
for x, y in ((-6.7, 4.4), (6.7, 4.4), (-7.6, -2.6), (7.7, -2.2)):
    tube((x, y, 0), 0.42, 0.18, silver, bevel=0.03); tube((x, y, 0.18), 0.11, 1.05, silver); bowl((x, y, 1.6), 0.55, silver, [0.22, 0.75, 3.2], 100, 2.4, x)
for x in (-2.1, 2.1):
    model('gothic_statue', (x * 1.0, 4.95, 0), 0, 2.3, tint=(0.5, 0.65, 0.9))
# ---- icicles, banners stiff with frost, shields and blades of the dead, cracks in the ice
for a, b in zip(xs, xs[1:]):
    icicles(a + 0.3, b - 0.3, B - 0.45, 4.95, ice, r, 22, 1.1)
for k in (-1, 1):
    for y in (4.2, 0.6, -3.4):
        cloth((k * (S - 0.05), y - 0.75, 4.6), (k * (S - 0.05), y + 0.75, 4.6), 2.3, tex('quatrefoil_jacquard_fabric', 0.6, (0.07, 0.16, 0.36), rough=1), 3, 0.05, point=0.5); pipe([(k * (S - 0.08), y - 0.9, 4.62), (k * (S - 0.08), y + 0.9, 4.62)], 0.045, silver)
    model('kite_shield', (k * 5.35, 5.35, 0.1), -0.2 * k, 1.5, tilt=(-0.25, 0), tint=(0.5, 0.65, 0.9)); model('antique_estoc', (k * 3.25, 5.0, -0.1), 0.4 * k, 1.7, tilt=(0.1, 0.12 * k)); model('ornate_war_hammer', (k * 8.3, -1.0, 0), 0.8, width=1.3)
    box((k * 2.1, 4.95, 0), (1.5, 1.3, 0.3), trim, bevel=0.05); chain(k * 6.3, B - 0.55, 5.0, 10, silver, 0.09)
ice = plain((0.35, 0.5, 0.7), 0.25, glow=(0.06, 0.22, 0.6), k=0.12)
for i in range(18):  # cracks that run in from the walls
    a = i * 0.349 + r.uniform(-0.12, 0.12)
    crack((8.8 * math.cos(a), 5.8 * math.sin(a) - 0.4, 0.0), a + math.pi + r.uniform(-0.3, 0.3), r.uniform(1.8, 3.6), ice, r, 0.026, None, 3)
for i in range(24):  # frost flowers between the two rings
    a = i * math.pi / 12; f = lambda u, w=0: (u * math.cos(a + w), u * math.sin(a + w) - 0.5, 0.01); pipe([f(3.22), f(3.48)], 0.014, silver)
    if i % 3 == 0:
        pipe([f(3.75), f(4.6)], 0.016, silver); [pipe([f(q), f(q + 0.22, s * 0.06)], 0.012, silver) for q in (3.95, 4.2) for s in (-1, 1)]
model('treasure_chest', (-7.6, 3.2, 0), 0.9, 0.95, tint=(0.5, 0.65, 0.9)); model('brass_goblets', (-6.9, 2.9, 0), 0.3, width=0.7, tint=(0.6, 0.75, 1))
lamp((0, -3, 9), 240, (0.6, 0.78, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
lamp((0, 2, 8), 120, (0.5, 0.75, 1), 'steady', 6, 'AREA', to=(0, 6, 1))
mark('under', (-8.8, -6.4, 0.03), (8.8, -6.4, 0.03), (8.8, 4.8, 0.03), (-8.8, 4.8, 0.03), color=[0.3, 0.85, 1.0], speed=-1)
# ---- the walks along the walls, seen from above: warriors caught in the ice, a sledge with furs, a camp that froze over, snow blown in
q = random.Random(52)
clear = plain((0.16, 0.36, 0.55), 0.1, glow=(0.05, 0.2, 0.45), k=0.22); fur, wood = [tex('snow_02', 0.9, c, rough=1, bump=3) for c in ((0.3, 0.2, 0.13), (0.5, 0.45, 0.4), (0.16, 0.13, 0.12))], tex('dark_wood', 0.6, (0.5, 0.42, 0.4))
for x, y, w, d in ((-7.6, 1.2, 1.5, 0.9), (7.4, 2.6, 1.7, 1.0), (-7.3, -5.0, 1.8, 1.2), (7.3, -5.4, 1.9, 1.1), (-8.5, -2.0, 1.2, 1.0), (8.6, -0.9, 1.2, 1.3), (6.9, 0.2, 0.8, 0.5), (-6.9, 5.4, 1.4, 0.8), (7.2, 5.4, 1.4, 0.7)):
    drift((x, y, -0.02), w, d, q.uniform(0.1, 0.2), snow, q.uniform(0, 3))
for x, y, t in ((-8.5, 2.3, 0.5), (8.6, 3.0, -0.5)):  # a warrior and his blade, half out of the block
    model('gothic_statue', (x, y, 0.1), t, 1.9, tint=(0.4, 0.55, 0.8)); box((x + 0.1, y + 0.12, 0), (1.15, 0.95, 1.15), clear, turn=t, bevel=0.12, tilt=(0.06, -0.05)); crystal(x + 0.75 * (1 if x < 0 else -1), y - 0.55, 0.7, 0.16, 5)
# the sledge
sx, sy, t = -7.75, -1.25, 0.18; f = lambda a, b, h=0.0: (sx + a * math.cos(t) - b * math.sin(t), sy + a * math.sin(t) + b * math.cos(t), h)
for a in (-0.42, 0.42):
    pipe(smooth([f(a, 1.25, 0.05), f(a, 0, 0.04), f(a, -1.1, 0.06), f(a, -1.5, 0.28), f(a, -1.45, 0.6)], 4), 0.045, wood); [pipe([f(a, b, 0.05), f(a, b, 0.34)], 0.035, wood) for b in (-0.9, 0, 0.9)]
for i in range(7):
    p = f(0, -1.05 + i * 0.35, 0.33); box(p, (1.05, 0.24, 0.05), wood, turn=t, bevel=0.015)
for i, (a, b, w, d, h) in enumerate(((0.0, 0.55, 0.9, 0.8, 0.16), (0.05, -0.2, 0.95, 0.75, 0.2), (-0.05, -0.75, 0.8, 0.5, 0.15))):
    box(f(a, b, 0.38), (w, d, h), fur[i], turn=t + 0.1 * (i - 1), bevel=0.07)
model('wooden_crate_02', f(0.1, 0.65, 0.54), t + 0.2, 0.42); pipe([f(-0.5, -0.5, 0.62), f(0.5, -0.4, 0.66)], 0.018, silver); pipe([f(-0.5, 0.2, 0.62), f(0.5, 0.25, 0.66)], 0.018, silver)
# the camp: stones round dead coals, furs, an iron pot, packs, skis against the wall
cx, cy = 7.75, 1.0
for i in range(11):
    a = i * 0.571; ball((cx + 0.48 * math.cos(a), cy + 0.48 * math.sin(a), 0.03), q.uniform(0.11, 0.16), trim, 0.8)
for i in range(6):
    a = i * 1.05; pipe([(cx + 0.36 * math.cos(a), cy + 0.36 * math.sin(a), 0.06), (cx - 0.1 * math.cos(a), cy - 0.1 * math.sin(a), 0.2)], 0.05, plain((0.03, 0.028, 0.03), 0.9))
for a in (0.4, 2.5, 4.6):
    pipe([(cx + 0.62 * math.cos(a), cy + 0.62 * math.sin(a), 0), (cx, cy, 1.35)], 0.03, wood)
pipe([(cx, cy, 1.3), (cx, cy, 0.85)], 0.012, silver); model('brass_pot_01', (cx, cy, 0.45), 0, 0.42, tint=(0.45, 0.5, 0.6))
for i, (x, y, u) in enumerate(((7.0, -0.2, 0.3), (8.85, 1.9, 1.4), (7.05, 1.95, -0.6))):
    box((x, y, 0.0), (0.8, 1.35, 0.09), fur[i], turn=u, bevel=0.04); box((x + 0.45 * math.sin(u), y - 0.45 * math.cos(u) + 0.9, 0.08), (0.5, 0.25, 0.14), fur[(i + 1) % 3], turn=u, bevel=0.06)
model('wine_barrel_01', (8.9, -3.3, 0), 0.3, 0.9, tint=(0.6, 0.7, 0.9)); model('wooden_crate_01', (8.7, -5.9, 0), 0.5, 0.7, tint=(0.6, 0.7, 0.9)); model('wooden_barrels_01', (-8.6, -6.0, 0), 1.0, width=1.3, tint=(0.6, 0.7, 0.9)); model('Lantern_01', (7.1, -1.3, 0), 0.5, 0.55); lamp((7.1, -1.5, 0.5), 22, (1, 0.62, 0.3), 'live', 0.15)
for x, y, u in ((-7.1, 3.0, 0.4), (7.2, 4.0, 2.2), (-7.0, -3.6, 1.1), (8.0, -4.2, 2.8)):
    model('antique_estoc', (x, y, 0.05), u, 1.4, tilt=(math.pi / 2, 0), tint=(0.6, 0.72, 0.95))
for x, y, h, w in ((-7.2, -6.2, 0.9, 0.2), (7.0, -3.4, 0.7, 0.16), (-6.95, 0.0, 0.55, 0.13), (8.9, -1.9, 1.1, 0.22), (-8.9, 5.6, 1.3, 0.26)):
    crystal(x, y, h, w)
age(0.3, 0.45, (0.26, 0.34, 0.44))
sys.modules['kit'].CLOSE, sys.modules['kit'].FLOOR = 2.2, ('marble_tiles', 0.22)
save('icehall', '/w/rooms')
