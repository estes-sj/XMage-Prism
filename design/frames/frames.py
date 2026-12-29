"""The portrait frames, sculpted and lit in Blender by script: one picture with a clear middle for each milestone.

A frame lies flat under a camera that looks straight down. The hole has the radius 1, the picture reaches to SPAN on each
side, and an angle counts clockwise from the top. `SeatFrame.tsx` lays the picture over the portrait by these numbers.
"""
import math, os, sys
import bpy, numpy as np
from mathutils import Vector
from PIL import Image, ImageFilter

OUT, PX, SAMPLES = os.environ.get('OUT', '/w'), int(os.environ.get('PX', '640')), int(os.environ.get('SAMPLES', '48'))
SPAN = 1.7
_mats = {}


# ---------- materials ----------
def metal(color, dark=None, rough=0.24, wear=0.28):
    """cast metal: dark in its corners, bright on its worn edges"""
    dark = dark or tuple(c * 0.12 for c in color)
    key = (color, dark, rough, wear)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('metal'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Metallic'].default_value = 1
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.16; ao.samples = 6
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[1].position = 0.92
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*dark, 1), (*color, 1)
    l.new(ao.outputs['AO'], ramp.inputs[0])
    geo, edge = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeMapRange')
    edge.inputs[1].default_value, edge.inputs[2].default_value, edge.inputs[4].default_value = 0.52, 0.62, wear
    l.new(geo.outputs['Pointiness'], edge.inputs[0])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[7].default_value = (*[min(1, c * 0.5 + 0.55) for c in color], 1)
    l.new(edge.outputs[0], mix.inputs[0]); l.new(ramp.outputs[0], mix.inputs[6]); l.new(mix.outputs[2], b.inputs['Base Color'])
    no, r = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMapRange')
    no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 6
    r.inputs[3].default_value, r.inputs[4].default_value = rough * 0.7, rough * 1.7
    l.new(no.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Roughness'])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.12; bump.inputs['Distance'].default_value = 0.02
    l.new(no.outputs[0], bump.inputs['Height']); l.new(bump.outputs[0], b.inputs['Normal'])
    _mats[key] = m
    return m


def jewel(color, glow=1.6, rough=0.06):
    """cut stone lit from inside: its flat faces shine, its depth glows"""
    key = ('jewel', color, glow)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('jewel'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = 0.02
    b.inputs['Emission Color'].default_value = (*color, 1)
    geo, sep, r = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
    l.new(geo.outputs['Normal'], sep.inputs[0])
    # the lower faces glow most, as light that came in from above leaves a stone there
    r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = -0.7, 0.7, glow * 0.75, glow * 0.06
    l.new(sep.outputs[1], r.inputs[0]); l.new(r.outputs[0], b.inputs['Emission Strength'])
    _mats[key] = m
    return m


# ---------- shapes ----------
def P(a, r):
    a = math.radians(a)
    return (r * math.sin(a), r * math.cos(a))


def mesh(verts, faces, mat, sharp=(), smooth=True):
    d = bpy.data.meshes.new('m'); d.from_pydata(verts, [], faces); d.update()
    if smooth:
        for p in d.polygons: p.use_smooth = True
        want = {tuple(sorted(e)) for e in sharp}
        for e in d.edges: e.use_edge_sharp = tuple(sorted(e.vertices)) in want
    d.materials.append(mat)
    o = bpy.data.objects.new('m', d); bpy.context.scene.collection.objects.link(o)
    return o


def strip(rows, mat, sharp=(), close=False):
    """a skin over rows of points; `sharp` are the columns that stay an edge"""
    k = len(rows[0]); v = [p for r in rows for p in r]; f, s = [], []
    for i in range(len(rows) - (0 if close else 1)):
        j = (i + 1) % len(rows)
        for c in range(k - 1): f.append((i * k + c, i * k + c + 1, j * k + c + 1, j * k + c))
        for c in sharp: s.append((i * k + c, j * k + c))
    return mesh(v, f, mat, s)


def ring(profile, mat, n=180):
    """turned on the lathe: (radius, height) from the inside out"""
    return strip([[(*P(i * 360 / n, r), z) for r, z in profile] for i in range(n)], mat, range(len(profile)), True)


def band(a0, a1, inner, outer, h, mat, z=0.0, n=60, groove=True):
    """a raised piece that follows the ring; inner and outer are radii at t from 0 to 1"""
    rows = []
    for i in range(n + 1):
        t = i / n; a = a0 + (a1 - a0) * t; r0, r1 = inner(t), outer(t); w = r1 - r0; k = min(1, w / 0.05) * h
        cut = [(0, -0.05), (0.02, z + k * 0.45), (0.16, z + k), (0.34, z + k), (0.42, z + k * 0.6), (0.58, z + k * 0.6), (0.66, z + k), (0.84, z + k), (0.98, z + k * 0.45), (1, -0.05)] if groove else [(0, -0.05), (0.03, z + k * 0.35), (0.5, z + k), (0.97, z + k * 0.35), (1, -0.05)]
        rows.append([(*P(a, r0 + w * f), q) for f, q in cut])
    return strip(rows, mat, range(1, len(cut) - 1))


def blade(p0, p1, w, mat, h=0.1, bend=0.0, wide=0.35, root=0.45, z=0.04, n=18, point=0.85, hook=0.0):
    """a leaf, feather, horn, flame or spike with a ridge along its middle; bend sends its belly to one side"""
    a, b = Vector(p0), Vector(p1); d = b - a; side = Vector((-d.y, d.x))
    c1, c2 = a + d * 0.35 + side * bend, a + d * 0.75 + side * (bend * 0.7 + hook)
    rows = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        at = a * u**3 + c1 * 3 * u * u * t + c2 * 3 * u * t * t + b * t**3
        go = (c1 - a) * 3 * u * u + (c2 - c1) * 6 * u * t + (b - c2) * 3 * t * t
        s = Vector((-go.y, go.x)).normalized()
        k = root + (1 - root) * math.sin(t / wide * math.pi / 2) if t < wide else max(0.0, (1 - ((t - wide) / (1 - wide)) ** 1.4)) ** point
        e = s * w * k / 2; top = z + h * (0.25 + 0.75 * k)
        rows.append([(at.x + e.x, at.y + e.y, z - 0.08), (at.x + e.x, at.y + e.y, z + h * 0.12), (at.x + e.x * 0.12, at.y + e.y * 0.12, top), (at.x - e.x * 0.12, at.y - e.y * 0.12, top), (at.x - e.x, at.y - e.y, z + h * 0.12), (at.x - e.x, at.y - e.y, z - 0.08)])
    return strip(rows, mat, (1, 2, 3, 4))


def plate(points, mat, z=0.05, h=0.08, bevel=0.022):
    """a flat piece cut to an outline, with rounded edges"""
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions, c.fill_mode = '2D', 'BOTH'
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = h / 2, bevel, 2, -bevel
    s = c.splines.new('POLY'); s.points.add(len(points) - 1); s.use_cyclic_u = True
    for q, p in zip(s.points, points): q.co = (*p, 0, 1)
    c.materials.append(mat)
    o = bpy.data.objects.new('p', c); o.location.z = z + h / 2; bpy.context.scene.collection.objects.link(o)
    return o


def wire(points, r, mat, z=0.1, taper=None):
    """a round bar along points (x, y), thinner by taper(t)"""
    c = bpy.data.curves.new('w', 'CURVE'); c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', r, 4, True
    s = c.splines.new('POLY'); s.points.add(len(points) - 1)
    for i, (q, p) in enumerate(zip(s.points, points)):
        q.co = (*p, 0, 1); q.radius = taper(i / (len(points) - 1)) if taper else 1
    c.materials.append(mat); s.use_smooth = True
    o = bpy.data.objects.new('w', c); o.location.z = z; bpy.context.scene.collection.objects.link(o)
    return o


def curl(at, r, start, turns, mat, thick=0.035, z=0.1, way=1):
    """a scroll that winds in to a ball"""
    pts = []
    for i in range(50):
        t = i / 49; a = math.radians(start + way * 360 * turns * t); q = r * (1 - t) ** 0.8 + r * 0.12
        pts.append((at[0] + q * math.sin(a), at[1] + q * math.cos(a)))
    wire(pts, thick, mat, z, lambda t: 1 - 0.45 * t); ball(at, thick * 1.5, mat, z)


def ball(at, r, mat, z=0.1):
    rows = [[(at[0] + r * math.sin(math.pi / 2 * j / 6) * math.cos(i * math.pi / 10), at[1] + r * math.sin(math.pi / 2 * j / 6) * math.sin(i * math.pi / 10), z + r * math.cos(math.pi / 2 * j / 6)) for j in range(7)] for i in range(20)]
    return strip(rows, mat, (), True)


def cutstone(outline, color, z=0.12, h=0.1, glow=1.6):
    """a faceted stone over any outline round its middle"""
    n = len(outline); cx, cy = sum(p[0] for p in outline) / n, sum(p[1] for p in outline) / n
    at = lambda k, q: [(cx + (x - cx) * k, cy + (y - cy) * k, q) for x, y in outline]
    mid = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(outline, outline[1:] + outline[:1])]
    crown = [(cx + (x - cx) * 0.78, cy + (y - cy) * 0.78, z + h * 0.62) for x, y in mid]
    v = at(1, z - 0.05) + at(1, z + h * 0.2) + crown + at(0.5, z + h); f = []
    for i in range(n):
        j = (i + 1) % n
        f += [(i, j, n + j, n + i), (n + i, n + j, 2 * n + i), (2 * n + i, n + j, 3 * n + j), (3 * n + i, 2 * n + i, 3 * n + j), (n + i, 2 * n + i, 3 * n + i)]
    f.append(tuple(range(3 * n, 4 * n)))
    return mesh(v, f, jewel(color, glow), smooth=False)


def around(at, rx, ry, n, turn=0.0):
    return [(at[0] + rx * math.sin(math.radians(turn + i * 360 / n)), at[1] + ry * math.cos(math.radians(turn + i * 360 / n))) for i in range(n)]


def stone(at, rx, ry, color, mat, n=8, turn=0.0, z=0.14, glow=1.6, rim=0.045):
    """a cut stone in its setting"""
    k = 1 / math.cos(math.pi / n) if n > 4 else 1.25
    plate(around(at, rx + rim * k, ry + rim * k, n, turn), mat, z - 0.06, 0.09, 0.02)
    cutstone(around(at, rx, ry, n, turn), color, z + 0.04, 0.1, glow)


def turned(points, a, at=(0, 0), k=1.0):
    s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
    return [(at[0] + k * (x * c + y * s), at[1] + k * (-x * s + y * c)) for x, y in points]


def both(f):
    f(1); f(-1)


def base(m1, m2, wide=0.13):
    """what every frame has: a bright lip round the portrait, a dark groove and the body of the ring"""
    ring([(0.985, -0.05), (0.985, 0.1), (1.0, 0.125), (1.03, 0.125), (1.045, 0.1), (1.05, 0.03)], m1)
    ring([(1.045, 0.03), (1.085, 0.03)], metal((0.03, 0.028, 0.03), rough=0.5, wear=0))
    ring([(1.08, 0.02), (1.085, 0.075), (1.1, 0.09), (1.08 + wide * 0.8, 0.09), (1.08 + wide * 0.95, 0.07), (1.08 + wide, -0.05)], m2)


STAR = [P(i * 36, 1 if i % 2 == 0 else 0.45) for i in range(10)]
GOLD, OLD, PALE = (1.0, 0.63, 0.2), (0.62, 0.34, 0.1), (1.0, 0.86, 0.58)
STEEL, DARK, IVORY = (0.62, 0.68, 0.76), (0.13, 0.13, 0.155), (0.96, 0.9, 0.78)
RUBY, SAPPHIRE, EMERALD, AMETHYST, TOPAZ, ICE = (1, 0.03, 0.02), (0.02, 0.16, 1), (0.02, 0.8, 0.12), (0.42, 0.05, 1), (1, 0.55, 0.02), (0.35, 0.8, 1)


# ---------- the frames ----------
def first():  # a laurel
    g, o = metal(GOLD), metal(OLD); base(g, o, 0.09)
    def side(s):
        for i in range(9):
            a = 163 - i * 17.5; k = 1 - i * 0.03
            blade(P(s * a, 1.13), P(s * (a - 21), 1.43 * (1 - i * 0.004)), 0.17 * k, g, 0.09, s * 0.12, z=0.07 + i * 0.004)
            blade(P(s * a, 1.12), P(s * (a - 24), 1.17), 0.13 * k, g, 0.08, s * -0.05, z=0.1)
            if i % 2: ball(P(s * (a - 6), 1.24), 0.032, metal(RUBY, rough=0.3), 0.14)
        blade(P(s * 176, 1.16), P(s * 152, 1.5), 0.13, o, 0.08, s * 0.2, z=0.05)
        blade(P(s * 6, 1.2), P(s * 22, 1.3), 0.12, g, 0.08, s * 0.1, z=0.1)
    both(side)
    stone(P(180, 1.24), 0.13, 0.13, RUBY, g); stone(P(0, 1.25), 0.1, 0.16, RUBY, g, 4)
    return (1, 0.55, 0.12), 0.55


def person():  # crossed swords behind a shield
    g, st, o = metal(GOLD), metal(STEEL, rough=0.16), metal((0.3, 0.16, 0.08)); base(g, metal((0.42, 0.44, 0.5)), 0.13)
    def side(s):
        c = SAPPHIRE if s < 0 else RUBY
        blade((s * -0.62, -1.18), (s * 1.3, 1.16), 0.25, st, 0.1, 0, 0.05, 0.9, z=-0.02, point=0.5)
        t = lambda pts: turned(pts, s * 39.4, (s * -0.7, -1.27))
        plate(t([(-0.24, 0.02), (-0.2, 0.09), (0.2, 0.09), (0.24, 0.02), (0.1, -0.02), (-0.1, -0.02)]), g, 0.1, 0.08)
        wire(t([(0, 0), (0, -0.2)]), 0.045, o, 0.14); ball(t([(0, -0.24)])[0], 0.065, g, 0.12)
        band(s * 35, s * 128, lambda t: 1.12, lambda t: 1.12 + 0.2 * math.sin(math.pi * t) ** 0.7, 0.12, g, 0.05)
        stone(P(s * 82, 1.25), 0.085, 0.16, c, g, 6)
        blade(P(s * 14, 1.2), P(s * 40, 1.36), 0.15, g, 0.09, s * 0.12, z=0.08)
    both(side)
    sh = [(-0.23, 0.17), (-0.1, 0.2), (0, 0.27), (0.1, 0.2), (0.23, 0.17), (0.22, -0.05), (0.13, -0.2), (0, -0.3), (-0.13, -0.2), (-0.22, -0.05)]
    plate(turned(sh, 0, (0, 1.27)), g, 0.12, 0.1, 0.03); plate(turned(sh, 0, (0, 1.27), 0.74), st, 0.2, 0.05)
    cutstone(around((0, 1.26), 0.075, 0.12, 4), PALE, 0.25, 0.07, 1.2)
    return (0.75, 0.75, 1), 0.35


def white():  # wings and a sun
    i, g = metal(IVORY, (0.3, 0.22, 0.12), 0.3), metal(GOLD); base(g, i, 0.1)
    def side(s):
        for k in range(8):
            a = 146 - k * 13.5
            blade(P(s * a, 1.1), P(s * (a - 26 - k * 1.2), 1.62 - abs(k - 4) * 0.035), 0.19, i, 0.08, s * 0.16, 0.5, 0.6, z=0.03 + k * 0.012, point=0.6)
        for k in range(8):
            a = 146 - k * 13.5
            blade(P(s * a, 1.09), P(s * (a - 20), 1.35), 0.15, g if k % 2 else i, 0.07, s * 0.1, 0.5, 0.6, z=0.13 + k * 0.006, point=0.6)
    both(side)
    for k in range(-4, 5): blade(P(k * 6.5, 1.12), P(k * 8.5, 1.66 - abs(k) * 0.055 - (k % 2) * 0.08), 0.075, g, 0.07, 0, 0.1, 0.9, z=0.12)
    stone((0, 1.26), 0.15, 0.15, (1, 0.82, 0.42), g, 10, glow=2.2, z=0.2)
    blade(P(180, 1.1), P(180, 1.55), 0.2, g, 0.1, z=0.12); both(lambda s: blade(P(s * 172, 1.13), P(s * 160, 1.45), 0.14, g, 0.08, s * 0.1, z=0.1))
    stone(P(180, 1.2), 0.08, 0.08, (1, 0.82, 0.42), g, 8, z=0.2)
    return (1, 0.86, 0.5), 0.75


def blue():  # breaking waves
    s1, s2 = metal((0.5, 0.72, 0.9), (0.02, 0.07, 0.18)), metal((0.08, 0.26, 0.62), (0.005, 0.02, 0.09), 0.2); base(s1, s2, 0.12)
    def side(s):
        for k, a in enumerate((150, 112, 74, 38)):
            q = 0.2 - k * 0.012; c = P(s * (a - 12), 1.3)
            blade(P(s * (a + 26), 1.12), P(s * (a - 8), 1.3 + q), 0.17, s2, 0.09, s * 0.16, 0.5, 0.3, z=0.05)
            curl(c, q, (a - 12) * s, 1.25, s1, 0.042, 0.13, s)
            blade(P(s * (a + 12), 1.13), P(s * (a - 26), 1.2), 0.1, s1, 0.08, s * 0.06, z=0.1)
        blade(P(s * 178, 1.12), P(s * 162, 1.58), 0.16, s1, 0.09, s * -0.14, z=0.1)
    both(side)
    both(lambda s: blade((s * 0.05, 1.12), (s * 0.23, 1.62), 0.1, s1, 0.09, s * 0.22, z=0.14))
    blade((0, 1.12), (0, 1.69), 0.11, s1, 0.09, z=0.12)
    stone((0, 1.27), 0.13, 0.19, SAPPHIRE, s1, 8, z=0.2, glow=2.4); stone(P(180, 1.27), 0.1, 0.16, SAPPHIRE, s1, 6, z=0.16, glow=2.4)
    return (0.06, 0.35, 1), 0.8


def black():  # horns and thorns
    d, v = metal((0.17, 0.15, 0.2), (0.01, 0.008, 0.015), 0.28, 0.3), metal((0.42, 0.34, 0.5), (0.03, 0.02, 0.05), 0.3); base(v, d, 0.15)
    def side(s):
        blade(P(s * 12, 1.15), (s * 0.5, 1.69), 0.27, d, 0.16, s * -0.42, 0.25, 0.8, z=0.1, hook=s * -0.25)
        blade(P(s * 30, 1.15), (s * 1.12, 1.45), 0.2, v, 0.13, s * -0.3, 0.25, 0.8, z=0.08)
        for k, a in enumerate((58, 78, 98, 118, 138)):
            blade(P(s * a, 1.13), P(s * (a - 13), 1.6 - (k % 2) * 0.17), 0.17, d if k % 2 == 0 else v, 0.13, s * 0.16, 0.2, 0.9, z=0.05)
        blade(P(s * 170, 1.12), P(s * 150, 1.55), 0.19, d, 0.12, s * 0.22, z=0.08)
        stone(P(s * 88, 1.17), 0.045, 0.08, AMETHYST, v, 4, glow=3)
        stone(P(s * 128, 1.17), 0.04, 0.07, AMETHYST, v, 4, glow=3)
    both(side)
    blade(P(180, 1.1), P(180, 1.68), 0.24, d, 0.14, z=0.12)
    plate([(-0.2, 1.4), (0.2, 1.4), (0.15, 1.18), (0, 1.02), (-0.15, 1.18)], v, 0.14, 0.09, 0.03)
    cutstone([(0, 1.36), (0.11, 1.29), (0, 1.08), (-0.11, 1.29)], AMETHYST, 0.24, 0.1, 3); stone(P(180, 1.24), 0.07, 0.13, AMETHYST, v, 4, z=0.24, glow=3)
    return (0.42, 0.06, 1), 0.85


def red():  # a crown of fire
    b, c = metal((0.4, 0.13, 0.05), (0.03, 0.006, 0.002), 0.3), metal((1, 0.42, 0.1), (0.25, 0.02, 0.0), 0.22); base(c, b, 0.13)
    hot = jewel((1, 0.2, 0.01), 2.2, 0.3)
    def side(s):
        for k in range(8):
            a = 158 - k * 19
            blade(P(s * a, 1.1), P(s * (a - 20), 1.62 - (k % 2) * 0.17), 0.24, c if k % 2 else b, 0.11, s * 0.25, 0.3, 0.5, z=0.04 + 0.02 * (k % 2), hook=s * -0.3)
            blade(P(s * (a - 2), 1.13), P(s * (a - 16), 1.42 - (k % 2) * 0.08), 0.09, hot, 0.05, s * 0.2, z=0.17, hook=s * -0.2)
    both(side)
    both(lambda s: blade((s * 0.08, 1.12), (s * 0.27, 1.6), 0.18, c, 0.12, s * -0.2, z=0.12, hook=s * 0.25))
    blade((0, 1.1), (0, 1.7), 0.3, c, 0.13, z=0.1); stone((0, 1.27), 0.12, 0.18, RUBY, c, 6, z=0.24, glow=2.6)
    blade(P(180, 1.1), P(180, 1.6), 0.26, b, 0.12, z=0.1); stone(P(180, 1.23), 0.09, 0.13, RUBY, c, 6, z=0.2, glow=2.6)
    return (1, 0.17, 0.02), 0.95


def green():  # antlers and leaves
    w, l1, l2 = metal((0.42, 0.25, 0.1), (0.03, 0.015, 0.005), 0.4), metal((0.2, 0.62, 0.14), (0.01, 0.07, 0.01), 0.28), metal((0.5, 0.75, 0.2), (0.03, 0.1, 0.01), 0.28); g = metal((0.85, 0.66, 0.28)); base(g, w, 0.1)
    def side(s):
        wire([P(s * (180 - i * 3), 1.2 + 0.05 * math.sin(i * 0.75)) for i in range(54)], 0.045, w, 0.1, lambda t: 1.1 - 0.5 * t)
        for k in range(9):
            a = 168 - k * 16.5
            blade(P(s * a, 1.2), P(s * (a - 13), 1.53 - 0.03 * (k % 2)), 0.2, l1 if k % 2 else l2, 0.08, s * 0.13, 0.42, 0.25, z=0.1)
            if k % 2: blade(P(s * a, 1.2), P(s * (a - 17), 1.11), 0.12, l2, 0.07, s * -0.08, 0.42, 0.25, z=0.13)
        horn = lambda a, b, w_, bend, z=0.14: blade(a, b, w_, g, 0.11, bend, 0.1, 0.95, z=z)
        horn((s * 0.09, 1.2), (s * 0.72, 1.69), 0.12, s * -0.28); horn((s * 0.3, 1.31), (s * 0.27, 1.62), 0.08, s * 0.1); horn((s * 0.48, 1.42), (s * 0.5, 1.7), 0.07, s * 0.08); horn((s * 0.4, 1.36), (s * 0.84, 1.38), 0.08, s * -0.12)
    both(side)
    stone((0, 1.24), 0.13, 0.17, EMERALD, g, 6, z=0.22, glow=1.9); stone(P(180, 1.24), 0.12, 0.12, EMERALD, g, 8, z=0.18, glow=1.9)
    both(lambda s: blade(P(s * 174, 1.25), P(s * 163, 1.62), 0.17, l1, 0.08, s * 0.1, 0.42, 0.25, z=0.12))
    return (0.1, 0.9, 0.12), 0.7


def five():  # a stone of every color
    g, o = metal(GOLD), metal(OLD); base(g, o, 0.13)
    for i, c in enumerate(((1, 0.86, 0.55), SAPPHIRE, AMETHYST, RUBY, EMERALD)):
        a = i * 72; k = 1.25 if i == 0 else 1
        for s in (1, -1):
            blade(P(a + s * 8, 1.13), P(a + s * 33, 1.33), 0.16, g, 0.1, s * 0.16, z=0.08)
            blade(P(a + s * 5, 1.3), P(a + s * 15, 1.6), 0.12, g, 0.09, s * -0.16, z=0.08)
            curl(P(a + s * 24, 1.27), 0.1, a + s * 24, 1.1, o, 0.03, 0.08, -s)
        blade(P(a, 1.3), P(a, 1.7), 0.15, g, 0.1, z=0.07)
        stone(P(a, 1.28), 0.14 * k, 0.14 * k, c, g, 8, a, z=0.2, glow=2.2)
        ball(P(a + 36, 1.2), 0.055, g, 0.1)
    return (1, 0.72, 0.3), 0.6


def pod():  # the last castle standing
    t, d, g = metal((0.55, 0.47, 0.36), (0.05, 0.035, 0.02), 0.42), metal((0.24, 0.2, 0.17), (0.02, 0.015, 0.01), 0.45), metal(GOLD); base(g, d, 0.14)
    for i in range(24):
        a = i * 15 + 7.5
        if 40 < a < 320 and not 150 < a < 210: band(a - 6.3, a + 6.3, lambda q: 1.16, lambda q: 1.33 if i % 2 else 1.26, 0.09, t, 0.05, 6, False)
    def tower(x, y, w, h, z):
        plate([(x - w, y), (x - w, y + h), (x + w, y + h), (x + w, y)], t, z, 0.12, 0.02)
        for k in (-1, 0, 1): plate([(x + k * w * 0.85 - w * 0.26, y + h), (x + k * w * 0.85 - w * 0.26, y + h + 0.09), (x + k * w * 0.85 + w * 0.26, y + h + 0.09), (x + k * w * 0.85 + w * 0.26, y + h)], t, z, 0.13, 0.012)
        plate([(x - w * 1.25, y + h - 0.05), (x - w * 1.25, y + h + 0.01), (x + w * 1.25, y + h + 0.01), (x + w * 1.25, y + h - 0.05)], g, z + 0.06, 0.09, 0.012)
        cutstone([(x - w * 0.3, y + h * 0.35), (x - w * 0.3, y + h * 0.65), (x, y + h * 0.8), (x + w * 0.3, y + h * 0.65), (x + w * 0.3, y + h * 0.35)], (1, 0.5, 0.06), z + 0.13, 0.03, 3)
    both(lambda s: tower(s * 0.31, 1.08, 0.105, 0.3, 0.08)); both(lambda s: tower(s * 0.57, 0.98, 0.085, 0.24, 0.05)); tower(0, 1.08, 0.15, 0.46, 0.12)
    def side(s):
        red_ = metal((0.6, 0.03, 0.03), (0.08, 0, 0), 0.45)
        x, y = P(s * 90, 1.36)
        plate([(x - 0.12, y + 0.2), (x + 0.12, y + 0.2), (x + 0.12, y - 0.2), (x, y - 0.1), (x - 0.12, y - 0.2)], red_, 0.14, 0.03, 0.01); wire([(x - 0.17, y + 0.21), (x + 0.17, y + 0.21)], 0.03, g, 0.18); ball((x, y + 0.05), 0.045, g, 0.17)
        blade(P(s * 176, 1.14), P(s * 150, 1.45), 0.2, g, 0.1, s * 0.2, z=0.08)
    both(side)
    plate([(-0.2, -1.1), (0.2, -1.1), (0.2, -1.36), (0, -1.6), (-0.2, -1.36)], g, 0.12, 0.09, 0.03); cutstone([(0, -1.17), (0.11, -1.24), (0.09, -1.36), (0, -1.48), (-0.09, -1.36), (-0.11, -1.24)], RUBY, 0.22, 0.09, 2)
    return (1, 0.45, 0.12), 0.4


BOLT = [(0.05, 0.5), (-0.17, 0.02), (-0.02, 0.06), (-0.09, -0.42), (0.17, 0.13), (0.02, 0.09)]


def quick():  # lightning
    d, y = metal((0.2, 0.2, 0.27), (0.015, 0.015, 0.03), 0.25), metal((1, 0.78, 0.22), (0.2, 0.1, 0.0), 0.2); base(y, d, 0.14)
    def side(s):
        for k, a in enumerate((34, 66, 98, 130)):
            blade(P(s * (a + 13), 1.12), P(s * (a - 15), 1.58 - 0.04 * k), 0.2, d, 0.11, s * 0.1, 0.25, 0.8, z=0.05)
            b = [(x * s, q) for x, q in BOLT]
            plate(turned(b, s * (a - 32), P(s * a, 1.33), 0.72 - 0.05 * k), y, 0.15, 0.07, 0.015)
        blade(P(s * 174, 1.12), P(s * 153, 1.55), 0.17, y, 0.1, s * 0.12, z=0.09)
    both(side)
    both(lambda s: blade((s * 0.12, 1.14), (s * 0.4, 1.57), 0.16, y, 0.11, s * -0.1, z=0.09))
    plate(turned(BOLT, 0, (0, 1.32), 1.0), y, 0.2, 0.06, 0.018)
    cutstone(turned(BOLT, 0, (0, 1.32), 0.72), (1, 0.8, 0.12), 0.27, 0.05, 2.6)
    stone(P(180, 1.26), 0.1, 0.17, (1, 0.72, 0.05), y, 4, z=0.17, glow=2.4)
    return (1, 0.75, 0.1), 0.8


def long():  # a compass for a long road
    st, d, g = metal(STEEL, rough=0.28), metal((0.2, 0.27, 0.32), (0.01, 0.02, 0.03), 0.35), metal((0.8, 0.62, 0.36)); base(g, d, 0.15)
    for i in range(36):
        if i % 9: band(i * 10 - 3.4, i * 10 + 3.4, lambda q: 1.19, lambda q: 1.27 if i % 3 else 1.33, 0.09, st, 0.04, 5, False)
    ring([(1.35, 0.0), (1.355, 0.06), (1.375, 0.08), (1.395, 0.06), (1.4, 0)], g)
    for i in range(8):
        a = i * 45; big = i % 2 == 0
        if big:
            blade(P(a, 1.13), P(a, 1.7 if i == 0 else 1.6), 0.24, st, 0.13, 0, 0.32, 0.25, z=0.09)
            if i: stone(P(a, 1.27), 0.05, 0.09, (0.05, 0.75, 0.8), g, 4, a, z=0.21, glow=2)
        else: blade(P(a, 1.15), P(a, 1.52), 0.15, g, 0.1, 0, 0.32, 0.25, z=0.07)
    both(lambda s: blade(P(s * 6, 1.22), P(s * 21, 1.5), 0.13, g, 0.09, s * -0.12, z=0.1))
    stone((0, 1.27), 0.12, 0.17, (0.05, 0.75, 0.8), g, 4, z=0.23, glow=2.2)
    return (0.1, 0.75, 0.85), 0.5


def hit():  # iron, axes and spikes
    d, st, r = metal(DARK, (0.008, 0.008, 0.01), 0.32, 0.3), metal((0.45, 0.45, 0.48), (0.03, 0.03, 0.035), 0.25, 0.3), jewel((1, 0.05, 0.01), 2.4, 0.3); base(st, d, 0.17)
    def side(s):
        ax = [(0, 0.1), (0.13, 0.17), (0.26, 0.36), (0.36, 0.2), (0.39, 0), (0.36, -0.2), (0.26, -0.36), (0.13, -0.17), (0, -0.1)]
        plate([(s * (1.2 + x), y + 0.05) for x, y in ax], st, 0.08, 0.09, 0.035)
        blade((s * 1.13, 0.05), (s * 1.5, 0.05), 0.1, d, 0.08, z=0.17)
        for a, q, w in ((26, 1.62, 0.24), (48, 1.55, 0.2), (122, 1.55, 0.2), (143, 1.62, 0.24), (162, 1.5, 0.2)):
            blade(P(s * a, 1.13), P(s * a, q), w, d, 0.16, 0, 0.05, 0.9, z=0.05, point=1); band(s * (a - 5), s * (a + 5), lambda t: 1.17, lambda t: 1.27, 0.07, st, 0.1, 6, False)
        for a in (36, 60, 110, 133): ball(P(s * a, 1.17), 0.04, st, 0.1)
        wire([P(s * a, 1.17 + (0.03 if k % 2 else -0.02)) for k, a in enumerate(range(62, 110, 6))], 0.014, r, 0.115)
    both(side)
    both(lambda s: blade((s * 0.12, 1.14), (s * 0.3, 1.66), 0.2, st, 0.14, s * -0.18, 0.1, 0.9, z=0.1))
    plate([(-0.24, 1.44), (0, 1.52), (0.24, 1.44), (0.2, 1.2), (0, 1.04), (-0.2, 1.2)], d, 0.14, 0.1, 0.03); cutstone([(-0.14, 1.36), (0, 1.41), (0.14, 1.36), (0.11, 1.23), (0, 1.13), (-0.11, 1.23)], RUBY, 0.25, 0.1, 2.6)
    blade(P(180, 1.1), P(180, 1.7), 0.28, st, 0.16, 0, 0.08, 0.9, z=0.1, point=1); stone(P(180, 1.24), 0.07, 0.1, RUBY, d, 4, z=0.27, glow=2.6)
    return (1, 0.07, 0.03), 0.7


def streak():  # five stars over golden wings
    g, o, n = metal(GOLD), metal(OLD), metal((0.1, 0.16, 0.4), (0.01, 0.015, 0.05), 0.25); base(g, n, 0.13)
    for k in range(-2, 3):
        a, q = k * 24, (0.27, 0.2, 0.17)[abs(k)]; at = P(a, 1.36 if k else 1.4)
        plate(turned(STAR, a, at, q), g, 0.14, 0.07, 0.02); cutstone(turned(STAR, a, at, q * 0.68), (1, 0.62, 0.08), 0.22, 0.07, 2.2)
        if k < 2: band(a + 7, a + 17, lambda t: 1.17, lambda t: 1.24, 0.08, g, 0.05, 8, False)
    def side(s):
        for k in range(6):
            a = 168 - k * 15
            blade(P(s * a, 1.12), P(s * (a - 27), 1.56 - k * 0.025), 0.18, g if k % 2 == 0 else o, 0.09, s * 0.17, 0.5, 0.6, z=0.05 + k * 0.012, point=0.6)
    both(side)
    blade(P(180, 1.12), P(180, 1.62), 0.2, g, 0.1, z=0.13); stone(P(180, 1.25), 0.1, 0.13, SAPPHIRE, g, 6, z=0.2, glow=2.2)
    return (1, 0.6, 0.1), 0.7


def decks():  # a hand of cards
    g, p, v = metal(GOLD), metal((0.3, 0.12, 0.6), (0.02, 0.005, 0.06), 0.24), metal((0.55, 0.42, 0.85), (0.05, 0.02, 0.12), 0.25); base(g, p, 0.13)
    card = [(-0.12, 0), (-0.12, 0.38), (0.12, 0.38), (0.12, 0)]
    for z, k in enumerate((-2, 2, -1, 1, 0)):
        c = turned(card, k * 19, (k * 0.1, 1.17 - abs(k) * 0.03), 1.18)
        plate(c, g, 0.06 + z * 0.035, 0.03, 0.012); m = (sum(q[0] for q in c) / 4, sum(q[1] for q in c) / 4)
        plate([(m[0] + (x - m[0]) * 0.8, m[1] + (y - m[1]) * 0.86) for x, y in c], p, 0.085 + z * 0.035, 0.02, 0.006)
        cutstone(turned([(0, 0.075), (0.05, 0), (0, -0.075), (-0.05, 0)], k * 19, m, 1.2), AMETHYST if k else (1, 0.8, 0.5), 0.11 + z * 0.035, 0.035, 2.6)
    def side(s):
        for a, q in ((62, 0.17), (100, 0.2), (138, 0.17)):
            blade(P(s * (a + 24), 1.13), P(s * (a - 4), 1.32 + q * 0.8), 0.15, v, 0.09, s * 0.16, 0.5, 0.3, z=0.06); curl(P(s * (a - 6), 1.3), q * 0.85, s * (a - 6), 1.2, g, 0.035, 0.12, s)
        blade(P(s * 174, 1.13), P(s * 155, 1.52), 0.16, g, 0.09, s * 0.16, z=0.1)
    both(side)
    stone(P(180, 1.27), 0.12, 0.18, AMETHYST, g, 6, z=0.18, glow=2.6)
    return (0.5, 0.15, 1), 0.7


def hundred():  # a crown of ice and gold
    s1, g = metal((0.86, 0.9, 0.96), (0.1, 0.13, 0.2), 0.16), metal(GOLD); base(g, s1, 0.14)
    ice = lambda p0, p1, w, bend=0, z=0.05: blade(p0, p1, w, jewel((0.25, 0.68, 1), 0.75), 0.13, bend, 0.3, 0.6, z=z, n=5, point=1)
    def side(s):
        for k in range(7):
            a = 150 - k * 15.5
            ice(P(s * a, 1.14), P(s * (a - 15), 1.67 - (k % 2) * 0.16), 0.17, s * 0.05)
            blade(P(s * (a + 4), 1.12), P(s * (a - 18), 1.4), 0.14, g if k % 2 else s1, 0.1, s * 0.14, 0.45, 0.5, z=0.12)
        blade(P(s * 175, 1.12), P(s * 152, 1.6), 0.18, g, 0.11, s * 0.2, z=0.12)
        blade((s * 0.13, 1.16), (s * 0.4, 1.55), 0.15, g, 0.11, s * -0.16, z=0.13); ball((s * 0.4, 1.56), 0.045, s1, 0.15)
        blade((s * 0.05, 1.2), (s * 0.2, 1.63), 0.13, g, 0.11, s * -0.1, z=0.14); ball((s * 0.2, 1.63), 0.04, s1, 0.17)
        stone(P(s * 90, 1.2), 0.07, 0.12, (0.6, 0.9, 1), g, 6, z=0.2, glow=1.8)
    both(side)
    blade((0, 1.15), (0, 1.7), 0.17, g, 0.12, z=0.15); band(-19, 19, lambda t: 1.1, lambda t: 1.22, 0.11, g, 0.12)
    stone((0, 1.32), 0.13, 0.17, (0.6, 0.9, 1), s1, 8, z=0.27, glow=2); stone(P(180, 1.28), 0.13, 0.19, (0.6, 0.9, 1), g, 6, z=0.2, glow=2)
    return (0.35, 0.75, 1), 0.95


FRAMES = [first, person, white, blue, black, red, green, five, pod, quick, long, hit, streak, decks, hundred]


# ---------- light, camera, picture ----------
def studio():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear()
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type, c.ortho_scale = 'ORTHO', 2 * SPAN
    o = bpy.data.objects.new('c', c); o.location.z = 6; s.collection.objects.link(o); s.camera = o
    # metal shows what stands round it: a bright sky above the top edge, a warm glow below, dark between
    w = s.world = bpy.data.worlds.new('w'); w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    co, sep, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(co.outputs['Generated'], sep.inputs[0]); add = n.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = add.inputs[2].default_value = 0.5
    l.new(sep.outputs[1], add.inputs[0]); l.new(add.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    e[0].position, e[0].color = 0.05, (0.5, 0.28, 0.14, 1); e[1].position, e[1].color = 0.95, (1.6, 1.75, 2.0, 1)
    for at, col in ((0.3, (0.05, 0.05, 0.07, 1)), (0.52, (0.16, 0.17, 0.2, 1)), (0.66, (0.9, 0.95, 1.05, 1)), (0.78, (0.35, 0.4, 0.5, 1))): e.new(at).color = col
    l.new(r.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = 1.1
    for at, size, watts, col in (((-2.5, 3.2, 3.2), 1.6, 190, (1, 0.96, 0.9)), ((3, -1.5, 2.2), 1.2, 45, (0.7, 0.82, 1)), ((0, 0.6, 5), 0.8, 30, (1, 1, 1))):
        d = bpy.data.lights.new('l', 'AREA'); d.size, d.energy, d.color = size, watts, col
        q = bpy.data.objects.new('l', d); q.location = at; q.rotation_euler = (-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(q)


def shoot(path):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.film_transparent = True
    r.resolution_x = r.resolution_y = PX; r.threads_mode, r.threads = 'FIXED', int(os.environ.get('CORES', '3'))
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = SAMPLES, True, 5
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = 'OPEN_EXR', 'RGBA', '32'
    r.filepath = path; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(path); a = np.empty(PX * PX * 4, np.float32); i.pixels.foreach_get(a)
    return a.reshape(PX, PX, 4)[::-1]


def blur(a, r):
    """a wide soft blur of a float picture between 0 and 1"""
    big = Image.fromarray((np.clip(a, 0, 1) * 65535 / 256).astype(np.uint8)); return np.asarray(big.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def develop(a, color, aura):
    """the tone curve, light that spills from the stones, and the aura behind the metal"""
    rgb, al = a[..., :3], np.clip(a[..., 3], 0, 1); k = PX / 640
    y, x = np.mgrid[0:PX, 0:PX]; q = np.hypot(x - PX / 2 + 0.5, y - PX / 2 + 0.5) / (PX / 2) * SPAN
    al = al * np.clip((q - 0.985) / (2 * SPAN / PX), 0, 1)  # what lies behind the portrait, as the swords do
    lum = rgb.max(-1); hot = np.clip((rgb - 0.55) * 0.8, 0, 1) * (rgb.max(-1) > 1.35 * (rgb.min(-1) + 0.12))[..., None]
    spill = sum(np.stack([blur(hot[..., c], r * k) for c in range(3)], -1) * g for r, g in ((5, 0.8), (16, 1.0), (38, 1.1)))
    # the portrait stays clear, and nothing is cut off at the picture's edge
    room = np.clip((q - 0.9) / 0.14, 0, 1) * np.clip((SPAN - np.maximum(abs(x - PX / 2), abs(y - PX / 2)) / (PX / 2) * SPAN) / 0.22, 0, 1)
    halo = (blur(al, 9 * k) * 0.55 + blur(al, 26 * k) * 0.75) * aura * room
    v = np.clip(rgb, 0, None) * 0.84; light = np.clip(v * (2.51 * v + 0.03) / (v * (2.43 * v + 0.59) + 0.14), 0, 1) ** (1 / 2.2)
    grey = light.mean(-1, keepdims=True); light = np.clip(grey + (light - grey) * 1.22, 0, 1)
    under = np.clip(np.array(color) ** (1 / 2.2), 0, 1); glow = np.clip(spill ** (1 / 1.6), 0, 1) * room[..., None]
    ga = np.clip(halo + glow.max(-1) * 0.9, 0, 0.92); ga = ga * (1 - al)
    # a dark seam under the metal lifts it off any background
    seam = np.clip(blur(al, 3.5 * k) * 1.1, 0, 1) * (1 - al) * room * 0.55
    front = light + glow * 0.22 * al[..., None]
    out = al + (1 - al) * (seam + (1 - seam) * ga)
    c = (front * al[..., None] + under * (ga * (1 - seam))[..., None]) / np.maximum(out, 1e-4)[..., None]
    return Image.fromarray((np.clip(np.dstack([c, out]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    want = sys.argv[1:] or [f.__name__ for f in FRAMES]
    for f in FRAMES:
        if f.__name__ not in want: continue
        studio(); color, aura = f()
        pic = develop(shoot(f'{OUT}/{f.__name__}.exr'), color, aura)
        pic.resize((288, 288), Image.LANCZOS).save(f'{OUT}/{f.__name__}.webp', quality=82, method=6)
        os.remove(f'{OUT}/{f.__name__}.exr'); print('made', f.__name__, flush=True)
