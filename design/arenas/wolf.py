"""A great northern wolf asleep, curled up with its nose under its tail. `python wolf.py out.png` makes a portrait of it."""
import random
import sys
from kit import *
from kit import _shoot


def fur(o, n, long, mats, r, lean=0.1, along=None):
    """tufts all over a body that lie the way it runs: `along` gives that way at a point"""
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
        k += [min(len(mats) - 1, max(0, int((1.15 - nn.z) * len(mats) * 0.62 + r.gauss(0, 0.3))))] * 2
    g = bpy.data.meshes.new('coins fur'); g.from_pydata(v, [], f)
    for x in mats:
        g.materials.append(x)
    g.polygons.foreach_set('material_index', k); q = bpy.data.objects.new('coins fur', g); q.matrix_world = o.matrix_world; bpy.context.scene.collection.objects.link(q)


def wolf():
    r = random.Random(8)
    skin, nose = plain((0.07, 0.065, 0.065), 0.9), plain((0.012, 0.01, 0.01), 0.25)
    coat = [plain(c, 0.8) for c in ((0.12, 0.12, 0.135), (0.24, 0.24, 0.25), (0.4, 0.39, 0.39), (0.6, 0.58, 0.55), (0.75, 0.73, 0.69))]

    def body(rings, n, long, k=8, mats=coat, back=True):
        pts = smooth(rings, k); o = loft(pts, skin, 24); c = [Vector(q[:3]) for q in pts]
        near = lambda p: min(range(len(c)), key=lambda i: (c[i] - p).length_squared)
        way = lambda p: (c[max(0, near(p) - 1)] - c[min(len(c) - 1, near(p) + 1)]) * (1 if back else -1)
        fur(o, n * 4, long, mats, r, along=(lambda p: way(p).normalized(), lambda p: c[near(p)])); return o
    # the back runs in a ring from the rump round to the neck; the head comes to lie on the tail
    ring_ = lambda a, q, z, w, h: (q * math.cos(math.radians(a)), q * math.sin(math.radians(a)) * 0.82, z, w, h)
    body([ring_(-28, 0.72, 0.22, 0.16, 0.18), ring_(-8, 0.74, 0.3, 0.29, 0.29), ring_(22, 0.76, 0.35, 0.33, 0.35), ring_(58, 0.78, 0.35, 0.31, 0.34), ring_(95, 0.79, 0.37, 0.34, 0.37), ring_(132, 0.77, 0.39, 0.36, 0.39), ring_(165, 0.7, 0.36, 0.3, 0.33), ring_(192, 0.62, 0.3, 0.23, 0.25), ring_(212, 0.55, 0.27, 0.17, 0.19)], 9000, 0.15)
    body([(0.62, 0.02, 0.22, 0.24, 0.2), (0.42, -0.26, 0.17, 0.23, 0.17), (0.14, -0.38, 0.1, 0.13, 0.1), (-0.06, -0.4, 0.07, 0.08, 0.06)], 1700, 0.1)  # a hind leg, folded
    for x, y in ((-0.02, -0.12), (0.06, -0.24)):  # the forelegs under its chin
        body([(-0.52, 0.12, 0.16, 0.13, 0.12), (-0.24, y + 0.03, 0.09, 0.085, 0.075), (x, y, 0.07, 0.075, 0.06), (x + 0.12, y - 0.02, 0.055, 0.07, 0.05)], 700, 0.07, back=False)
    # the head: broad between the ears, a long muzzle, eyes shut
    with placed((-0.34, -0.5, 0.36), (0.05, 0.16, math.radians(-14)), 1.3):
        o = [loft(smooth([(-0.34, 0.03, 0.0, 0.03, 0.03), (-0.31, 0.03, 0.01, 0.12, 0.11), (-0.23, 0.02, 0.03, 0.17, 0.16), (-0.1, 0.0, 0.05, 0.175, 0.16), (0.03, 0, 0.035, 0.14, 0.125), (0.13, 0, 0.0, 0.088, 0.085), (0.26, 0, -0.025, 0.066, 0.062), (0.35, 0, -0.035, 0.052, 0.046), (0.38, 0, -0.035, 0.02, 0.02)], 6), skin, 24)]
        fur(o[0], 11000, 0.05, coat[1:], r, 0.08, along=(lambda p: Vector((-1, 0.35 * (1 if p.y > 0 else -1), 0.1)).normalized(), lambda p: Vector((p.x, 0, 0.0))))
        ball((0.385, 0, -0.012), 0.034, nose, 0.85)
        for k in (-1, 1):
            pipe(smooth([(0.045, k * 0.115, 0.045), (0.085, k * 0.108, 0.03), (0.12, k * 0.085, 0.035)], 5), 0.0085, nose)  # the closed lid
            e = loft(smooth([(-0.1, k * 0.105, 0.16, 0.07, 0.035), (-0.125, k * 0.13, 0.245, 0.05, 0.026), (-0.15, k * 0.142, 0.335, 0.006, 0.006)], 5), skin, 16)
            fur(e, 1500, 0.05, coat[:3], r, 0.12, along=(lambda p: Vector((-0.2, 0.1, 1)).normalized(), lambda p: Vector((-0.12, k * 0.12, p.z))))
    # the brush, laid round its feet up to its nose
    body([(0.78, -0.26, 0.18, 0.09, 0.09), (0.72, -0.52, 0.15, 0.15, 0.13), (0.46, -0.72, 0.14, 0.18, 0.14), (0.14, -0.76, 0.13, 0.17, 0.13), (-0.12, -0.7, 0.12, 0.11, 0.1), (-0.27, -0.64, 0.12, 0.03, 0.03)], 3600, 0.19, back=False)


if __name__ == '__main__':
    reset((-0.9, -3.3, 2.3), (0, -0.1, 0.2), 50)
    world((0.3, 0.32, 0.4), 0.4)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.1, 0.09, 0.085), 0.9), bevel=0)
    lamp((-2.4, -1.6, 1.6), 90, (1, 0.6, 0.32), 'steady', 0.5); lamp((1.5, 2.0, 2.6), 90, (0.6, 0.72, 1), 'steady', 0.6); lamp((0.6, -2.8, 2.6), 45, (1, 0.85, 0.7), 'steady', 0.8)
    wolf()
    from PIL import Image
    a = _shoot('/tmp/wolf.exr', 800, 560, 14)
    Image.fromarray((tone(a * 1.3) * 255).astype(np.uint8)).save(sys.argv[1])
