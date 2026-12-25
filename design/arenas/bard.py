"""The tavern's bard: sits on a stool with a lute, sings, faces -y. `python bard.py out.png` makes a portrait of him."""
import random
import sys
from kit import *
from kit import _shoot


def sheet(rows, m, name='sheet'):
    """a soft surface through rows of points"""
    n = len(rows[0])
    g = bpy.data.meshes.new(name)
    g.from_pydata([tuple(p) for q in rows for p in q], [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n - 1)])
    g.materials.append(m)
    for f in g.polygons:
        f.use_smooth = True
    o = bpy.data.objects.new(name, g)
    bpy.context.scene.collection.objects.link(o)
    return o


def bard():
    skin, lip, hair = plain((0.6, 0.33, 0.21), 0.5), plain((0.3, 0.05, 0.04), 0.5), plain((0.17, 0.06, 0.018), 0.55)
    velvet, dark, gold, linen = plain((0.02, 0.16, 0.14), 0.75), plain((0.015, 0.06, 0.055), 0.8), plain((0.75, 0.5, 0.16), 0.3, 1), plain((0.78, 0.71, 0.57), 0.85)
    hose, boot, cape, white, ink = plain((0.17, 0.085, 0.04), 0.85), plain((0.075, 0.035, 0.018), 0.45), plain((0.36, 0.025, 0.04), 0.8), plain((0.85, 0.82, 0.76), 0.25), plain((0.012, 0.008, 0.006), 0.25)
    # ---- legs: one foot forward, one tucked under
    for k, knee, foot in ((-1, (-0.21, -0.43, 0.66), (-0.25, -0.5)), (1, (0.22, -0.4, 0.66), (0.33, -0.33))):
        loft(smooth([(k * 0.1, 0.05, 0.66, 0.115, 0.1), (k * 0.155, -0.2, 0.69, 0.108, 0.1), (*knee, 0.082, 0.084), ((knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2 - 0.02, 0.47, 0.072, 0.074), (foot[0], foot[1], 0.32, 0.066, 0.07)], 7), hose, 26)
        loft(smooth([(foot[0], foot[1], 0.42, 0.098, 0.1), (foot[0], foot[1], 0.36, 0.09, 0.092), (foot[0], foot[1], 0.33, 0.077, 0.08), (foot[0], foot[1] + 0.01, 0.2, 0.066, 0.07), (foot[0], foot[1] + 0.012, 0.09, 0.056, 0.062), (foot[0], foot[1] - 0.0, 0.03, 0.055, 0.075)], 5), boot, 26)
        loft(smooth([(foot[0], foot[1] + 0.07, 0.045, 0.045, 0.04), (foot[0], foot[1], 0.055, 0.058, 0.055), (foot[0] + k * 0.02, foot[1] - 0.11, 0.045, 0.055, 0.042), (foot[0] + k * 0.035, foot[1] - 0.2, 0.034, 0.034, 0.026), (foot[0] + k * 0.04, foot[1] - 0.245, 0.04, 0.008, 0.01)], 6), boot, 22)
        ring((foot[0], foot[1], 0.415), 0.097, 0.009, gold)
    # ---- a velvet doublet with a skirt, gold down its front, a belt and a linen collar
    loft(smooth([(0, 0.02, 0.58, 0.235, 0.2), (0, 0.03, 0.7, 0.205, 0.165), (0, 0.04, 0.82, 0.168, 0.13), (0, 0.025, 0.98, 0.185, 0.14), (0, 0.015, 1.13, 0.205, 0.142), (0, 0.015, 1.24, 0.185, 0.115), (0, 0.01, 1.31, 0.1, 0.08), (0, 0.005, 1.345, 0.062, 0.06)], 7), velvet, 40)
    ring((0, 0.04, 0.81), 0.166, 0.02, boot).scale = (1, 0.79, 1)
    box((0, -0.105, 0.785), (0.065, 0.02, 0.05), gold, bevel=0.005)
    for i in range(6):
        ball((0, -0.128 + 0.012 * abs(i - 3), 0.88 + i * 0.066), 0.012, gold)
    for k in (-1, 1):
        pipe(smooth([(k * 0.03, -0.108, 0.84), (k * 0.045, -0.128, 1.02), (k * 0.055, -0.118, 1.2), (k * 0.05, -0.075, 1.3)], 6), 0.005, gold)
        sheet([[(k * (0.012 + 0.1 * u), 0.0 - (0.075 + 0.012 * v) * math.cos(u * 1.9), 1.345 - 0.075 * v - 0.012 * u) for u in np.linspace(0, 1, 12)] for v in np.linspace(0, 1, 5)], linen, 'collar')
    loft(smooth([(0, 0.005, 1.31, 0.055, 0.055), (0, -0.005, 1.4, 0.05, 0.054), (0, -0.01, 1.47, 0.055, 0.06)], 4), skin, 24)
    # ---- the cape hangs from both shoulders over the stool
    rows = []
    for j in range(16):
        w = j / 15
        rows.append([((0.23 + 0.13 * w) * math.sin(a) * 1.06, 0.03 + (0.13 + 0.2 * w ** 0.7) * math.cos(a) * (1 + 0.1 * w * math.sin(a * 9)), 1.31 - 0.055 * abs(math.sin(a)) - 0.98 * w - 0.02 * w * math.sin(a * 9)) for a in np.linspace(-1.75, 1.75, 60)])
    sheet(rows, cape, 'cape')
    ball((-0.2, -0.05, 1.245), 0.024, gold); ball((0.2, -0.05, 1.245), 0.024, gold); pipe(smooth([(-0.2, -0.06, 1.24), (0, -0.155, 1.19), (0.2, -0.06, 1.24)], 8), 0.006, gold)
    # ---- the head, tilted to the tune
    with placed((0.0, -0.02, 1.56), (0.1, -0.09, 0.2)):
        loft(smooth([(0, -0.055, -0.138, 0.03, 0.034), (0, -0.034, -0.112, 0.064, 0.072), (0, -0.014, -0.065, 0.083, 0.096), (0, -0.002, -0.01, 0.094, 0.108), (0, 0.002, 0.045, 0.096, 0.11), (0, 0.008, 0.095, 0.086, 0.098), (0, 0.012, 0.135, 0.05, 0.06), (0, 0.012, 0.15, 0.008, 0.01)], 7), skin, 40)
        loft(smooth([(0, -0.102, 0.036, 0.012, 0.012), (0, -0.118, 0.006, 0.013, 0.015), (0, -0.134, -0.022, 0.019, 0.017), (0, -0.115, -0.038, 0.016, 0.01)], 6), skin, 18)
        for k in (-1, 1):
            ball((k * 0.016, -0.114, -0.029), 0.011, skin); ball((k * 0.05, -0.064, -0.026), 0.036, skin, 0.85)  # nostril, cheek
            ball((k * 0.037, -0.092, 0.018), 0.0165, white); ball((k * 0.036, -0.1025, 0.017), 0.0078, ink)
            loft(smooth([(k * 0.016, -0.1, 0.021, 0.004, 0.004), (k * 0.03, -0.1095, 0.032, 0.005, 0.006), (k * 0.047, -0.105, 0.032, 0.005, 0.006), (k * 0.06, -0.09, 0.02, 0.004, 0.004)], 5), skin, 10)  # the lid
            loft(smooth([(k * 0.014, -0.11, 0.045, 0.006, 0.006), (k * 0.036, -0.112, 0.059, 0.007, 0.007), (k * 0.058, -0.098, 0.055, 0.005, 0.006), (k * 0.068, -0.086, 0.045, 0.002, 0.002)], 5), hair, 10)
            ball((k * 0.095, 0.012, 0.0), 0.024, skin, 1.4)
            loft(smooth([(k * 0.003, -0.122, -0.05, 0.007, 0.009), (k * 0.025, -0.121, -0.053, 0.01, 0.012), (k * 0.05, -0.106, -0.062, 0.008, 0.01), (k * 0.073, -0.094, -0.053, 0.005, 0.006), (k * 0.083, -0.092, -0.035, 0.0015, 0.0015)], 6), hair, 12)
        ball((0, -0.102, -0.077), 0.017, ink, 0.9); ring((0, -0.112, -0.077), 0.0175, 0.005, lip, rot=(math.pi / 2 - 0.15, 0, 0))
        loft(smooth([(0, -0.093, -0.1, 0.03, 0.02), (0, -0.103, -0.128, 0.032, 0.026), (0, -0.108, -0.165, 0.019, 0.018), (0, -0.1, -0.2, 0.002, 0.002)], 6), hair, 18)
        for k in (-1, 1):  # hair to the shoulders in locks
            for i in range(9):
                a = 0.18 + i * 0.17; x, y = k * 0.1 * math.cos(a * 0.9 - 0.15), -0.005 + 0.105 * math.sin(a)
                loft(smooth([(x * 0.82, y * 0.82, 0.1, 0.022, 0.02), (x * 1.06, y * 1.06 + 0.012, 0.02, 0.026, 0.022), (x * 1.12, y * 1.1 + 0.016, -0.09, 0.024, 0.02), (x * 1.26, y * 1.12 + 0.02, -0.165 - 0.012 * (i % 3), 0.021, 0.018), (x * 1.42, y * 1.02 + 0.01, -0.2 - 0.014 * (i % 3), 0.004, 0.004)], 6), hair, 12)
        # a wide hat, one side of its brim turned up, and one long feather
        with placed((0.0, 0.012, 0.072), (-0.12, 0.1, 0)):
            top, under = [], []
            for u in np.linspace(0, 1, 9):
                q = [((0.095 + 0.13 * u) * math.cos(a), (0.105 + 0.125 * u) * math.sin(a), 0.004 + 0.115 * u ** 1.5 * max(0, math.cos(a - 0.35)) ** 2 + 0.014 * u * math.sin(3 * a + 1)) for a in np.linspace(0, 2 * math.pi, 65)]
                top.append([(x, y, z + 0.007) for x, y, z in q]); under.append(q[::-1])
            sheet(top, cape, 'brim'); sheet(under, cape, 'brim'); pipe(top[-1], 0.006, gold)
            loft(smooth([(0, 0, 0.0, 0.1, 0.11), (0, 0, 0.05, 0.101, 0.111), (0, 0.004, 0.105, 0.093, 0.1), (0, 0.01, 0.135, 0.06, 0.066), (0, 0.012, 0.143, 0.008, 0.01)], 5), cape, 36)
            ring((0, 0, 0.022), 0.104, 0.011, gold).scale = (1, 1.09, 1.3)
            spine = [Vector(p) for p in smooth([(0.105, -0.03, 0.03), (0.14, 0.03, 0.17), (0.13, 0.15, 0.27), (0.07, 0.29, 0.29), (0.02, 0.4, 0.22)], 12)]
            pipe([tuple(p) for p in spine], 0.004, linen); ball((0.105, -0.035, 0.03), 0.018, gold)
            for k in (-1, 1):
                rows = []
                for i, p in enumerate(spine):
                    t = i / (len(spine) - 1); along = (spine[min(i + 1, len(spine) - 1)] - spine[max(i - 1, 0)]).normalized(); w = 0.062 * math.sin(math.pi * min(1, t * 0.92 + 0.08)) ** 0.6 * (0.86 + 0.14 * (i % 2))
                    side = (Vector((1, 0.15, 0.35)) - along * along.dot(Vector((1, 0.15, 0.35)))).normalized() * k
                    rows.append([p + side * w * v - along * w * 0.55 * v * v - Vector((0, 0, 0.018 * v * v)) for v in np.linspace(0, 1, 5)])
                sheet(rows, linen, 'feather')
    # ---- the lute: a ribbed belly, a pale face with a rose, a bent peg box
    face, rib, ebony = plain((0.66, 0.42, 0.18), 0.32, clear=0.5), plain((0.3, 0.12, 0.035), 0.25, clear=0.6), plain((0.03, 0.015, 0.01), 0.3)
    pear = [(-0.215, 0.015), (-0.205, 0.075), (-0.17, 0.13), (-0.1, 0.17), (-0.02, 0.172), (0.06, 0.14), (0.13, 0.088), (0.19, 0.045), (0.24, 0.03)]
    with placed((-0.09, -0.235, 0.985), (0.2, 1.12, 0)):
        curve = smooth(pear, 5)
        with placed((0, 0, 0), (0, 0, math.pi)):
            loft([(0, 0, z, w, w * 0.78) for z, w in curve], [rib, rib, face], 34, flat=1.0)
        plate([(w, z) for z, w in curve] + [(-w, z) for z, w in curve[::-1]], 0.01, face, 0.002)
        pipe([(w, -0.008, z) for z, w in curve], 0.005, ebony); pipe([(-w, -0.008, z) for z, w in curve], 0.005, ebony)
        tube((0, -0.0085, 0.05), 0.043, 0.003, ebony, rot=(math.pi / 2, 0, 0), n=30); ring((0, -0.011, 0.05), 0.047, 0.005, rib, rot=(math.pi / 2, 0, 0))
        for i in range(8):
            a = i * math.pi / 4; pipe([(0.012 * math.cos(a), -0.013, 0.05 + 0.012 * math.sin(a)), (0.041 * math.cos(a + 0.4), -0.013, 0.05 + 0.041 * math.sin(a + 0.4))], 0.0035, face)
        box((0, -0.014, -0.12), (0.11, 0.012, 0.014), ebony, bevel=0.002); box((0, 0.004, 0.2), (0.05, 0.034, 0.36), rib, bevel=0.006); box((0, -0.014, 0.2), (0.046, 0.006, 0.36), ebony, bevel=0.001)
        for i in range(7):
            box((0, -0.019, 0.24 + 0.048 * i - 0.002 * i * i), (0.047, 0.003, 0.004), gold, bevel=0)
        box((0, 0.012, 0.548), (0.054, 0.03, 0.17), rib, tilt=(-0.95, 0), bevel=0.005)
        for i in range(6):
            pipe([(-0.05, 0.03 + 0.021 * i, 0.572 + 0.0145 * i), (0.05, 0.03 + 0.021 * i, 0.572 + 0.0145 * i)], 0.0045, ebony); [ball((k * 0.053, 0.03 + 0.021 * i, 0.572 + 0.0145 * i), 0.009, ebony) for k in (-1, 1)]
            u = (i - 2.5) * 0.0068; pipe([(u * 1.5, -0.024, -0.12), (u, -0.023, 0.555)], 0.0013, linen)
        # the hand that stops the strings: the thumb behind the neck, four fingers over it
        for i in range(4):
            z = 0.36 + 0.03 * i; pipe(smooth([(0.052, 0.03, z - 0.004), (0.058, -0.012, z), (0.04, -0.043, z + 0.003), (0.012 - 0.006 * (i % 2), -0.03, z + 0.004)], 5), 0.0105, skin)
        loft(smooth([(0.075, 0.05, 0.33, 0.026, 0.022), (0.066, 0.045, 0.385, 0.044, 0.02), (0.06, 0.036, 0.45, 0.04, 0.017)], 5), skin, 18); pipe(smooth([(0.065, 0.045, 0.35), (0.03, 0.05, 0.37), (-0.012, 0.036, 0.39)], 5), 0.012, skin)
        # the hand that plucks: bent at the wrist, its fingers on the strings by the rose
        loft(smooth([(-0.14, -0.06, 0.03, 0.026, 0.022), (-0.095, -0.075, 0.028, 0.04, 0.021), (-0.055, -0.07, 0.022, 0.04, 0.018)], 5), skin, 18)
        for i in range(4):
            z = 0.052 - 0.021 * i; pipe(smooth([(-0.06, -0.071, z), (-0.028, -0.075, z - 0.003), (-0.006, -0.055, z - 0.006), (0.0, -0.028, z - 0.008)], 5), 0.0098, skin)
        pipe(smooth([(-0.095, -0.07, 0.052), (-0.055, -0.062, 0.082), (-0.02, -0.036, 0.086)], 5), 0.0115, skin)
    # ---- slashed sleeves, puffed at the shoulder, linen at the wrist
    for pts, wrist in ((((-0.2, 0.02, 1.215), (-0.315, 0.02, 1.13), (-0.385, -0.05, 0.985), (-0.3, -0.21, 1.0), (-0.145, -0.31, 1.07)), (-0.13, -0.318, 1.074)), (((0.2, 0.02, 1.215), (0.31, 0.0, 1.12), (0.385, -0.08, 0.96), (0.35, -0.19, 1.0), (0.29, -0.2, 1.075)), (0.286, -0.2, 1.085))):
        arm = smooth([(*p, w, w) for p, w in zip(pts, (0.085, 0.1, 0.068, 0.056, 0.044))], 9)
        loft(arm, velvet, 26)
        for s in range(5):  # the slashes
            a = s * 1.2566; pipe(smooth([(pts[0][0] + (0.35 * (pts[1][0] - pts[0][0]) * 0) + 0.086 * math.cos(a) * 0.4, pts[0][1] + 0.086 * math.sin(a), pts[0][2] + 0.03), (pts[1][0] + 0.104 * math.cos(a) * 0.75, pts[1][1] + 0.104 * math.sin(a), pts[1][2] + 0.03 + 0.05 * math.cos(a)), (pts[2][0] + 0.06 * math.cos(a), pts[2][1] + 0.066 * math.sin(a), pts[2][2] + 0.055)], 6), 0.007, gold)
        d = (Vector(pts[4]) - Vector(pts[3])).normalized(); c = Vector(wrist)
        loft([(*(c - d * 0.055), 0.047, 0.047), (*(c - d * 0.02), 0.058, 0.058), (*(c + d * 0.014), 0.066, 0.066), (*(c + d * 0.018), 0.045, 0.045)], linen, 24)


if __name__ == '__main__':
    reset((0.35, -3.1, 1.75), (0, -0.1, 1.05), 62)
    world((0.3, 0.32, 0.4), 0.35)
    box((0, 0, -0.1), (9, 9, 0.1), plain((0.12, 0.08, 0.05), 0.8), bevel=0); tube((0, 0.05, 0), 0.2, 0.6, plain((0.2, 0.1, 0.05), 0.6))
    lamp((-1.6, -2.4, 2.8), 130, (1, 0.72, 0.45), 'steady', 0.7); lamp((2.2, -0.6, 1.8), 60, (1, 0.5, 0.2), 'steady', 0.5); lamp((0.5, 2.5, 2.8), 70, (0.6, 0.7, 1), 'steady', 0.6)
    bard()
    from PIL import Image
    w, h, n = 700, 860, 16
    a = _shoot('/tmp/bard.exr', w, h, n)
    Image.fromarray((tone(a * 1.3) * 255).astype(np.uint8)).save(sys.argv[1])
