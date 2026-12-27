"""The people on the ground of the arena: two gladiators, guards of the emperor, and the emperor himself. Each is about 1.85 tall, stands
on z = 0 and faces -y. `python roman.py out.png <kind>` makes a portrait."""
import sys
from kit import *
from kit import _shoot
from bard import fuse, sheet
from smith import fist, worn

V = Vector


def stuff():
    """what they wear, made once"""
    return dict(
        skin=[skinned(worn(a, b, 0.5, 4.0), 0.04) for a, b in (((0.46, 0.235, 0.14), (0.3, 0.14, 0.085)), ((0.21, 0.105, 0.06), (0.12, 0.058, 0.034)), ((0.55, 0.33, 0.22), (0.4, 0.2, 0.13)))],
        bronze=worn((0.72, 0.42, 0.15), (0.34, 0.17, 0.06), 0.28, 7.0, 1.0, 0.06), steel=worn((0.5, 0.5, 0.52), (0.2, 0.19, 0.19), 0.32, 7.0, 1.0, 0.06),
        leather=worn((0.19, 0.085, 0.04), (0.08, 0.036, 0.018), 0.6, 7.0, bump=0.25), dark=plain((0.01, 0.008, 0.007), 0.7), linen=worn((0.6, 0.53, 0.42), (0.38, 0.32, 0.24), 0.9, 6.0, bump=0.3),
        red=worn((0.42, 0.028, 0.022), (0.2, 0.012, 0.012), 0.85, 6.0, bump=0.3), blue=worn((0.04, 0.1, 0.24), (0.02, 0.045, 0.11), 0.85, 6.0, bump=0.3), purple=worn((0.2, 0.025, 0.16), (0.09, 0.01, 0.075), 0.8, 6.0, bump=0.3), wood=tex('dark_wood', 0.8, (0.6, 0.36, 0.2)), gold=plain((0.86, 0.56, 0.2), 0.26, 1))


def limb(points, m, n=20):
    return loft(smooth([(*p, r, r * 0.95) for p, r in points], 5), m, n)


def body(m, arms, feet, cloth=None):
    """an athlete: `arms` = per side shoulder, elbow, wrist; `feet` = per side where the foot stands and how far it points out"""
    def flesh():
        loft(smooth([(0, 0.0, 0.86, 0.155, 0.12), (0, 0.0, 0.98, 0.145, 0.105), (0, -0.01, 1.1, 0.142, 0.1), (0, -0.01, 1.24, 0.175, 0.12), (0, 0.0, 1.38, 0.195, 0.12), (0, 0.01, 1.47, 0.15, 0.095), (0, 0.0, 1.53, 0.068, 0.068), (0, -0.01, 1.62, 0.06, 0.064)], 6), m, 36)
        for k in (-1, 1):
            ball((k * 0.083, -0.088, 1.335), 0.083, m, 0.72); ball((k * 0.12, 0.06, 1.36), 0.1, m, 1.1)  # chest, shoulder blades
            for z in (1.04, 1.12, 1.2):
                ball((k * 0.035, -0.1, z), 0.036, m, 0.85)
            loft(smooth([(k * 0.02, 0.02, 1.55, 0.05, 0.055), (k * 0.1, 0.02, 1.495, 0.05, 0.06), (k * 0.17, 0.01, 1.455, 0.055, 0.065), (k * 0.23, 0, 1.425, 0.06, 0.065)], 4), m, 16)
        for sh, el, wr in arms:
            sh, el, wr = V(sh), V(el), V(wr)
            ball(tuple(sh), 0.082, m, 0.95); limb([(sh, 0.066), (sh.lerp(el, 0.45), 0.06), (el, 0.044)], m); limb([(el, 0.044), (el.lerp(wr, 0.3), 0.05), (wr, 0.031)], m)
            ball(tuple(sh.lerp(el, 0.42) + V((0, -0.02, 0))), 0.055, m, 1.1)
        for k, ((x, y), out) in zip((-1, 1), feet):
            hip, knee, heel = V((k * 0.085, 0, 0.88)), V((k * 0.1 + (x - k * 0.1) * 0.5, y * 0.5 - 0.045, 0.49)), V((x, y, 0.08))
            limb([(hip, 0.105), (hip.lerp(knee, 0.4), 0.094), (hip.lerp(knee, 0.85), 0.063), (knee, 0.06)], m); limb([(knee, 0.058), (knee.lerp(heel, 0.3) + V((0, 0.022, 0)), 0.063), (knee.lerp(heel, 0.75), 0.038), (heel, 0.036)], m); ball(tuple(knee + V((0, -0.025, 0))), 0.047, m)
            c, s = math.cos(out), math.sin(out); loft(smooth([(x - 0.05 * s, y + 0.05 * c, 0.05, 0.034, 0.045), (x + 0.06 * s, y - 0.06 * c, 0.05, 0.042, 0.045), (x + 0.15 * s, y - 0.15 * c, 0.03, 0.046, 0.028), (x + 0.2 * s, y - 0.2 * c, 0.022, 0.03, 0.018)], 5), m, 16)
    fuse(flesh, m, 0.011, 5)


def sandals(feet, m):
    for k, ((x, y), out) in zip((-1, 1), feet):
        c, s = math.cos(out), math.sin(out); f = lambda u, w, z: (x + u * s + w * c, y - u * c + w * s, z)
        loft([(*f(u, 0, 0.012), w, 0.012) for u, w in ((-0.08, 0.035), (0, 0.05), (0.12, 0.056), (0.19, 0.045), (0.225, 0.015))], m, 14)
        for i in range(5):
            z = 0.1 + 0.055 * i; t = i / 9; q = V((x, y, 0.08)).lerp(V((k * 0.1 + (x - k * 0.1) * 0.5, y * 0.5 - 0.045, 0.49)), t); ring((q.x, q.y, z), 0.041 + 0.006 * i, 0.007, m)
        pipe(smooth([f(0.02, 0.046, 0.02), f(0.05, 0, 0.09), f(0.02, -0.046, 0.02)], 4), 0.008, m); pipe(smooth([f(0.12, 0.05, 0.02), f(0.13, 0, 0.062), f(0.12, -0.05, 0.02)], 4), 0.008, m)


def skirt(m, trim, z0=0.98, l=0.42, belt=None, folds=11, r=0.165):
    """a kilt in folds, with a hem of another color, held by a wide belt"""
    P = lambda v, a: ((r + 0.075 * v + 0.013 * v * math.sin(a * folds)) * math.sin(a), -(r * 0.8 + 0.085 * v + 0.013 * v * math.sin(a * folds)) * math.cos(a), z0 - l * v)
    for v0, v1, q in ((0, 0.86, m), (0.86, 1.0, trim)):
        sheet([[P(v, a) for a in np.linspace(0, 2 * math.pi, 100)] for v in np.linspace(v0, v1, 12)], q, 'kilt').modifiers.new('t', 'SOLIDIFY').thickness = 0.01
    if belt:
        loft([(0, 0, z0 - 0.045, r + 0.012, r * 0.8 + 0.012), (0, 0, z0 - 0.03, r + 0.02, r * 0.8 + 0.02), (0, 0, z0 + 0.05, r + 0.012, r * 0.8 + 0.014), (0, 0, z0 + 0.065, r, r * 0.8)], belt, 40)


def straps(m, tip, z=0.93, l=0.3, n=17):
    """the leather strips a soldier wears over his tunic"""
    for i in range(n):
        a = 2 * math.pi * i / n; x, y = 0.2 * math.sin(a), -0.17 * math.cos(a)
        with placed((x, y, z), (0.2, 0, a)):
            box((0, 0, -l), (0.05, 0.012, l), m, bevel=0.004); box((0, -0.004, -l), (0.052, 0.014, 0.05), tip, bevel=0.004)


def helmet(at, m, plume, trim, grille=True, crest='fin'):
    """a dome with a wide brim; closed by a grille, or open with cheek guards; a crest of horsehair or a tall fin"""
    with placed(at):
        loft(smooth([(0, 0.01, -0.03, 0.112, 0.128), (0, 0.01, 0.04, 0.116, 0.132), (0, 0.01, 0.1, 0.1, 0.115), (0, 0.01, 0.145, 0.06, 0.07), (0, 0.01, 0.16, 0.01, 0.01)], 6), m, 36)
        n = 48; P = lambda q, a: (q * 0.12 * math.sin(a), 0.01 - q * 0.137 * math.cos(a), -0.02 - 0.055 * (q - 1) * (1.2 + math.cos(2 * a)))
        sheet([[P(q, a) for a in np.linspace(0, 2 * math.pi, n)] for q in (0.95, 1.2, 1.45 if grille else 1.18)], m, 'brim').modifiers.new('t', 'SOLIDIFY').thickness = 0.01
        if grille:
            R = lambda z: (0.108 - 0.1 * max(0, -0.1 - z) , 0.128 - 0.12 * max(0, -0.1 - z))
            rows = [[(R(z)[0] * math.sin(a), 0.01 - R(z)[1] * math.cos(a), z) for a in np.linspace(-1.75, 1.75, 30)] for z in np.linspace(-0.23, -0.02, 8)]
            sheet(rows, m, 'visor').modifiers.new('t', 'SOLIDIFY').thickness = 0.012
            for z in (-0.045, -0.075, -0.105):  # holes to see and breathe through
                for i in range(9):
                    a = -0.62 + 0.155 * i; ball((R(z)[0] * 1.02 * math.sin(a), 0.01 - R(z)[1] * 1.03 * math.cos(a), z), 0.0095, plain((0.004, 0.003, 0.003), 1))
            pipe([(0, 0.006 - R(z)[1] * 1.02, z) for z in np.linspace(-0.22, -0.02, 6)], 0.009, trim); pipe([(R(-0.13)[0] * 1.03 * math.sin(a), 0.01 - R(-0.13)[1] * 1.03 * math.cos(a), -0.13) for a in np.linspace(-1.6, 1.6, 20)], 0.007, trim)
        else:
            for k in (-1, 1):
                loft(smooth([(k * 0.1, -0.03, -0.02, 0.012, 0.045), (k * 0.098, -0.05, -0.09, 0.012, 0.045), (k * 0.075, -0.08, -0.15, 0.01, 0.03)], 4), m, 14)
        # the crest runs from the brow to the neck
        a = np.linspace(-0.95 if crest == 'fin' else -0.75, 2.0, 26); f = lambda q, t: (0, 0.01 + q * math.sin(t), q * math.cos(t) + 0.01)
        pipe([f(0.155, t) for t in a], 0.012, m)
        rows = [[f(q + (0.05 * math.cos(t * 0.9) if q > 0.2 else 0), t) for t in a] for q in ((0.155, 0.2, 0.25) if crest == 'fin' else (0.155, 0.19, 0.225))]
        o = sheet(rows, plume, 'crest'); o.modifiers.new('t', 'SOLIDIFY').thickness = 0.034; o.modifiers['t'].offset = 0
        for t in a[::1]:
            q = 0.25 if crest == 'fin' else 0.225; p, w = f(0.16, t), f(q + 0.05 * math.cos(t * 0.9), t); [pipe([(x, *p[1:]), (x, *w[1:])], 0.0042, plume) for x in (-0.018, 0.018)]
        for k in (-1, 1):
            ball((k * 0.108, -0.03, 0.045), 0.017, trim); ring((0, 0.01, -0.012), 0.123, 0.007, trim) if k > 0 else None


def head(m, hair, at):
    """a plain face under an open helmet or a wreath; seen from a few steps away"""
    with placed(at):
        def flesh():
            loft(smooth([(0, -0.03, -0.14, 0.035, 0.04), (0, -0.025, -0.1, 0.066, 0.075), (0, -0.01, -0.04, 0.083, 0.094), (0, 0, 0.03, 0.09, 0.104), (0, 0.008, 0.09, 0.076, 0.09), (0, 0.01, 0.125, 0.02, 0.02)], 6), m, 32)
            loft(smooth([(0, -0.094, 0.022, 0.01, 0.012), (0, -0.112, -0.01, 0.012, 0.014), (0, -0.12, -0.03, 0.015, 0.013), (0, -0.1, -0.043, 0.01, 0.008)], 5), m, 14)
            for k in (-1, 1):
                loft(smooth([(k * 0.008, -0.097, 0.034, 0.009, 0.009), (k * 0.04, -0.093, 0.04, 0.009, 0.01), (k * 0.068, -0.07, 0.03, 0.006, 0.008)], 4), m, 10); ball((k * 0.043, -0.062, -0.025), 0.03, m, 0.8); ball((k * 0.088, 0.01, -0.005), 0.02, m, 1.4)
            for z, w in ((-0.066, 0.026), (-0.08, 0.022)):
                loft(smooth([(-w, -0.083, z, 0.004, 0.005), (0, -0.098, z, 0.006, 0.007), (w, -0.083, z, 0.004, 0.005)], 4), m, 10)
        fuse(flesh, m, 0.0038, 8)
        for k in (-1, 1):
            c = (k * 0.035, -0.083, 0.012); ball(c, 0.0145, plain((0.75, 0.7, 0.62), 0.3)); ball((c[0], c[1] - 0.0105, c[2]), 0.0068, plain((0.06, 0.03, 0.015), 0.2)); pipe(smooth([(k * 0.014, -0.103, 0.045), (k * 0.04, -0.1, 0.053), (k * 0.066, -0.078, 0.044)], 4), 0.0055, hair)
        if hair:
            for i in range(90):  # short curls
                a, b = i * 2.399, 0.1 + 1.45 * ((i + 0.5) / 90) ** 0.6; x, y, z = 0.088 * math.sin(b) * math.cos(a), 0.012 + 0.1 * math.sin(b) * math.sin(a), 0.03 + 0.098 * math.cos(b)
                if y > -0.07 or z > 0.075:
                    ball((x, y, z), 0.017, hair, 0.9)


def scutum(at, turn, m, trim, boss, tilt=(0, 0), h=1.12, w=0.62):
    """the tall curved shield"""
    with placed(at, (*tilt, turn)):
        P = lambda u, v: (0.37 * math.sin(u * 0.95), 0.27 - 0.37 * math.cos(u * 0.95), v)
        sheet([[P(u, v) for u in np.linspace(-1, 1, 17)] for v in np.linspace(0, h, 9)], m, 'scutum').modifiers.new('t', 'SOLIDIFY').thickness = 0.022
        rim = [P(u, 0) for u in np.linspace(-1, 1, 14)] + [P(1, h * v) for v in (0.25, 0.5, 0.75)] + [P(u, h) for u in np.linspace(1, -1, 14)] + [P(-1, h * v) for v in (0.75, 0.5, 0.25)] + [P(-1, 0)]; pipe(rim, 0.013, boss)
        ball((0, -0.115, h / 2), 0.085, boss, 1.0); f = lambda u, v: (P(u, 0)[0], P(u, 0)[1] - 0.016, h / 2 + v)
        for k in (-1, 1):
            for l in (-1, 1):  # wings and bolts of lightning, as painted on every shield
                pipe([f(k * 0.18, l * 0.1), f(k * 0.42, l * 0.2), f(k * 0.36, l * 0.24), f(k * 0.62, l * 0.4), f(k * 0.8, l * 0.44)], 0.012, trim)
                pipe(smooth([f(k * 0.25, l * 0.03), f(k * 0.55, l * 0.07), f(k * 0.86, l * 0.2)], 4), 0.011, trim)
            pipe([f(0, k * 0.12), f(0, k * 0.46)], 0.012, trim)


def bands(a, b, r0, r1, m, n=8):
    """an arm guard of plates that lap over each other"""
    a, b = V(a), V(b); rot = tuple((b - a).normalized().to_track_quat('Z', 'Y').to_euler())
    for i in range(n):
        u = (i + 0.5) / n; tube(tuple(a.lerp(b, (i + 0.0) / n)), r0 + (r1 - r0) * u + 0.008, (b - a).length / n * 1.25, m, top=r0 + (r1 - r0) * u - 0.002, rot=rot, n=24)


def greave(x, y, m, trim):
    loft(smooth([(x, y - 0.012, 0.13, 0.05, 0.056), (x * 0.97, y * 0.85 - 0.015, 0.25, 0.066, 0.072), (x * 0.9, y * 0.68 - 0.035, 0.38, 0.073, 0.08), (x * 0.85, y * 0.52 - 0.06, 0.52, 0.066, 0.072)], 5), m, 24); ring((x * 0.85, y * 0.52 - 0.06, 0.52), 0.068, 0.009, trim); ring((x, y - 0.012, 0.14), 0.053, 0.008, trim)


def murmillo(w):
    """the heavy one: closed helmet with a red crest, tall shield, short sword"""
    m, feet = w['skin'][0], (((-0.2, 0.16), -0.5), ((0.16, -0.2), 0.12)); sword, shield = (V((-0.23, 0.01, 1.42)), V((-0.42, 0.06, 1.17)), V((-0.42, -0.2, 1.08))), (V((0.23, 0, 1.42)), V((0.36, -0.08, 1.16)), V((0.24, -0.3, 1.08)))
    body(m, (sword, shield), feet); sandals(feet, w['leather']); greave(0.16, -0.2, w['bronze'], w['gold']); skirt(w['red'], w['linen'], 0.97, 0.36, w['bronze'])
    bands(sword[1], sword[2], 0.056, 0.042, w['steel'], 6); bands(sword[0] + V((0, 0, 0.03)), sword[1], 0.085, 0.062, w['steel'], 7)
    fist(sword[2] + V((0, -0.075, 0)), (0.12, -0.55, 0.8), sword[2], (1, 0, 0), m, s=0.43); g, d = sword[2] + V((0, -0.075, 0)), V((0.12, -0.55, 0.8)).normalized()
    pipe([tuple(g - d * 0.09), tuple(g + d * 0.08)], 0.016, w['wood']); ball(tuple(g - d * 0.11), 0.028, w['gold']); ball(tuple(g + d * 0.085), 0.034, w['wood'], 0.6); loft([(*(g + d * u), a, 0.008) for u, a in ((0.1, 0.03), (0.2, 0.026), (0.42, 0.032), (0.55, 0.018), (0.62, 0.002))], w['steel'], 12, flat=0.0)
    scutum((0.27, -0.43, 0.32), 0.18, w['red'], w['gold'], w['bronze']); helmet((0, -0.02, 1.76), w['bronze'], w['red'], w['gold'])


def retiarius(w):
    """the quick one: a net in one hand, a trident in the other, a high guard on his shoulder; dark hair in a band"""
    m, feet = w['skin'][1], (((-0.17, -0.14), -0.1), ((0.2, 0.12), 0.5)); spear, net = (V((-0.23, 0, 1.42)), V((-0.4, -0.02, 1.2)), V((-0.42, -0.2, 1.33))), (V((0.23, 0, 1.42)), V((0.38, 0.05, 1.18)), V((0.45, -0.12, 0.98)))
    body(m, (spear, net), feet); sandals(feet, w['leather']); skirt(w['blue'], w['gold'], 0.97, 0.34, w['leather']); head(m, plain((0.018, 0.013, 0.01), 0.8), (0, -0.015, 1.72)); ring((0, -0.005, 1.775), 0.099, 0.009, w['red'])
    bands(net[0] + V((0, 0, 0.03)), net[1], 0.085, 0.062, w['bronze'], 7); bands(net[1], net[2], 0.057, 0.042, w['bronze'], 6)
    sheet([[(0.17 + 0.12 * u + 0.02 * math.sin(v * 3), -0.12 + 0.24 * v, 1.44 + 0.2 * u - 0.1 * (2 * v - 1) ** 2) for v in np.linspace(0, 1, 12)] for u in np.linspace(0, 1, 7)], w['bronze'], 'guard').modifiers.new('t', 'SOLIDIFY').thickness = 0.012
    g = spear[2] + V((0, -0.075, 0.01)); d = V((0.03, -0.05, 1)).normalized(); fist(g, tuple(d), spear[2], (1, 0, 0), m, s=0.43); foot, top_ = g - d * (g.z - 0.02), g + d * 0.72; pipe([tuple(foot), tuple(top_)], 0.016, w['wood'])
    for k in (-1, 0, 1):
        p = [top_, top_ + V((k * 0.1, 0, 0.03)), top_ + V((k * 0.115, 0, 0.12)), top_ + V((k * 0.1, 0, 0.33 + 0.05 * (k == 0)))]; pipe([tuple(q) for q in (smooth([tuple(q) for q in p], 4) if k else p[:1] + p[3:])], 0.011, w['steel']); tube(tuple(p[3]), 0.021, 0.075, w['steel'], top=0.001, n=8)
    ring(tuple(top_ - d * 0.02), 0.022, 0.01, w['gold'])
    g = net[2] + V((0.01, -0.06, -0.02)); fist(g, (0, 0.2, 1), net[2], (-1, 0, 0), m, s=0.43); rope = w['linen']
    for i in range(15):  # the net hangs in a bundle and trails on the sand
        a = i * 0.42 + 0.2; q = 0.07 + 0.012 * (i % 4); pipe(smooth([tuple(g), (g.x + q * math.cos(a), g.y + q * math.sin(a), g.z - 0.25), (g.x + 1.5 * q * math.cos(a + 0.3), g.y + 1.5 * q * math.sin(a + 0.3), g.z - 0.55), (g.x + 1.9 * q * math.cos(a + 0.5), g.y + 1.9 * q * math.sin(a + 0.5), 0.16), (g.x + (0.2 + 0.03 * (i % 5)) * math.cos(a + 0.6), g.y + (0.2 + 0.03 * (i % 5)) * math.sin(a + 0.6), 0.02)], 4), 0.006, rope)
    for j in range(9):
        z = g.z - 0.12 - 0.095 * j; q = 0.07 + 0.012 * j; pipe([(g.x + (q + 0.012 * math.sin(7 * a + j)) * math.cos(a), g.y + (q + 0.012 * math.sin(7 * a + j)) * math.sin(a), z + 0.02 * math.sin(7 * a + 2 * j)) for a in np.linspace(0, 2 * math.pi, 44)], 0.005, rope)
    for i in range(8):
        a = i * 0.785; ball((g.x + 0.25 * math.cos(a), g.y + 0.25 * math.sin(a), 0.025), 0.022, w['dark'])


def guard(w, spear=-1):
    """one of the emperor's own: red tunic, a breastplate of bronze, a cloak, a spear and an oval shield"""
    m, feet = w['skin'][2], (((-0.12, 0.0), -0.3), ((0.12, 0.0), 0.3)); arm = (V((spear * 0.23, 0, 1.42)), V((spear * 0.36, 0.02, 1.17)), V((spear * 0.38, -0.2, 1.2))); rest = (V((-spear * 0.23, 0, 1.42)), V((-spear * 0.33, 0.02, 1.15)), V((-spear * 0.27, -0.16, 0.96)))
    body(m, (arm, rest), feet); sandals(feet, w['leather']); skirt(w['red'], w['gold'], 0.97, 0.44, None); straps(w['leather'], w['gold'])
    loft(smooth([(0, 0.0, 0.94, 0.175, 0.135), (0, -0.01, 1.08, 0.163, 0.122), (0, -0.015, 1.25, 0.197, 0.145), (0, -0.005, 1.38, 0.21, 0.138), (0, 0.005, 1.47, 0.165, 0.11), (0, 0.0, 1.505, 0.09, 0.085)], 6), w['bronze'], 40)
    for k in (-1, 1):
        ball((k * 0.083, -0.092, 1.332), 0.1, w['bronze'], 0.78); pipe(smooth([(k * 0.12, 0.06, 1.485), (k * 0.125, -0.06, 1.47), (k * 0.1, -0.13, 1.4)], 4), 0.02, w['gold']); [ball((k * 0.036, -0.112 - 0.004 * j, 1.05 + 0.07 * j), 0.036, w['bronze'], 0.85) for j in range(3)]
        for j in range(3):  # sleeves of the tunic, in strips
            tube((k * (0.245 + 0.03 * j), 0, 1.33 - 0.03 * j), 0.082 - 0.006 * j, 0.09, w['red'], top=0.075 - 0.006 * j, rot=(0, k * 0.5, 0), n=20)
    ring((0, -0.005, 1.0), 0.172, 0.014, w['gold']); ball((0, -0.155, 1.27), 0.03, w['gold']); rows = [[(0.21 * math.sin(a) * (1 + 0.35 * v) + 0.012 * v * math.sin(a * 13), 0.1 + 0.05 * math.cos(a) + 0.12 * v + 0.022 * v * math.cos(a * 13), 1.47 - 1.22 * v) for a in np.linspace(-1.35, 1.35, 60)] for v in np.linspace(0, 1, 16)]
    sheet(rows, w['red'], 'cloak').modifiers.new('t', 'SOLIDIFY').thickness = 0.01; [ball((k * 0.175, -0.03, 1.47), 0.028, w['gold']) for k in (-1, 1)]
    head(m, plain((0.05, 0.03, 0.015), 0.8), (0, -0.015, 1.71)); helmet((0, -0.005, 1.765), w['bronze'], w['red'], w['gold'], False, 'hair')
    g = arm[2] + V((0, -0.075, 0)); fist(g, (0, 0, 1), arm[2], (-spear, 0, 0), m, s=0.43); pipe([(g.x, g.y, 0.01), (g.x, g.y, 2.3)], 0.015, w['wood']); loft([(g.x, g.y, 2.28, 0.018, 0.018), (g.x, g.y, 2.36, 0.034, 0.01), (g.x, g.y, 2.44, 0.026, 0.008), (g.x, g.y, 2.58, 0.001, 0.001)], w['steel'], 12); ring((g.x, g.y, 2.28), 0.02, 0.01, w['gold'])
    with placed((-spear * 0.3, -0.27, 0.92), (-0.08, 0, -spear * 0.25)):
        loft([(0, 0.045, 0, 0.25, 0.42), (0, 0.02, 0, 0.25, 0.42), (0, -0.02, 0, 0.2, 0.36), (0, -0.045, 0, 0.1, 0.2)], w['purple'], 44); pipe([(0.25 * math.cos(a), 0.03, 0.42 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 50)], 0.013, w['gold']); ball((0, -0.045, 0), 0.06, w['gold'])
        for i in range(8):
            a = i * math.pi / 4 + 0.39; pipe([(0.08 * math.cos(a), -0.05, 0.12 * math.sin(a)), (0.15 * math.cos(a), -0.036, 0.26 * math.sin(a))], 0.009, w['gold'])


def emperor(w):
    """he sits: seat at z = 0.5, a white tunic, a toga of purple with a border of gold, a wreath, one arm on the rest and one thumb still undecided"""
    m = w['skin'][2]; arms = ((V((-0.22, 0.03, 1.06)), V((-0.4, -0.04, 0.85)), V((-0.42, -0.3, 0.86))), (V((0.22, 0.03, 1.06)), V((0.38, -0.1, 0.92)), V((0.3, -0.36, 1.08))))
    def flesh():
        for sh, el, wr in arms:
            limb([(sh, 0.062), (el, 0.044)], m); limb([(el, 0.044), (wr, 0.03)], m)
        limb([(V((0, 0.02, 1.08)), 0.062), (V((0, 0.0, 1.28)), 0.056)], m)
        for k in (-1, 1):
            limb([(V((k * 0.13, -0.5, 0.3)), 0.045), (V((k * 0.13, -0.5, 0.06)), 0.036)], m); loft([(k * 0.13, -0.47, 0.04, 0.036, 0.04), (k * 0.14, -0.6, 0.035, 0.045, 0.03), (k * 0.145, -0.68, 0.02, 0.03, 0.018)], m, 14)
    fuse(flesh, m, 0.011, 5); [fist(wr + (wr - el).normalized() * 0.075, (k, 0.1, 0.15) if k > 0 else (1, 0, 0), wr, (0, 0, -1), m, s=0.42) for k, (sh, el, wr) in zip((-1, 1), arms)]; g = arms[1][2] + (arms[1][2] - arms[1][1]).normalized() * 0.075; pipe([tuple(g - V((0.11, 0.011, 0.016))), tuple(g + V((0.13, 0.013, 0.02)))], 0.016, w['linen'])
    def robe():
        loft(smooth([(0, 0.06, 0.48, 0.2, 0.17), (0, 0.04, 0.7, 0.17, 0.13), (0, 0.03, 0.92, 0.19, 0.13), (0, 0.03, 1.07, 0.18, 0.1), (0, 0.02, 1.14, 0.07, 0.07)], 5), w['linen'], 36)
        for k in (-1, 1):
            loft(smooth([(k * 0.1, 0.05, 0.56, 0.13, 0.12), (k * 0.13, -0.24, 0.58, 0.125, 0.11), (k * 0.14, -0.46, 0.54, 0.12, 0.12), (k * 0.14, -0.5, 0.36, 0.115, 0.1), (k * 0.14, -0.5, 0.16, 0.125, 0.11)], 6), w['linen'], 26)
            loft(smooth([(*arms[(k + 1) // 2][0], 0.09, 0.09), (*arms[(k + 1) // 2][0].lerp(arms[(k + 1) // 2][1], 0.75), 0.082, 0.082)], 4), w['linen'], 20)
    fuse(robe, w['linen'], 0.014, 4, None)
    for i in range(9):  # the toga: a sash of heavy folds from the hip over the shoulder, its end over the lap
        o = 0.022 * i; pipe(smooth([(-0.2, 0.1, 0.62 + o), (-0.2, -0.05, 0.7 + o), (-0.08, -0.14 - 0.004 * i, 0.82 + o), (0.08, -0.125, 0.97 + o * 0.9), (0.19, -0.03, 1.1 + o * 0.35), (0.2, 0.1, 1.06 + o * 0.3)], 5), 0.024, w['purple'])
    n = 34; rows = [[(-0.3 + 0.6 * u, 0.02 - 0.68 * min(1, v * 1.6) ** 0.9 - 0.012 * math.sin(u * 40) * (v > 0.6), 0.735 - 0.025 * math.cos(u * 12.57) - 0.52 * max(0, v - 0.6) / 0.4 + 0.013 * math.sin(u * 40) * (v < 0.7) - 0.1 * abs(2 * u - 1) ** 3 - 0.05 * max(0, v - 0.45) ** 0.5) for u in np.linspace(0, 1, n)] for v in np.linspace(0, 1, 18)]
    sheet(rows, w['purple'], 'toga').modifiers.new('t', 'SOLIDIFY').thickness = 0.014; pipe([(p[0], p[1] - 0.012, p[2]) for p in rows[-1]], 0.014, w['gold']); head(m, plain((0.2, 0.17, 0.14), 0.8), (0, 0.0, 1.38))
    for k in (-1, 1):
        for i in range(8):  # laurel of gold
            a = k * (0.25 + 0.33 * i); f = lambda t, q, z: (0.1 * q * math.sin(t), 0.012 - 0.114 * q * math.cos(t), 1.425 + 0.008 * i + z)
            for up in (0.022, -0.012):  # each pair lies along his hair and points to the brow
                loft([(*f(a, 1.0, 0), 0.003, 0.003), (*f(a - k * 0.17, 1.1, up * 0.7), 0.006, 0.014), (*f(a - k * 0.36, 1.13, up), 0.001, 0.001)], w['gold'], 8)
    pipe([(0.1 * math.sin(a), 0.012 - 0.114 * math.cos(a), 1.44) for a in np.linspace(0.25, 6.03, 40)], 0.005, w['gold'])


if __name__ == '__main__' and len(sys.argv) > 1:
    reset(cam=(0.75, -3.6, 1.75), look=(0, 0, 0.98), lens=58); world((0.3, 0.28, 0.3), 0.7)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.5, 0.36, 0.22), 1)); all_ = dict(murmillo=murmillo, retiarius=retiarius, guard=guard, emperor=emperor); all_[sys.argv[2]](stuff())
    if sys.argv[2] == 'emperor':
        box((0, 0.1, 0), (0.8, 0.6, 0.5), plain((0.8, 0.5, 0.15), 0.3, 1))
    lamp((-3, -3, 4.5), 420, (1, 0.72, 0.45), 'steady', 0.6, 'AREA', to=(0, 0, 1)); lamp((2.4, 2.2, 3), 160, (0.7, 0.8, 1), 'steady', 0.6, 'AREA', to=(0, 0, 1.2))
    from PIL import Image
    a = _shoot('/tmp/roman.exr', 520, 760, 10)
    Image.fromarray((tone(a * 1.2) * 255).astype(np.uint8)).save(sys.argv[1])
