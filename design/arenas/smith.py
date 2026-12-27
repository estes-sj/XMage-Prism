"""The smith of the lava forge: an old dwarf, broad as a door, soot on his arms, his beard in two braids. He stands half turned to the
viewer, one foot ahead, the hammer in his right hand, the tongs in his left. He is modeled in one pose; `bent` puts him in any other, and
`pose` says which one he has at a moment of a blow. The client bends him the same way (table3d/solid.tsx) with the numbers of `RIG`."""
import random
import sys
from kit import *
from bard import fuse, lid, sheet

rad = math.radians
TURN = 0.75  # how far he is turned from the viewer
S, INWARD = (-0.8, -0.12, 2.02), 0.33  # his right shoulder, and how far his arm swings across him
AHEAD, UP, OUT = Vector((math.sin(INWARD), -math.cos(INWARD), 0)), Vector((0, 0, 1)), Vector((-math.cos(INWARD), -math.sin(INWARD), 0))
UPPER, FORE, REACH, HEAD = 0.62, 0.48, 0.68, 0.66  # shoulder to elbow, elbow to wrist, elbow to fist, fist to the hammer's head
A0, F0, H0 = rad(-10), rad(75), rad(160)  # as he is modeled: the upper arm, the forearm, the handle, measured from level
ray = lambda a, q=1.0: np.array((math.cos(a) * q, math.sin(a) * q))
ELBOW = ray(A0, UPPER); WRIST, FIST = ELBOW + ray(F0, FORE), ELBOW + ray(F0, REACH)
RIG = [*S, INWARD, *ELBOW, *WRIST]
LANDS = 0.65  # when in a beat the hammer lands (arena/smith.ts)
HIT = (rad(-27), rad(-17), rad(9), 0.19, 0.2, 0.06)  # upper arm, forearm, handle when it lands; how far he leans in, turns in, sinks
HIGH = (rad(34), rad(128), rad(218), -0.09, -0.26, -0.02)  # and at the top


def pose(u):
    """how far he leans, turns and sinks, and how far shoulder, elbow and wrist are from the modeled pose, `u` of the way through a beat"""
    ease = lambda a, b: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, (u - a) / (b - a))))
    fall = lambda a, b: min(1, max(0, (u - a) / (b - a))) ** 1.8
    v = max(0, (u - LANDS) / (1 - LANDS)); spring = abs(math.sin(v * math.pi * 2.5)) * (1 - v) ** 3 if v else 0
    high = lambda up, down: ease(*up) * (1 - fall(*down))  # 0: the hammer lies on the work, 1: as high as it goes
    # the elbow lifts first and the hammer drags behind; hips and shoulders start the blow, the wrist ends it
    a, f, h = high((0.05, 0.44), (0.535, 0.63)), high((0.02, 0.4), (0.56, 0.645)), high((0.07, 0.5), (0.575, LANDS)); w, t, d = high((0.03, 0.46), (0.5, 0.63)), high((0.08, 0.5), (0.49, 0.62)), high((0.02, 0.36), (0.52, LANDS))
    mix = lambda k, q: HIT[k] + (HIGH[k] - HIT[k]) * q
    A, F, H = mix(0, a), mix(1, f) + 0.1 * spring, mix(2, h) + 0.3 * spring
    return [mix(3, w), mix(4, t), mix(5, d), A - A0, (F - A) - (F0 - A0), (H - F) - (H0 - F0)]


def bent(p, q, arm):
    """points of him (in his own measure, he faces -y) in the pose `q`; `arm`: they belong to the right arm, the hammer included"""
    lean, turn, sink, a, b, c = q; p = np.array(p, float); step = lambda lo, hi, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - lo) / (hi - lo), 0, 1)); rest = p.copy()
    spin = lambda x, y, r, at=(0, 0): (at[0] + (x - at[0]) * np.cos(r) - (y - at[1]) * np.sin(r), at[1] + (x - at[0]) * np.sin(r) + (y - at[1]) * np.cos(r))
    if arm:
        d = p - np.array(S); x, y, n = d @ np.array(AHEAD), d[:, 2], d @ np.array(OUT); m = ray((A0 + F0) / 2); fore = ray(F0)
        ws, we, ww = step(-0.26, 0.14, x), step(-0.15, 0.15, (x - ELBOW[0]) * m[0] + (y - ELBOW[1]) * m[1]), step(-0.05, 0.05, (x - WRIST[0]) * fore[0] + (y - WRIST[1]) * fore[1])
        hammer = (y > 0.3) & (x < 0.45); ws, we, ww = np.where(hammer, 1, ws), np.where(hammer, 1, we), np.where(hammer, 1, ww)
        x, y = spin(x, y, c * ww, WRIST); x, y = spin(x, y, b * we, ELBOW); x, y = spin(x, y, a * ws)
        p = np.array(S) + np.outer(x, AHEAD) + np.outer(y, UP) + np.outer(n, OUT)
    z = rest[:, 2]; w = np.ones(len(p)) if arm else step(0.95, 1.8, z) * (1 - 0.85 * step(-0.35, -0.65, rest[:, 1]) * step(0.1, 0.5, rest[:, 0]) * (z < 1.7))
    if not arm:  # his head stays with the work
        h = step(2.2, 2.42, z) * step(0.45, 0.3, np.abs(rest[:, 0])); p[:, 0], p[:, 1] = spin(p[:, 0], p[:, 1], -0.8 * turn * h, (0, -0.1)); p[:, 1], p[:, 2] = spin(p[:, 1], p[:, 2], -0.55 * lean * h, (-0.1, 2.3))
    p[:, 1], p[:, 2] = spin(p[:, 1], p[:, 2], lean * w, (0.04, 1.0)); p[:, 0], p[:, 1] = spin(p[:, 0], p[:, 1], turn * w, (0, 0.04))
    knee = np.zeros(len(p)) if arm else step(0.1, 0.55, z) * step(1.0, 0.6, z); p[:, 2] -= sink * (1 if arm else step(0.3, 1.0, z)); p[:, 1] -= sink * 1.1 * knee
    return p


def worn(a, b, rough, scale=5.0, metal=0.0, bump=0.12):
    """one color worn or sooted into another, with a fine grain"""
    m = bpy.data.materials.new('worn'); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new
    g, n, f, c, h = N('ShaderNodeNewGeometry'), N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, 7; f.inputs['Scale'].default_value, f.inputs['Detail'].default_value = 60, 3
    [L(g.outputs['Position'], x.inputs['Vector']) for x in (n, f)]; L(n.outputs[0], c.inputs[0]); L(c.outputs[0], p.inputs['Base Color'])
    e = c.color_ramp.elements; e[0].position, e[0].color, e[1].position, e[1].color = 0.38, (*b, 1), 0.6, (*a, 1)
    L(f.outputs[0], h.inputs['Height']); h.inputs['Strength'].default_value, h.inputs['Distance'].default_value = bump, 0.02; L(h.outputs[0], p.inputs['Normal'])
    p.inputs['Roughness'].default_value, p.inputs['Metallic'].default_value = rough, metal
    return m


def fist(c, along, wrist, inward, m, r=0.05, s=1.0):
    """a heavy glove closed around a handle that runs through `c` toward the thumb; `inward` is where the palm looks"""
    c, d, wrist = Vector(c), Vector(along).normalized(), Vector(wrist); v = c - wrist; v = (v - d * v.dot(d)).normalized(); w = d.cross(v); w = -w if w.dot(Vector(inward)) > 0 else w
    P = lambda u, f, b: c + (d * u + v * f + w * b) * s  # along the handle, away from the arm, out of the back of the hand
    limb = lambda q: loft([(*k[:3], k[3], k[3]) for k in smooth([(*P(*k[:3]), k[3] * s) for k in q], 5)], m, 16)

    def hand():
        ball(tuple(wrist), 0.088 * s, m)
        for u, g in ((0.115, 0.97), (0.038, 1.04), (-0.04, 1.0), (-0.114, 0.88)):
            limb([(u * 0.5, -0.2, 0.045, 0.062), (u * 0.85, -0.08, 0.09, 0.056), (u, 0.045 * g, 0.115, 0.05)])  # the back of the hand
            limb([(u, 0.03, 0.112, 0.045), (u, 0.05 * g, 0.114 * g, 0.049), (u, 0.103 * g, 0.066 * g, 0.043), (u, 0.128 * g, 0.0, 0.046), (u, 0.108 * g, -0.064 * g, 0.042), (u, 0.056 * g, -0.108 * g, 0.044), (u, 0.0, -0.114 * g, 0.041), (u, -0.045, -0.096, 0.034)])
        for u in (-0.085, 0.0, 0.085):  # the palm, the heel of the hand
            limb([(u * 0.6, -0.2, 0.01, 0.07), (u, -0.1, 0.035, 0.06), (u, -0.03, 0.08, 0.04)])
        limb([(-0.04, -0.2, -0.015, 0.068), (-0.09, -0.12, -0.05, 0.058), (-0.1, -0.075, -0.075, 0.04)])
        limb([(0.03, -0.2, -0.01, 0.072), (0.1, -0.11, -0.055, 0.066), (0.155, -0.045, -0.112, 0.053), (0.148, 0.02, -0.168, 0.047), (0.095, 0.068, -0.178, 0.049), (0.04, 0.098, -0.158, 0.036)])  # the thumb, laid over the fingers
    return fuse(hand, m, 0.008 * s, 4)


def cuff(a, b, r0, r1, m, trim):
    """a bracer of leather between two points, with a rim at both ends and three straps"""
    a, b = Vector(a), Vector(b); loft([(*a.lerp(b, u), r0 + (r1 - r0) * u, r0 + (r1 - r0) * u) for u in np.linspace(0, 1, 7)], m, 30)
    q = (b - a).normalized(); rot = q.to_track_quat('Z', 'Y').to_euler()
    for u, t in ((0, 0.022), (1, 0.022), (0.28, 0.012), (0.5, 0.012), (0.72, 0.012)):
        ring(tuple(a.lerp(b, u)), r0 + (r1 - r0) * u, t, trim if t > 0.02 else m, rot=tuple(rot))


def face(skin, hair, bronze, leather):
    """bald, a hammered nose, white brows, a beard in two braids; made at the size of a man's head"""
    def flesh():
        loft(smooth([(0, -0.045, -0.142, 0.03, 0.03), (0, -0.034, -0.116, 0.068, 0.072), (0, -0.016, -0.066, 0.088, 0.092), (0, 0.0, -0.01, 0.094, 0.1), (0, 0.004, 0.045, 0.096, 0.107), (0, 0.01, 0.095, 0.09, 0.1), (0, 0.014, 0.133, 0.056, 0.064), (0, 0.014, 0.148, 0.008, 0.01)], 7), skin, 40)
        loft(smooth([(0, -0.098, 0.04, 0.0135, 0.013), (0, -0.116, 0.016, 0.0125, 0.015), (0, -0.131, -0.01, 0.019, 0.019), (0, -0.134, -0.027, 0.021, 0.017), (0, -0.112, -0.042, 0.015, 0.01)], 6), skin, 18)
        for k in (-1, 1):
            ball((k * 0.02, -0.116, -0.029), 0.0135, skin); ball((k * 0.05, -0.068, -0.024), 0.035, skin, 0.75)
            loft(smooth([(k * 0.006, -0.107, 0.043, 0.012, 0.012), (k * 0.036, -0.105, 0.047, 0.0125, 0.014), (k * 0.07, -0.08, 0.036, 0.009, 0.01)], 5), skin, 12)
            loft(smooth([(k * 0.094, 0.008, 0.03, 0.012, 0.02), (k * 0.106, 0.014, 0.012, 0.012, 0.022), (k * 0.1, 0.008, -0.022, 0.009, 0.014)], 5), skin, 14)
        for z, w in ((0.07, 0.045), (0.083, 0.036)):  # lines of an old forehead
            pipe(smooth([(-w, -0.088, z), (0, -0.102, z + 0.004), (w, -0.088, z)], 5), 0.0045, skin)
    fuse(flesh, skin, 0.0026, 12)
    shade, white, iris, ink = plain((0.27, 0.12, 0.075), 0.6), plain((0.8, 0.76, 0.68), 0.25), plain((0.12, 0.2, 0.24), 0.2), plain((0.012, 0.008, 0.006), 0.25)
    for k in (-1, 1):
        c = (k * 0.036, -0.0915, 0.0135); ball(c, 0.0155, white); ball((c[0] + 0.002, c[1] - 0.0106, c[2] - 0.0025), 0.0066, iris); ball((c[0] + 0.0025, c[1] - 0.0146, c[2] - 0.0035), 0.0032, ink)
        lid(c, 0.0174, shade, 0.22, 0.98, -0.12 * k); lid(c, 0.017, shade, -0.98, -0.42, 0.0)
        fuse(lambda: [loft(smooth([(k * 0.01, -0.12, 0.043, 0.007, 0.008), (k * 0.034, -0.122, 0.055, 0.009, 0.0115), (k * 0.062, -0.1, 0.053, 0.008, 0.011), (k * 0.09, -0.078, 0.036, 0.003, 0.004)], 6), hair, 12)], hair, 0.0016, 2, (90, 0.0012))
    # the beard: a full bib from ear to ear, a mustache that hangs over it, two braids in rings of bronze
    def beard():
        for k in (-1, 1):
            for d in (0.0, 0.026, 0.05):
                loft(smooth([(k * 0.093, -0.01, 0.022 - d, 0.009, 0.012), (k * 0.092, -0.03, -0.035 - d, 0.018, 0.018), (k * 0.076, -0.058, -0.084 - d, 0.024, 0.022), (k * 0.044, -0.086, -0.116 - d, 0.028, 0.026), (0, -0.1, -0.124 - d, 0.029, 0.026)], 7), hair, 16)
        loft(smooth([(0, -0.1, -0.1, 0.04, 0.02), (0, -0.11, -0.15, 0.07, 0.036), (0, -0.13, -0.21, 0.064, 0.036), (0, -0.155, -0.262, 0.02, 0.018)], 6), hair, 26)
    fuse(beard, hair, 0.0032, 2, (40, 0.0024))
    def lip():
        for k in (-1, 1):
            loft(smooth([(0, -0.129, -0.048, 0.008, 0.01), (k * 0.022, -0.13, -0.056, 0.014, 0.014), (k * 0.048, -0.114, -0.082, 0.013, 0.014), (k * 0.063, -0.11, -0.125, 0.011, 0.012), (k * 0.07, -0.12, -0.165, 0.003, 0.004)], 7), hair, 16)
    fuse(lip, hair, 0.0022, 2, (56, 0.0016))
    for k in (-1, 1):
        for n in range(3):  # three strands over and under
            loft([(k * (0.036 + 0.02 * u) + 0.0135 * math.sin(9 * u + n * 2.094), -0.122 - 0.15 * u ** 0.55 - 0.009 * math.sin(18 * u + n * 4.19), -0.2 - 0.2 * u, 0.0145, 0.0145) for u in np.linspace(0, 1, 26)], hair, 10)
        ring((k * 0.0365, -0.118, -0.206), 0.026, 0.0075, bronze); tube((k * 0.056, -0.27, -0.415), 0.025, 0.026, bronze, n=20, bevel=0.003); loft([(k * 0.056, -0.27, -0.41, 0.018, 0.018), (k * 0.058, -0.273, -0.44, 0.022, 0.022), (k * 0.06, -0.274, -0.475, 0.004, 0.004)], hair, 12)
    def fringe():  # what is left of his hair
        for a in np.linspace(-1.75, 1.75, 17):
            x, y = 0.1 * math.sin(a), 0.012 + 0.108 * math.cos(a); loft(smooth([(x * 0.95, y * 0.95, 0.055, 0.012, 0.01), (x * 1.05, y * 1.05, 0.01, 0.017, 0.015), (x * 1.1, y * 1.1, -0.06, 0.015, 0.013), (x * 1.12, y * 1.12, -0.1 - 0.012 * (round(a * 9) % 3), 0.005, 0.005)], 5), hair, 12)
    fuse(fringe, hair, 0.0034, 2, (44, 0.0016))
    # goggles pushed up on his forehead
    glass = plain((0.02, 0.05, 0.05), 0.08, 0.3)
    with placed((0, 0.0, 0.078), (-0.16, 0, 0)):
        pipe([(0.1 * math.sin(a) * 1.0, -0.108 * math.cos(a) + 0.004, 0) for a in np.linspace(0, 2 * math.pi, 50)], 0.0065, leather)
        for k in (-1, 1):
            with placed((k * 0.034, -0.108, 0.0), (math.pi / 2, 0, k * 0.28)):
                tube((0, 0, -0.004), 0.029, 0.022, bronze, n=30, bevel=0.003); ring((0, 0, 0.018), 0.026, 0.004, bronze); tube((0, 0, 0.012), 0.023, 0.007, glass, n=30, top=0.02)


def smith():
    """returns the parts of the swinging arm"""
    iron, dark = tex('metal_plate', 0.9, (0.2, 0.18, 0.18), 0.4, 0.9), plain((0.06, 0.05, 0.05), 0.35, 1)
    skin, hair = skinned(worn((0.5, 0.245, 0.15), (0.2, 0.09, 0.06), 0.5, 4.0)), plain((0.5, 0.45, 0.4), 0.6)
    hide, strap, cloth = worn((0.17, 0.07, 0.033), (0.06, 0.026, 0.015), 0.62, 6.0, bump=0.25), worn((0.1, 0.042, 0.02), (0.04, 0.018, 0.01), 0.55, 9.0), worn((0.07, 0.07, 0.085), (0.03, 0.028, 0.035), 0.9, 8.0, bump=0.4)
    bronze = worn((0.6, 0.33, 0.13), (0.3, 0.14, 0.055), 0.32, 8.0, 1.0, 0.05)
    # ---- wide trousers, boots with iron toes
    old = set(bpy.data.objects)
    for k in (-1, 1):
        F = -0.27 if k > 0 else 0.2  # his left foot stands ahead
        fuse(lambda: loft(smooth([(k * 0.2, 0.04, 1.08, 0.33, 0.34), (k * 0.3, 0.02 + F * 0.4, 0.8, 0.29, 0.3), (k * 0.37, -0.03 + F * 0.8, 0.56, 0.25, 0.26), (k * 0.4, F, 0.4, 0.23, 0.235), (k * 0.4, F, 0.34, 0.19, 0.19)], 6), cloth, 30), cloth, 0.02, 4, (15, 0.012))
        x = k * 0.4; loft(smooth([(x, F + 0.02, 0.46, 0.215, 0.215), (x, F + 0.02, 0.4, 0.21, 0.21), (x, F + 0.02, 0.26, 0.17, 0.18), (x, F + 0.02, 0.1, 0.165, 0.2), (x, F, 0.02, 0.175, 0.22)], 5), strap, 30)
        with placed((x, F - 0.12, 0), (0, 0, 0.1 if k > 0 else -0.5)):
            loft(smooth([(0, 0.2, 0.1, 0.15, 0.1), (0, 0.0, 0.12, 0.165, 0.13), (0, -0.18, 0.1, 0.165, 0.11), (0, -0.32, 0.085, 0.13, 0.085), (0, -0.4, 0.08, 0.03, 0.03)], 6), strap, 26)
            loft(smooth([(0, -0.17, 0.1, 0.174, 0.12), (0, -0.32, 0.088, 0.14, 0.096), (0, -0.415, 0.08, 0.03, 0.03)], 6), iron, 26); loft([(0, y, 0.02, w, 0.03) for y, w in ((0.19, 0.13), (0.1, 0.165), (-0.15, 0.17), (-0.32, 0.145), (-0.4, 0.07))], dark, 18)
        ring((x, F + 0.02, 0.45), 0.215, 0.028, hide)
        for z in (0.33, 0.2):
            ring((x, F + 0.02, z), 0.182, 0.014, hide); box((x + k * 0.03, F - 0.165, z - 0.025), (0.06, 0.025, 0.05), bronze, bevel=0.006)

    HAND, CARPUS = Vector((0.7, -0.84, 1.16)), Vector((0.755, -0.665, 1.29))
    # ---- a barrel of a chest with a belly under it, and the arm that holds the work
    def flesh():
        loft(smooth([(0, 0.04, 0.95, 0.46, 0.36), (0, -0.03, 1.16, 0.52, 0.46), (0, -0.04, 1.42, 0.56, 0.47), (0, 0.0, 1.76, 0.66, 0.43), (0, 0.02, 2.02, 0.62, 0.36), (0, 0.02, 2.2, 0.36, 0.28), (0, -0.05, 2.36, 0.22, 0.22), (0, -0.1, 2.5, 0.2, 0.2)], 7), skin, 44)
        for k in (-1, 1):
            loft(smooth([(k * 0.05, -0.36, 1.78, 0.1, 0.14), (k * 0.28, -0.37, 1.8, 0.17, 0.17), (k * 0.55, -0.27, 1.9, 0.17, 0.15), (k * 0.74, -0.16, 2.0, 0.13, 0.13)], 5), skin, 20)
            loft(smooth([(k * 0.12, 0.05, 2.36, 0.13, 0.16), (k * 0.38, 0.03, 2.25, 0.16, 0.18), (k * 0.68, -0.02, 2.12, 0.18, 0.2)], 5), skin, 20)
        ball((0.82, -0.05, 2.02), 0.28, skin); ball((-0.7, -0.08, 2.02), 0.24, skin)
        loft(smooth([(0.84, -0.05, 2.02, 0.24, 0.24), (0.97, -0.1, 1.84, 0.225, 0.215), (1.04, -0.15, 1.66, 0.17, 0.17), (1.03, -0.22, 1.58, 0.165, 0.165), (0.95, -0.36, 1.49, 0.175, 0.175), (0.83, -0.54, 1.37, 0.135, 0.135), (*CARPUS, 0.09, 0.09)], 7), skin, 26)
        ball((0.95, -0.14, 1.84), 0.15, skin, 1.2)
    fuse(flesh, skin, 0.018, 8)
    with placed((0.0, -0.33, 2.52), (0.27, 0.0, -0.12), 2.05):  # his eyes are on the work
        face(skin, hair, bronze, strap)
    # ---- a leather apron: stitched, studded, singed at its hem, with a pocket for his chisels
    n = 40; P = lambda v, a: ((0.3 + 0.27 * min(1, v * 1.7)) * math.sin(a), -(0.56 - 0.1 * v + 0.13 * math.sin(v * 3.0)) * math.cos(a * 0.8) - (0.03 * math.sin(a * 7 + 2) + 0.012 * math.sin(a * 15)) * v * v, 1.98 - (1.5 + 0.025 * math.sin(a * 11) * (v > 0.96)) * v)
    A, V = np.linspace(-1.2, 1.2, n), np.linspace(0, 1, 30); q = sheet([[P(v, a) for a in A] for v in V], hide, 'apron').modifiers.new('t', 'SOLIDIFY'); q.thickness = 0.035
    out = lambda p, d: (p[0], p[1] - d, p[2])
    for a in (-1.14, 1.14):
        for v in np.linspace(0.02, 0.97, 34):
            p, w = Vector(out(P(v, a), 0.026)), Vector(out(P(v + 0.014, a), 0.026)); pipe([tuple(p), tuple(w)], 0.0055, hair)
    pipe([out(P(0, a), 0.012) for a in A], 0.024, strap); pipe([out(P(0.03, a), 0.03) for a in A[::3]], 0.004, hair)
    for a in (-1.0, -0.62, -0.24, 0.24, 0.62, 1.0):
        ball(out(P(0.055, a), 0.026), 0.02, bronze, 0.8)
    pocket = [[out(P(v, a), 0.045 + 0.03 * math.sin((a + 0.62) / 1.24 * math.pi)) for a in np.linspace(-0.62, 0.62, 18)] for v in np.linspace(0.62, 0.8, 7)]; sheet(pocket, hide, 'pocket').modifiers.new('t', 'SOLIDIFY').thickness = 0.02
    pipe(pocket[0], 0.013, strap); [pipe([out(q[i], 0.006) for q in pocket], 0.01, strap) for i in (0, -1)]; pipe(pocket[-1], 0.01, strap)
    for a, h, m in ((-0.4, 0.17, iron), (-0.2, 0.12, bronze), (0.05, 0.2, iron), (0.3, 0.13, iron)):
        x, y, z = P(0.62, a); pipe([(x, y - 0.045, z - 0.1), (x + 0.02 * a, y - 0.05, z + h)], 0.017, m); ball((x + 0.02 * a, y - 0.05, z + h), 0.025, m, 0.7)
    for k in (-1, 1):  # straps over the shoulders
        s_ = smooth([(k * 0.27, -0.55, 1.95), (k * 0.36, -0.47, 2.12), (k * 0.38, -0.24, 2.36), (k * 0.36, 0.1, 2.38), (k * 0.25, 0.38, 2.1)], 8)
        g = loft([(*p, 0.055, 0.02) for p in s_], strap, 14); ring((k * 0.27, -0.585, 1.94), 0.052, 0.014, bronze, rot=(math.pi / 2, 0, 0))
    # ---- a wide belt with a cast clasp, small tools on it
    b = [(0.6 * math.sin(a), -0.02 - 0.63 * math.cos(a) * (1.0 if math.cos(a) > 0 else 0.72), 1.12) for a in np.linspace(-math.pi, math.pi, 60)]
    sheet([[(x, y, z + d) for x, y, z in b] for d in (-0.075, -0.03, 0.03, 0.075)], strap, 'belt').modifiers.new('t', 'SOLIDIFY').thickness = 0.04
    [pipe([(x, y, z + d) for x, y, z in b], 0.014, strap) for d in (-0.075, 0.075)]
    with placed((0, -0.675, 1.12), (math.pi / 2, 0, 0)):
        tube((0, 0, 0), 0.135, 0.035, bronze, n=8, bevel=0.012); ring((0, 0, 0.036), 0.1, 0.011, dark); [box((dx, 0.0, 0.03), (w, h, 0.02), dark, bevel=0.004) for dx, w, h in ((0, 0.035, 0.13),)]; box((0, 0.045, 0.03), (0.13, 0.055, 0.024), dark, bevel=0.006)
    for a in (-0.95, 0.95):
        x, y = 0.64 * math.sin(a), -0.02 - 0.66 * math.cos(a); ring((x, y - 0.01, 1.03), 0.05, 0.012, bronze, rot=(math.pi / 2, 0, a)); pipe([(x, y - 0.03, 1.0), (x * 1.02, y - 0.04, 0.72)], 0.02, tex('dark_wood', 0.6, (0.6, 0.45, 0.35))); box((x * 1.02, y - 0.04, 0.66), (0.13, 0.07, 0.07), iron, turn=a, bevel=0.01)
    # ---- plates of bronze on the shoulder that faces the fire
    for i, (r, z, d) in enumerate(((0.335, 0.0, 0.0), (0.318, -0.1, 0.05), (0.3, -0.19, 0.1))):
        rows = [[(0.86 + d * 0.55 + r * math.cos(v) * -math.cos(a) * 1.02, -0.06 - d * 0.4 + r * math.cos(v) * math.sin(a), 2.05 + z + r * math.sin(v) * 0.95) for a in np.linspace(1.2, 5.1, 30)] for v in np.linspace(-0.18, 1.35 if i == 0 else 0.5, 10)]
        sheet(rows, bronze, 'plate').modifiers.new('t', 'SOLIDIFY').thickness = 0.02; pipe(rows[0], 0.014, dark); [ball(rows[1][j], 0.015, dark) for j in (3, 9, 15, 21, 27)]
    # ---- the hand that holds the work, and tongs
    glove = worn((0.3, 0.155, 0.07), (0.12, 0.055, 0.028), 0.7, 7.0, bump=0.3); land = hammer_at(LANDS); work = Vector((land.x, land.y, land.z)); way = (HAND - work); way.z = 0; way.normalize(); tip = work + way * 0.42
    cuff((0.95, -0.36, 1.49), (0.79, -0.605, 1.33), 0.19, 0.125, strap, bronze); d = (tip - HAND).normalized(); w = d.cross(Vector((0, 0, 1))).normalized()
    fist(HAND, d, CARPUS, (-1, 0, 0), glove, 0.05, 1.1)
    for k in (-1, 1):
        q = lambda u, o: tuple(HAND + (tip - HAND) * u + w * o * k); pipe(smooth([q(-0.45, 0.06), q(0.0, 0.03), q(0.4, 0.04), q(0.56, -0.012), q(0.78, -0.055), q(1.02, -0.034), q(1.3, -0.03)], 6), 0.024, dark)
    ball(tuple(HAND + (tip - HAND) * 0.58), 0.045, bronze, 0.9)
    body = [o for o in bpy.data.objects if o not in old]
    # ---- the arm with the hammer
    had = set(bpy.data.objects); at = lambda q, n=0.0: tuple(Vector(S) + AHEAD * float(q[0]) + UP * float(q[1]) + OUT * n); on = lambda a, b, u, o=0.0: a + (b - a) * u + np.array((-(b - a)[1], (b - a)[0])) / np.linalg.norm(b - a) * o
    O = np.zeros(2)

    def flesh():
        ball(at((-0.02, 0.02)), 0.265, skin)
        loft([(*at(q), r, r) for q, r in ((O, 0.23), (on(O, ELBOW, 0.3, 0.015), 0.215), (on(O, ELBOW, 0.6, 0.01), 0.19), (on(O, ELBOW, 0.88), 0.155), (ELBOW, 0.15))], skin, 28)
        ball(at(on(O, ELBOW, 0.52, 0.075), 0.02), 0.15, skin); ball(at(on(O, ELBOW, 0.45, -0.07), 0.03), 0.145, skin)
        ball(at(ELBOW + ray(A0, 0.02)), 0.148, skin)
        loft([(*at(q, n), r, r) for q, n, r in ((ELBOW, 0, 0.145), (on(ELBOW, WRIST, 0.28), 0.015, 0.178), (on(ELBOW, WRIST, 0.55), 0.01, 0.155), (on(ELBOW, WRIST, 0.82), 0, 0.115), (WRIST, 0, 0.09))], skin, 28)
    fuse(flesh, skin, 0.013, 7)
    cuff(at(on(ELBOW, WRIST, 0.42)), at(on(ELBOW, WRIST, 0.95)), 0.198, 0.125, strap, bronze)
    way = Vector(at(ray(H0))) - Vector(at(O)); fist(at(FIST), way, at(WRIST), -OUT, glove, 0.05, 1.15)
    reach = lambda u, o=0.0: FIST + ray(H0, u) + ray(H0 + math.pi / 2, o); ash = tex('dark_wood', 0.6, (0.6, 0.45, 0.35)); turn = lambda k=0.0: (AHEAD * math.cos(H0) + UP * math.sin(H0)).to_track_quat('Z', 'Y').to_euler()
    pipe([at(reach(-0.27)), at(reach(HEAD + 0.1))], 0.048, ash); [ring(at(reach(u)), 0.054, 0.015, dark, rot=tuple(turn())) for u in (-0.24, 0.33, 0.39, 0.45)]
    M = Matrix((AHEAD * math.cos(H0) + UP * math.sin(H0), OUT, (AHEAD * math.cos(H0) + UP * math.sin(H0)).cross(OUT))).transposed(); M = M if M.determinant() > 0 else Matrix((M.col[0], -M.col[1], M.col[2])).transposed()
    with placed(at(reach(HEAD)), tuple(M.to_euler())):
        box((0, 0, -0.23), (0.33, 0.35, 0.46), iron, bevel=0.05)
        for k in (-1, 1):
            box((0, 0, k * 0.25 - 0.05), (0.41, 0.43, 0.1), dark, bevel=0.03); box((0, 0, k * 0.145 - 0.018), (0.36, 0.38, 0.036), bronze, bevel=0.01)
            plate([(-0.09, 0), (0, -0.105), (0.09, 0), (0, 0.105)], 0.02, plain((0.2, 0.03, 0), 0.5, glow=(1, 0.36, 0.06), k=4), k * 0.175 - 0.01)
    arm = [o for o in bpy.data.objects if o not in had]; had = set(bpy.data.objects)
    # ---- where the hammer lands: the anvil, a blade still in the making across it
    box((work.x, work.y, 0), (0.95, 0.8, 0.3), tex('dark_wood', 0.6, (0.6, 0.45, 0.35)), turn=INWARD, bevel=0.05); top = work.z - 0.05
    for w, z, h in ((0.7, 0.3, 0.1), (0.42, 0.4, top - 0.6), (0.62, top - 0.2, 0.2)):
        box((work.x, work.y, z), (w * 1.2, w * 0.68, h), iron, turn=INWARD, bevel=0.04)
    c = Vector((math.cos(INWARD), math.sin(INWARD), 0)); tube(tuple(work - c * 0.62 + Vector((0, 0, -0.14))), 0.12, 0.56, iron, top=0.015, rot=(0, -math.pi / 2, INWARD))
    away = (HAND - work); ang = math.atan2(away.y, away.x); m = work - Vector((math.cos(ang), math.sin(ang), 0)) * 0.05
    box((m.x, m.y, top), (1.0, 0.13, 0.05), plain((0.3, 0.05, 0), 0.5, glow=(1, 0.3, 0.035), k=5), turn=ang, bevel=0.015, group='live')
    lamp((work.x + 0.1, work.y - 0.15, top + 0.35), 30, (1, 0.36, 0.08), 'live', 0.12)
    stand = [o for o in bpy.data.objects if o not in had and o.type == 'MESH']; return solid(arm), solid(body), stand, work


def hammer_at(u):
    """the middle of the hammer's face at a moment of a beat"""
    q = FIST + ray(H0, HEAD) + ray(H0 + math.pi / 2, -0.3)
    p = Vector(S) + AHEAD * float(q[0]) + UP * float(q[1]); return Vector(bent([tuple(p)], pose(u), True)[0])


def solid(parts):
    """every part as plain points in his own measure, ready to be bent"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in parts:
        if o.type not in ('MESH', 'CURVE'):
            continue
        g = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); g.transform(o.matrix_world); q = bpy.data.objects.new('smith', g); bpy.context.scene.collection.objects.link(q); q['at'] = len(kept)
        kept.append(np.array([v.co for v in g.vertices])); out.append(q)
    for o in parts:
        bpy.data.objects.remove(o)
    return out


kept = []


TIMES = [round(float(u), 4) for u in (*np.linspace(0, 0.51, 27), *np.linspace(0.53, LANDS, 14), *np.linspace(0.675, 0.95, 7))]


def bend(arm, body, q):
    """puts him into a pose; None: as he is modeled"""
    q = q or [0] * 6
    for parts, is_arm in ((arm, True), (body, False)):
        for o in parts:
            o.data.vertices.foreach_set('co', bent(kept[o['at']], q, is_arm).astype(np.float32).ravel()); o.data.update()


if __name__ == '__main__':  # smith.py <out.png> <moment of a beat, or -1 as modeled> <at x,y,z> <to x,y,z> <lens>
    v = lambda t: tuple(float(q) for q in t.split(',')); from kit import _shoot
    out, u, at, to, lens = sys.argv[1:6]
    reset(v(at), v(to), float(lens)); world((0.3, 0.3, 0.36), 0.3)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.08, 0.06, 0.05), 0.8), bevel=0)
    lamp((-3, -5, 5), 620, (1, 0.72, 0.5), 'steady', 0.9); lamp((4.5, -1.5, 3), 260, (1, 0.36, 0.1), 'steady', 0.6); lamp((0.5, 3.5, 4.5), 300, (0.6, 0.7, 1), 'steady', 0.8)
    with placed((0, 0, 0), (0, 0, TURN)):
        arm, body, _, _ = smith()
    float(u) >= 0 and bend(arm, body, pose(float(u)))
    from PIL import Image
    a = _shoot('/tmp/smith.exr', 560, 560, 8)
    Image.fromarray((tone(a * 1.2) * 255).astype(np.uint8)).save(out)
