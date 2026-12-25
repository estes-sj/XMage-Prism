"""A great northern wolf asleep, curled up with its nose under its tail. `python wolf.py out.png` makes a portrait of it."""
import os
import random
import sys
from kit import *
from kit import _shoot


REAL = bool(os.environ.get('REAL'))


def painted():
    """grey fur in strands that run along the body (see strands): dark on the back, pale below"""
    m = bpy.data.materials.new('coat'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; L = t.links.new

    def N(kind, **at):
        q = t.nodes.new('ShaderNode' + kind)
        for k, v in at.items():
            q.inputs[k].default_value = v
        return q

    def sum_(a, k, c):
        q = N('Math'); q.operation = 'MULTIPLY_ADD'; L(a, q.inputs[0]); q.inputs[1].default_value = k
        if isinstance(c, float):
            q.inputs[2].default_value = c
        else:
            L(c, q.inputs[2])
        return q.outputs[0]
    uv, g, sep = N('UVMap'), N('NewGeometry'), N('SeparateXYZ'); uv.uv_map = 'UVMap'; L(g.outputs['Normal'], sep.inputs[0])
    fine, lock, patch = N('TexNoise', Scale=1.0, Detail=3), N('TexNoise', Scale=0.3, Detail=3), N('TexNoise', Scale=4.0, Detail=3)
    L(uv.outputs[0], fine.inputs['Vector']); L(uv.outputs[0], lock.inputs['Vector']); L(g.outputs['Position'], patch.inputs['Vector'])
    hair = sum_(fine.outputs[0], 0.55, sum_(lock.outputs[0], 0.75, -0.65)); tone_ = sum_(hair, 1.1, sum_(sep.outputs['Z'], -0.32, sum_(patch.outputs[0], 0.35, 0.28)))
    c = N('ValToRGB'); r = c.color_ramp.elements; r[0].position, r[0].color, r[1].position, r[1].color = 0.02, (0.022, 0.022, 0.027, 1), 0.85, (0.62, 0.57, 0.5, 1); q = r.new(0.35); q.color = (0.13, 0.125, 0.125, 1)
    L(tone_, c.inputs[0]); L(c.outputs[0], b.inputs['Base Color'])
    u = N('Bump', Strength=1.0, Distance=0.025); L(hair, u.inputs['Height']); L(u.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.95
    return m


def strands(o, n=24):
    """lays the coat's strands along a loft of rings with n points: across is fine, along is long"""
    m = o.data; uv = m.uv_layers.get('UVMap') or m.uv_layers.new(name='UVMap'); m.uv_layers.active = uv
    co = [v.co for v in m.vertices]; k = len(co) // n; far = [0.0]
    for i in range(1, k):
        far.append(far[-1] + (sum((co[i * n + j] for j in range(n)), Vector()) / n - sum((co[(i - 1) * n + j] for j in range(n)), Vector()) / n).length)
    for f in m.polygons:
        at = [v % n for v in f.vertices]; seam = max(at) - min(at) > n / 2
        for l, v, a in zip(f.loop_indices, f.vertices, at):
            uv.data[l].uv = ((a + n if seam and a < n / 2 else a) * 3.2, far[min(k - 1, v // n)] * 11)


def fur(o, n, long, mats, r, lean=0.1, along=None, pale=lambda p: 0):
    """tufts all over a body that lie the way it runs: `along` gives that way at a point"""
    if REAL:  # tufts are too small for the picture of a room to walk in: a thicker body with a painted coat
        strands(o, 16 if along is not None and long == 0.05 and n < 9000 else 24); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('v', 'CLOUDS'); t.noise_scale = 0.16; d.texture, d.strength, d.mid_level, d.texture_coords = t, long * 0.42, 0.0, 'GLOBAL'; return
    m = o.data; o.data.calc_loop_triangles()
    tri = [(m.vertices[t.vertices[0]].co, m.vertices[t.vertices[1]].co, m.vertices[t.vertices[2]].co, m.vertices[t.vertices[0]].normal, t.area) for t in m.loop_triangles]
    v, f, k = [], [], []
    for a, b, c, nn, _ in r.choices(tri, [t[4] for t in tri], k=n):
        u, w = sorted((r.random(), r.random())); p = a * u + b * (w - u) + c * (1 - w); nn = (b - a).cross(c - a).normalized()
        if nn.dot(p - along[1](p)) < 0:
            nn = -nn
        d = along[0](p); d = (d - nn * d.dot(nn)).normalized() + Vector((r.gauss(0, 0.16), r.gauss(0, 0.16), r.gauss(0, 0.1)))
        s = d.cross(nn).normalized() * long * r.uniform(0.04, 0.07); l = long * r.uniform(0.7, 1.25)
        q = [p - nn * 0.012 + s, p - nn * 0.012 - s, p + d * l * 0.55 + nn * lean * l * 0.55 - s * 0.75, p + d * l * 0.55 + nn * lean * l * 0.55 + s * 0.75, p + d * l + nn * lean * l * 0.6]
        i = len(v); v += [tuple(x) for x in q]; f += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        # dark on the back, pale toward the belly and the feet
        k += [min(len(mats) - 1, max(0, int((1.15 - nn.z) * len(mats) * 0.62 + pale(p) + r.gauss(0, 0.3))))] * 2
    g = bpy.data.meshes.new('coins fur'); g.from_pydata(v, [], f)
    for x in mats:
        g.materials.append(x)
    g.polygons.foreach_set('material_index', k); q = bpy.data.objects.new('coins fur', g); q.matrix_world = o.matrix_world; bpy.context.scene.collection.objects.link(q)


def wolf():
    r = random.Random(8)
    skin, nose = painted() if REAL else plain((0.07, 0.065, 0.065), 0.9), plain((0.012, 0.01, 0.01), 0.25)
    coat = [plain(c, 0.8) for c in ((0.05, 0.05, 0.057), (0.115, 0.11, 0.112), (0.23, 0.215, 0.2), (0.42, 0.39, 0.345), (0.66, 0.62, 0.56))]

    def body(rings, n, long, k=8, mats=coat, back=True):
        pts = smooth(rings, k); o = loft(pts, skin, 24); c = [Vector(q[:3]) for q in pts]
        near = lambda p: min(range(len(c)), key=lambda i: (c[i] - p).length_squared)
        way = lambda p: (c[max(0, near(p) - 1)] - c[min(len(c) - 1, near(p) + 1)]) * (1 if back else -1)
        fur(o, n * 4, long, mats, r, along=(lambda p: way(p).normalized(), lambda p: c[near(p)])); return o
    # the back runs in a ring from the rump round to the neck; the head comes to lie on the tail
    ring_ = lambda a, q, z, w, h: (q * 0.8 * math.cos(math.radians(a)), q * math.sin(math.radians(a)) * 0.62, z * 1.12, w, h * 1.12)
    body([ring_(-28, 0.72, 0.22, 0.16, 0.18), ring_(-8, 0.74, 0.3, 0.29, 0.29), ring_(22, 0.76, 0.35, 0.33, 0.35), ring_(58, 0.78, 0.35, 0.31, 0.34), ring_(95, 0.79, 0.37, 0.34, 0.37), ring_(132, 0.77, 0.39, 0.36, 0.39), ring_(165, 0.7, 0.36, 0.3, 0.33), ring_(192, 0.62, 0.3, 0.23, 0.25), ring_(212, 0.55, 0.27, 0.17, 0.19)], 9000, 0.15)
    body([(-0.4, 0.06, 0.16, 0.05, 0.05), (-0.25, 0.04, 0.2, 0.26, 0.2), (0.1, 0.0, 0.22, 0.32, 0.22), (0.4, -0.02, 0.2, 0.26, 0.2), (0.5, -0.02, 0.2, 0.05, 0.05)], 1500, 0.13, mats=coat[1:])  # belly
    body([(0.5, 0.06, 0.34, 0.2, 0.2), (0.4, -0.2, 0.24, 0.25, 0.22), (0.14, -0.38, 0.1, 0.13, 0.1), (-0.06, -0.4, 0.07, 0.08, 0.06)], 1700, 0.1)  # a hind leg, folded
    for x, y in ((-0.02, -0.12), (0.06, -0.24)):  # the forelegs under its chin
        body([(-0.52, 0.12, 0.16, 0.13, 0.12), (-0.24, y + 0.03, 0.09, 0.085, 0.075), (x, y, 0.07, 0.075, 0.06), (x + 0.12, y - 0.02, 0.055, 0.07, 0.05)], 700, 0.07, back=False)
    # the head: broad between the ears, a long muzzle, eyes shut
    with placed((-0.36, -0.42, 0.4), (0.0, 0.2, math.radians(-26)), 1.45):
        o = [loft(smooth([(-0.34, 0.03, 0.0, 0.03, 0.03), (-0.31, 0.03, 0.01, 0.12, 0.11), (-0.23, 0.02, 0.03, 0.17, 0.16), (-0.1, 0.0, 0.05, 0.175, 0.16), (0.03, 0, 0.035, 0.14, 0.125), (0.13, 0, 0.0, 0.088, 0.085), (0.22, 0, -0.02, 0.074, 0.068), (0.29, 0, -0.03, 0.06, 0.052), (0.32, 0, -0.03, 0.02, 0.02)], 6), skin, 24)]
        fur(o[0], 11000, 0.05, coat[1:], r, 0.08, pale=lambda p: 1.6 * (p.z < 0.06) + 0.9 * (p.x > 0.12), along=(lambda p: Vector((-1, 0.35 * (1 if p.y > 0 else -1), 0.1)).normalized(), lambda p: Vector((p.x, 0, 0.0))))
        ball((0.322, 0, -0.008), 0.036, nose, 0.85)
        for k in (-1, 1):
            pipe(smooth([(0.045, k * 0.115, 0.045), (0.085, k * 0.108, 0.03), (0.12, k * 0.085, 0.035)], 5), 0.0085, nose)  # the closed lid
            e = loft(smooth([(-0.1, k * 0.105, 0.16, 0.07, 0.035), (-0.125, k * 0.13, 0.245, 0.05, 0.026), (-0.15, k * 0.142, 0.335, 0.006, 0.006)], 5), skin, 16)
            fur(e, 1500, 0.05, coat[:3], r, 0.12, along=(lambda p: Vector((-0.2, 0.1, 1)).normalized(), lambda p: Vector((-0.12, k * 0.12, p.z))))
    # the brush, laid round its feet up to its nose
    body([(0.66, -0.1, 0.2, 0.09, 0.09), (0.7, -0.36, 0.16, 0.14, 0.13), (0.5, -0.57, 0.14, 0.17, 0.14), (0.2, -0.66, 0.13, 0.16, 0.13), (-0.08, -0.68, 0.12, 0.1, 0.1), (-0.24, -0.68, 0.11, 0.03, 0.03)], 3600, 0.19, back=False)


if __name__ == '__main__':
    reset((-0.5, -3.0, 2.9), (0, -0.1, 0.2), 50)
    world((0.3, 0.32, 0.4), 0.4)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.1, 0.09, 0.085), 0.9), bevel=0)
    lamp((-2.4, -1.6, 1.6), 90, (1, 0.6, 0.32), 'steady', 0.5); lamp((1.5, 2.0, 2.6), 90, (0.6, 0.72, 1), 'steady', 0.6); lamp((0.6, -2.8, 2.6), 45, (1, 0.85, 0.7), 'steady', 0.8)
    wolf()
    from PIL import Image
    a = _shoot('/tmp/wolf.exr', 800, 560, 14)
    Image.fromarray((tone(a * 1.3) * 255).astype(np.uint8)).save(sys.argv[1])
