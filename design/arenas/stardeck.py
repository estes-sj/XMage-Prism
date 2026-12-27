"""The observation deck of a survey ship of our own making: a horseshoe of ribs around a tall window, a banded world with rings outside, a map of light, planters, brass and teal."""
import random
from kit import *
from kit import _done, _solid, bmesh
reset()
world((0.05, 0.07, 0.11), 0.55)
r = random.Random(71)
hull, deck = plain((0.2, 0.23, 0.27), 0.42, 0.55), tex('metal_plate', 0.28, (0.62, 0.7, 0.8), rough=0.42, metal=0.15, bump=0.6)
pale, dark = plain((0.62, 0.6, 0.55), 0.45, 0.1), plain((0.035, 0.045, 0.06), 0.35, 0.6)
brass, seat = plain((0.78, 0.5, 0.24), 0.28, 1), plain((0.3, 0.1, 0.045), 0.7)
TEAL, AMBER = (0.12, 0.85, 0.8), (1, 0.55, 0.18)
teal, amber = plain((0, 0, 0), 1, glow=TEAL, k=1.3), plain((0, 0, 0), 1, glow=AMBER, k=1.5)
C = -0.4  # the middle of the deck
at = lambda q, a, z=0.0: (q * math.cos(a), C + q * math.sin(a), z)
# ---- outside: far clouds of gas, stars, a world with bands and rings, two moons
box((0, 46, -60), (240, 0.2, 130), sky([(0.4, (0.0015, 0.002, 0.007)), (0.54, (0.006, 0.014, 0.035)), (0.66, (0.02, 0.07, 0.1)), (0.8, (0.2, 0.12, 0.09))], 0.045, 1.4, (1, 1, 1.4)), bevel=0)
for i in range(520):
    k = r.random() ** 4; ball((r.uniform(-60, 60), 45, r.uniform(-24, 40)), 0.02 + 0.075 * k, plain((0, 0, 0), 1, glow=r.choice([(0.8, 0.9, 1), (1, 0.86, 0.7)]), k=round(1.5 + 5 * k)))
P = (-10.5, 40, 6.5)
ball(P, 8.2, sky([(0.34, (0.01, 0.03, 0.045)), (0.46, (0.05, 0.2, 0.23)), (0.57, (0.3, 0.42, 0.36)), (0.7, (0.8, 0.56, 0.32))], 0.16, 0.6, (0.3, 0.3, 2.8), ('X', -10, -19, (0.002, 0.004, 0.008))))
for q, k in ((10.4, 0.5), (10.9, 0.25), (11.5, 0.6), (12.1, 0.35), (12.6, 0.14)):
    ring(P, q, 0.13, plain((0, 0, 0), 1, glow=(0.75, 0.6, 0.45), k=k), rot=(1.2, 0.42, 0))
ball((13, 41, 12), 1.5, sky([(0.4, (0.05, 0.05, 0.06)), (0.65, (0.4, 0.38, 0.36))], 0.9, 0.4, haze=('X', 13, 11.2, (0.002, 0.003, 0.006)))); ball((17.5, 42, 3.5), 0.7, sky([(0.4, (0.09, 0.03, 0.02)), (0.65, (0.5, 0.24, 0.14))], 1.6, 0.4))
# ---- the floor: plates, a bow of glass on each side, three brass circles and a star chart let into it
def sector(q0, q1, a0, a1, h, mat, z=0.0, group=None):
    """a piece of a round floor between two circles and two angles, its top at `z`"""
    n = max(2, round((a1 - a0) * 16)); A = np.linspace(a0, a1, n + 1)
    def make(b):
        v = [[b.verts.new(at(q, a, z - d)) for q, d in ((q0, 0), (q1, 0), (q1, h), (q0, h))] for a in A]
        for i in range(n):
            for k in range(4):
                b.faces.new((v[i][k], v[i][(k + 1) % 4], v[i + 1][(k + 1) % 4], v[i + 1][k]))
        b.faces.new(v[0][::-1]); b.faces.new(v[-1]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    _solid(make, (0, 0, 0)); return _done(mat, group)
G0, G1, GA, GB = 4.85, 6.7, -0.6, 0.93  # the glass: from and to, in circles and in angles
PANES = [(GA, GB), (math.pi - GB, math.pi - GA)]
tube((0, C, -0.5), G0, 0.5, deck, n=96); sector(G1, 10.8, 0, 2 * math.pi, 0.5, deck)
sector(G0, G1, GB, math.pi - GB, 0.5, deck); sector(G0, G1, math.pi - GA, 2 * math.pi + GA, 0.5, deck)
for a0, a1 in PANES:
    for q in (G0, G1):
        pipe([at(q, a, 0.012) for a in np.linspace(a0, a1, 40)], 0.045, brass); pipe([at(q + (0.05 if q == G0 else -0.05), a, -0.42) for a in np.linspace(a0, a1, 40)], 0.03, teal, 'live')
    pipe([at(5.8, a, 0.0) for a in np.linspace(a0, a1, 40)], 0.022, brass)
    for i in range(7):
        a = a0 + (a1 - a0) * i / 6; pipe([at(G0, a, 0.006), at(G1, a, 0.006)], 0.045 if i in (0, 6) else 0.028, brass)
if not WHOLE:  # what the glass shows below; in 3D the page draws it
    box((0, 0, -40), (160, 160, 0.2), sky([(0.4, (0.0015, 0.002, 0.007)), (0.54, (0.006, 0.016, 0.035)), (0.66, (0.015, 0.075, 0.1)), (0.82, (0.16, 0.1, 0.08))], 0.05, 1.4), bevel=0)
    for i in range(420):
        k = r.random() ** 4; ball((r.uniform(-40, 40), r.uniform(-30, 45), -38), 0.03 + 0.09 * k, plain((0, 0, 0), 1, glow=r.choice([(0.8, 0.9, 1), (1, 0.86, 0.7)]), k=round(1.5 + 5 * k)))
for q, w in ((3.7, 0.05), (3.5, 0.018), (7.9, 0.04)):
    ring((0, C, 0), q, w, brass)
for i in range(72):
    a = i * math.pi / 36; pipe([at(3.7, a), at(3.95 if i % 6 else 4.25, a)], 0.013, brass)
spots = [at(r.uniform(0.5, 3.1), i * 0.785 + r.uniform(-0.25, 0.25)) for i in range(8)]
for a, b in zip(spots, spots[1:]):
    pipe([a, b], 0.011, brass)
for p in spots:
    ball(p, 0.07, teal, 0.3, 'live'); ring(p, 0.13, 0.012, brass)
for i in range(24):  # small lights along the edge of the walkway
    a = i * math.pi / 12 + 0.13; x, y, z = at(8.15, a); box((x, y, 0), (0.05, 0.42, 0.018), teal if i % 3 else amber, turn=a, bevel=0.005, group='steady')
# ---- the ribs: bent like the timbers of a boat, a pale core in a dark sleeve, a line of light down each
N0, N1 = -0.32, math.pi + 0.32
angles = np.linspace(N0, N1, 9)
def rib(a, q=0.0):
    return [at(9.9 + q, a, 0.0), at(10.35 + q, a, 1.6), at(10.3 + q, a, 3.3), at(9.5 + q, a, 5.0), at(7.7 + q, a, 6.4)]
for a in angles:
    c = smooth(rib(a), 8); loft([(*p, 0.23, 0.3) for p in c], dark, 12); loft([(*p, 0.1, 0.36) for p in c], pale, 12)
    pipe(smooth(rib(a, -0.38), 8)[2:26], 0.022, teal, 'live'); tube(at(9.85, a), 0.5, 0.3, dark, top=0.42, n=10, bevel=0.03); ring(at(9.85, a, 0.31), 0.42, 0.03, brass)
for z, q in ((0.72, 10.12), (3.35, 10.3), (5.05, 9.45)):  # rails that hold them together
    for a, b in zip(angles, angles[1:]):
        pipe([at(q, a + (b - a) * u, z) for u in np.linspace(0, 1, 12)], 0.055 if z > 1 else 0.09, brass if z > 1 else dark)
if WHOLE:
    ring((0, C, 6.45), 7.7, 0.16, dark); ring((0, C, 6.3), 7.55, 0.03, amber, group='live')
else:  # the front half of the hoop would hang between the picture's camera and the table
    pipe([at(7.7, u, 6.45) for u in np.linspace(0.35, math.pi - 0.35, 50)], 0.16, dark); pipe([at(7.55, u, 6.3) for u in np.linspace(0.35, math.pi - 0.35, 50)], 0.03, amber, 'live')
# a low wall under the window
for a, b in zip(angles, angles[1:]):
    m, l = (a + b) / 2, 2 * 10.1 * math.sin((b - a) / 2); x, y, z = at(10.05 * math.cos((b - a) / 2), m); box((x, y, 0), (0.22, l, 0.7), hull, turn=m, bevel=0.03)
    for k in (-0.28, 0, 0.28):
        X, Y, _ = at(9.85 * math.cos((b - a) / 2), m); box((X - k * l * math.sin(m), Y + k * l * math.cos(m), 0.24), (0.05, l * 0.2, 0.2), dark, turn=m, bevel=0.01)


def screen_(p, turn, w, h, tip, kind):
    """a sheet of dark glass in a brass frame, with what an instrument draws on it"""
    with placed(p, (tip, 0, turn)):
        box((0, 0, 0), (w, 0.05, h), dark, bevel=0.02); pipe([(-w / 2, -0.02, 0), (w / 2, -0.02, 0), (w / 2, -0.02, h), (-w / 2, -0.02, h), (-w / 2, -0.02, 0)], 0.014, brass)
        if kind == 0:  # a wave
            pipe([(-w * 0.42 + w * 0.84 * i / 40, -0.035, h * (0.5 + 0.26 * math.sin(i * 0.5) * math.exp(-((i - 20) / 13) ** 2))) for i in range(41)], 0.008, teal, 'live')
        elif kind == 1:  # columns
            for i in range(9):
                g = h * r.uniform(0.15, 0.7); box((-w * 0.38 + i * w * 0.095, -0.03, h * 0.12), (w * 0.05, 0.012, g), teal if i % 4 else amber, bevel=0, group='live')
        else:  # orbits
            for q in (0.16, 0.27, 0.38):
                ring((0, -0.035, h / 2), h * q, 0.006, teal, rot=(math.pi / 2, 0, 0), group='live')
            ball((0, -0.035, h / 2), h * 0.07, amber, 1, 'live'); ball((h * 0.27, -0.035, h / 2), h * 0.035, teal, 1, 'live')


def chair(p, turn):
    with placed(p, (0, 0, turn)):
        tube((0, 0, 0), 0.3, 0.05, brass, n=24); tube((0, 0, 0.05), 0.07, 0.38, dark, n=16)
        loft([(0, -0.32, 0.5, 0.3, 0.05), (0, -0.1, 0.46, 0.34, 0.08), (0, 0.2, 0.48, 0.33, 0.09), (0, 0.36, 0.7, 0.31, 0.08), (0, 0.42, 1.05, 0.28, 0.06), (0, 0.42, 1.25, 0.2, 0.05)], seat, 18, flat=0.0)
        for k in (-1, 1):
            pipe([(k * 0.36, 0.25, 0.5), (k * 0.4, 0.1, 0.72), (k * 0.4, -0.22, 0.72)], 0.03, brass)


# ---- desks in a bow on both sides, each its own shape of instrument
for k in (-1, 1):
    for i, a in enumerate((0.05, 0.46, 0.87)):
        t = a if k > 0 else math.pi - a; x, y, _ = at(8.75, t)
        with placed((x, y, 0), (0, 0, t - math.pi / 2)):
            loft([(-1.05, 0.15, 0.4, 0.28, 0.4), (-0.5, 0.0, 0.4, 0.36, 0.4), (0.5, 0.0, 0.4, 0.36, 0.4), (1.05, 0.15, 0.4, 0.28, 0.4)], hull, 16); box((0, -0.05, 0.78), (2.1, 0.72, 0.06), pale, tilt=(0.14, 0), bevel=0.03)
            for j in range(16):  # keys and dials
                X, Y = -0.85 + (j % 8) * 0.24, -0.24 + 0.17 * (j // 8); (box((X, Y, 0.835 + 0.14 * (Y + 0.05)), (0.13, 0.08, 0.03), r.choice((teal, amber, dark, dark)), bevel=0.008, group='live') if j % 5 else tube((X, Y, 0.83), 0.055, 0.05, brass, n=16))
        for j, d in enumerate((-0.55, 0.55)):
            X, Y = x - d * math.sin(t) + 0.25 * math.cos(t), y + d * math.cos(t) + 0.25 * math.sin(t); screen_((X, Y, 1.0), t - math.pi / 2, 0.95, 0.62, -0.2, (i + j + (k > 0)) % 3)
        x, y, _ = at(7.45, t); chair((x, y, 0), t - math.pi / 2 + math.pi) if i != 1 else None
        x, y, _ = at(8.4, t); lamp((x, y, 1.7), 26, TEAL if i % 2 else AMBER, 'live', 0.3)
# ---- the map of light: a table with brass claws, a small sun and its worlds turning over it
M = (0, 6.0)
tube((*M, 0), 1.25, 0.12, dark, n=48, bevel=0.03); tube((*M, 0.12), 0.45, 0.6, hull, top=0.7, n=24); tube((*M, 0.72), 1.15, 0.12, pale, n=48, bevel=0.03); ring((*M, 0.85), 1.1, 0.04, brass); ring((*M, 0.86), 0.92, 0.02, teal, group='live')
for i in range(5):
    a = i * 1.2566 + 0.3; f = lambda q, z: (M[0] + q * math.cos(a), M[1] + q * math.sin(a), z); pipe([f(0.5, 0.1), f(1.15, 0.35), f(1.1, 0.75)], 0.045, brass)
O = (*M, 1.95)
ball(O, 0.2, plain((0, 0, 0), 1, glow=(1, 0.7, 0.35), k=3), 1, 'live')
for i, (q, tx, ty, v) in enumerate(((0.45, 0.25, 0.1, 0.62), (0.72, -0.2, 0.22, -0.4), (0.98, 0.14, -0.3, 0.27))):
    ring(O, q, 0.009, teal, rot=(tx, ty, 0), group='live')
    m = Vector((math.sin(ty) * math.cos(tx), -math.sin(tx), math.cos(tx) * math.cos(ty))); u = m.cross(Vector((0, 1, 0))).normalized(); a = 1.9 * i; p = Vector(O) + (u * math.cos(a) + m.cross(u) * math.sin(a)) * q; b = 0.055 + 0.02 * i
    ball(tuple(p), b, amber if i == 1 else teal, 1, 'live')
    if WHOLE:
        mark('turn', O, tuple(Vector(O) + m), tuple(p), tuple(p + Vector((0, 0, b * 1.3))), speed=v, thing=1)
lamp(O, 60, (1, 0.72, 0.42), 'live', 0.25); lamp((0, 6.0, 1.0), 25, TEAL, 'live', 0.6)
# ---- green things on board, so far from home
for k in (-1, 1):
    x, y, _ = at(9.0, math.pi / 2 - k * 0.42); tube((x, y, 0), 0.62, 0.55, pale, top=0.72, n=32, bevel=0.03); ring((x, y, 0.55), 0.7, 0.04, brass); tube((x, y, 0.5), 0.62, 0.03, plain((0.05, 0.035, 0.02), 1), n=24)
    model('pachira_aquatica_01', (x, y, 0.5), k, height=2.3); lamp((x, y - 0.7, 2.9), 20, (0.8, 1, 0.75), 'steady', 0.3)
    x, y, _ = at(8.7, -0.62 if k > 0 else math.pi + 0.62); tube((x, y, 0), 0.5, 0.45, pale, top=0.6, n=32, bevel=0.03); tube((x, y, 0.44), 0.53, 0.03, plain((0.05, 0.035, 0.02), 1), n=32); [model('fern_02', (x + 0.2 * math.cos(b), y + 0.2 * math.sin(b), 0.45), b, width=1.0) for b in (0.4, 2.5, 4.6)]
# ---- a telescope of brass at the window, crates of samples
with placed((-3.2, 7.4, 0), (0, 0, 0.35)):
    for a in (0.5, 2.6, 4.7):
        pipe([(0, 0, 1.25), (0.55 * math.cos(a), 0.55 * math.sin(a), 0.0)], 0.035, brass)
    ball((0, 0, 1.3), 0.11, dark)
    for u0, u1, w in ((-0.75, 0.1, 0.09), (0.1, 0.8, 0.125), (0.8, 1.3, 0.16)):
        f = lambda u: (0, u * 0.86, 1.36 + u * 0.5); loft([(*f(u0), w, w), (*f(u1), w, w)], brass if w < 0.12 or w > 0.15 else dark, 24)
for x, y, s, t in ((3.4, 7.6, 0.75, 0.3), (4.1, 7.1, 0.55, -0.2), (3.45, 7.6, 0.5, 0.7)):
    z = 0.75 if s == 0.5 else 0.0; box((x, y, z), (s, s, s), hull, turn=t, bevel=0.05); box((x, y, z + s * 0.42), (s * 1.03, s * 1.03, s * 0.12), amber if s == 0.5 else brass, turn=t, bevel=0.02)
# ---- light: a cool sun from outside, a soft fill over the table
lamp((-14, 24, 13), 1.6, (0.75, 0.88, 1), 'steady', 0.03, 'SUN', to=(0, 0, 0)); lamp((0, -3, 10), 560, (0.8, 0.88, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
for x in (-5, 5):
    lamp((x, 2, 6), 60, (1, 0.8, 0.6), 'steady', 1.5)
# ---- the walkway at both sides, seen from above: a lounge, beds of green under lamps, samples in cases, inlaid lines that lead to the window
q = random.Random(12)
rug, soft, soil = tex('quatrefoil_jacquard_fabric', 0.7, (0.1, 0.24, 0.28), rough=1), plain((0.42, 0.16, 0.07), 0.75), plain((0.05, 0.035, 0.022), 1)
glassy = plain((0.05, 0.3, 0.32), 0.08, glow=TEAL, k=0.35)
for a0, a1, qq, m in ((-0.62, 0.95, 7.0, brass), (math.pi - 0.95, math.pi + 0.62, 7.0, brass), (-0.62, 0.95, 7.2, teal), (math.pi - 0.95, math.pi + 0.62, 7.2, teal)):
    pipe([at(qq, a, 0.004) for a in np.linspace(a0, a1, 40)], 0.02, m, 'steady' if m is teal else None)
for i in range(48):  # seams of the plates, out to the wall
    a = i * math.pi / 24; any(u <= a + v <= w for u, w in PANES for v in (0, -2 * math.pi)) or pipe([at(4.7, a), at(6.8, a)], 0.011, dark); pipe([at(8.0, a), at(10.0, a)], 0.011, dark)
for w in (4.7, 9.2):
    ring((0, C, 0), w, 0.012, dark)
def robot(x, y, t):
    """a service robot that waters the plants: an egg on three wheels, one round eye, a can in its hand"""
    with placed((x, y, 0), (0, 0, t - math.pi / 2 + math.pi + 0.5)):
        for i in range(3):
            a = i * 2.094 + 0.5; X, Y = 0.3 * math.cos(a), 0.3 * math.sin(a); tube((X, Y, 0.11), 0.11, 0.07, dark, rot=(math.pi / 2, 0, a), n=24); pipe([(X, Y, 0.12), (X * 0.6, Y * 0.6, 0.3)], 0.035, brass)
        loft(smooth([(0, 0, 0.24, 0.2, 0.2), (0, 0, 0.4, 0.34, 0.32), (0, 0, 0.7, 0.36, 0.34), (0, 0, 0.98, 0.27, 0.26), (0, 0, 1.04, 0.2, 0.19)], 5), pale, 36); ring((0, 0, 0.5), 0.36, 0.022, brass); ring((0, 0, 1.05), 0.17, 0.03, dark)
        ball((0, 0, 1.24), 0.25, pale, 0.86); tube((0, -0.2, 1.25), 0.14, 0.09, dark, rot=(math.pi / 2, 0, 0), n=32); ring((0, -0.245, 1.25), 0.125, 0.014, brass, rot=(math.pi / 2, 0, 0)); ball((0, -0.225, 1.25), 0.075, teal, 1, 'live')
        pipe([(0.08, 0.04, 1.44), (0.11, 0.06, 1.68)], 0.01, brass); ball((0.11, 0.06, 1.7), 0.028, amber, 1, 'live')
        for i in range(3):
            box((-0.1 + 0.1 * i, -0.345, 0.66), (0.055, 0.03, 0.03), (teal, amber, teal)[i], bevel=0.006, group='live')
        for k_ in (-1, 1):
            ball((k_ * 0.35, 0, 0.84), 0.075, brass)
        pipe(smooth([(-0.35, 0, 0.84), (-0.52, -0.04, 0.62), (-0.44, -0.24, 0.5)], 5), 0.034, dark); pipe(smooth([(0.35, 0, 0.84), (0.54, -0.12, 0.72), (0.5, -0.36, 0.76)], 5), 0.034, dark)
        tube((0.5, -0.46, 0.62), 0.1, 0.2, brass, top=0.085, n=24); pipe([(0.5, -0.54, 0.68), (0.5, -0.76, 0.86)], 0.018, brass); ring((0.5, -0.42, 0.84), 0.07, 0.012, brass, rot=(0, math.pi / 2, 0))


for k in (-1, 1):
    # a bench in a bow round a low table, on a rug
    m = -0.2 if k > 0 else math.pi + 0.2; x, y, _ = at(9.1, m); tube((x, y, 0.0), 1.15, 0.02, rug, n=48); ring((x, y, 0.02), 1.12, 0.02, brass)
    if k < 0:
        b = [(x + 0.92 * math.cos(m + a), y + 0.92 * math.sin(m + a), 0.3, 0.26, 0.17) for a in np.linspace(-1.25, 1.25, 14)]; loft(b, soft, 14); loft([(x + 1.14 * math.cos(m + a), y + 1.14 * math.sin(m + a), 0.6, 0.09, 0.3) for a in np.linspace(-1.25, 1.25, 14)], soft, 14)
        tube((x - 0.1 * k, y, 0.02), 0.12, 0.36, dark, n=18); tube((x - 0.1 * k, y, 0.38), 0.42, 0.05, pale, n=36, bevel=0.015); ring((x - 0.1 * k, y, 0.43), 0.4, 0.014, brass); model('tea_set_01' if k > 0 else 'brass_goblets', (x - 0.1 * k, y, 0.43), 0.5, width=0.42); lamp((x - 0.3 * k, y, 1.9), 34, AMBER, 'live', 0.3)
    else:  # a small world of light, with its clouds, over a round plinth
        tube((x, y, 0.02), 0.62, 0.3, hull, top=0.5, n=40, bevel=0.03); tube((x, y, 0.32), 0.42, 0.06, dark, n=40); ring((x, y, 0.38), 0.4, 0.02, teal, group='live')
        for a in (0.5, 2.6, 4.7):
            pipe(smooth([(x + 0.55 * math.cos(a), y + 0.55 * math.sin(a), 0.2), (x + 0.92 * math.cos(a), y + 0.92 * math.sin(a), 0.75), (x + 0.86 * math.cos(a), y + 0.86 * math.sin(a), 1.25)], 5), 0.035, brass)
        ring((x, y, 1.28), 0.86, 0.03, brass); ball((x, y, 1.28), 0.6, sky([(0.38, (0.004, 0.03, 0.1)), (0.5, (0.015, 0.13, 0.26)), (0.56, (0.05, 0.17, 0.07)), (0.66, (0.16, 0.2, 0.09)), (0.76, (0.6, 0.68, 0.72))], 1.5, 1.4), 1, 'live')
        ring((x, y, 1.28), 0.98, 0.008, teal, rot=(0.4, 0.2, 0), group='live'); ball((x + 0.7, y - 0.62, 1.5), 0.07, pale); lamp((x - 0.4, y - 0.5, 1.9), 30, TEAL, 'live', 0.4)
    # beds with plants under a lamp
    for a in (-0.42, 0.27):
        t = a if k > 0 else math.pi - a; x, y, _ = at(9.45 if a < 0 else 9.75, t)
        box((x, y, 0), (0.75, 1.5, 0.45), pale, turn=t, bevel=0.05); box((x, y, 0.4), (0.6, 1.35, 0.06), soil, turn=t, bevel=0.01)
        for i in range(44):
            u, v, h = q.uniform(-0.26, 0.26), q.uniform(-0.62, 0.62), q.uniform(0.05, 0.42); X, Z = x + u * math.cos(t) - v * math.sin(t), y + u * math.sin(t) + v * math.cos(t)
            [leaf((X, Z, 0.46 + h * j / 3), 0.23, plain(((0.07, 0.24, 0.1), (0.13, 0.34, 0.12), (0.05, 0.2, 0.2))[j % 3], 0.6), q) for j in range(4)]
            if i % 6 == 0:
                [leaf((X, Z, 0.5 + h), 0.15, plain(((0.85, 0.35, 0.6), (0.95, 0.75, 0.4))[i % 2], 0.6), q) for _ in range(5)]
        lamp((x * 0.97, y, 1.7), 26, (0.85, 1, 0.8), 'steady', 0.4)
    # samples from other worlds in tubes of glass, on a rack
    t = -0.72 if k > 0 else math.pi + 0.72; x, y, _ = at(7.6, t)
    if k > 0:
        robot(x, y, t)
    else:
        box((x, y, 0), (0.6, 1.7, 0.5), hull, turn=t, bevel=0.04)
    for i in range(4 if k < 0 else 0):
        v = -0.6 + 0.4 * i; X, Z = x - v * math.sin(t), y + v * math.cos(t); tube((X, Z, 0.5), 0.17, 0.05, brass, n=24); tube((X, Z, 0.55), 0.14, 0.5, glassy, n=24, group='steady'); tube((X, Z, 1.05), 0.16, 0.05, brass, n=24)
        ball((X, Z, 0.75), 0.09, (amber, plain((0.4, 0.1, 0.3), 0.4), plain((0.1, 0.3, 0.5), 0.4), amber)[i], 1.1)
    lamp((k * 8.6, -1.2, 6.5), 210, (0.85, 0.9, 1), 'steady', 4, 'AREA', to=(k * 8.4, -1.2, 0))
if not WHOLE:  # the panes that show passing ships in the picture: between the bars of the floor, and at the top of the window
    for a0, a1 in PANES:
        for i in range(6):
            for q0, q1 in ((G0 + 0.05, 5.78), (5.82, G1 - 0.05)):
                u, v = a0 + (a1 - a0) * (i + 0.03) / 6, a0 + (a1 - a0) * (i + 0.97) / 6; mark('ships', at(q0, u), at(q1, u), at(q1, v), at(q0, v))
    for p in (((648, 88), (955, 88), (955, 0), (648, 0)), ((965, 88), (1272, 88), (1272, 0), (965, 0)), ((372, 225), (612, 128), (545, 14), (325, 92)), ((1308, 128), (1548, 225), (1595, 92), (1375, 14))):
        live.append({'kind': 'ships', 'at': [[round(x / 1920, 4), round(y / 1080, 4)] for x, y in p]})
age(0.18, 0.35, (0.24, 0.26, 0.32))
sys.modules['kit'].CLOSE = 2.2
save('stardeck', '/w/rooms')
