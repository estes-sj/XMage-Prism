"""What every arena is built from: walls, textured blocks, furniture, lights, and the two pictures a room is saved as.

A room is rendered twice: once by its steady light, once only by what flickers (fire, arcs, lava). The client adds the
two, so a flame lights the whole room as it moves. `live` lists where the client draws the flames and the like.
"""
import json, math, os, sys
import bpy, numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ASSETS = os.environ.get('ASSETS', '/w/assets')
live, lamps = [], {'steady': [], 'live': []}
_mats, _models = {}, {}


def reset(cam=(0, -13.2, 13.4), look=(0, 0.75, 0), lens=31):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    s.collection.objects.link(c)
    s.camera = c
    c.location = cam
    c.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True
    world((0.02, 0.025, 0.04), 1)


def world(color, k):
    n = bpy.context.scene.world.node_tree.nodes['Background']
    n.inputs[0].default_value = (*color, 1)
    n.inputs[1].default_value = k


def tex(name, scale=0.35, tint=(1, 1, 1), rough=None, metal=0.0, bump=1.0):
    """a Poly Haven texture laid on from the nearest side, so blocks of any shape need no unwrapping"""
    key = (name, scale, tint, rough, metal, bump)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    co, mp = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeMapping')
    geo = t.nodes.new('ShaderNodeNewGeometry')
    mp.inputs['Scale'].default_value = (scale,) * 3
    t.links.new(geo.outputs['Position'], mp.inputs[0])

    def img(kind, data):
        p = f'{ASSETS}/{name}/{kind}.jpg'
        if not os.path.exists(p):
            return None
        i = t.nodes.new('ShaderNodeTexImage')
        i.image = bpy.data.images.load(p, check_existing=True)
        i.projection, i.projection_blend = 'BOX', 0.2
        if data:
            i.image.colorspace_settings.name = 'Non-Color'
        t.links.new(mp.outputs[0], i.inputs[0])
        return i
    d = img('diff', False)
    mul = t.nodes.new('ShaderNodeVectorMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = tint
    t.links.new(d.outputs[0], mul.inputs[0])
    t.links.new(mul.outputs[0], b.inputs['Base Color'])
    r = img('rough', True)
    if rough is not None:
        b.inputs['Roughness'].default_value = rough
    elif r:
        t.links.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['Metallic'].default_value = metal
    # the light and dark of the picture serve as its relief: a normal map has no fixed side here
    bn = t.nodes.new('ShaderNodeBump')
    bn.inputs['Strength'].default_value = 0.45 * bump
    bn.inputs['Distance'].default_value = 0.06
    t.links.new(d.outputs[0], bn.inputs['Height'])
    t.links.new(bn.outputs[0], b.inputs['Normal'])
    _mats[key] = m
    return m


def plain(color, rough=0.5, metal=0.0, glow=None, k=0.0, clear=0.0):
    key = (color, rough, metal, glow, k, clear)
    if key not in _mats:
        m = bpy.data.materials.new('plain')
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*color, 1)
        b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal
        b.inputs['Transmission Weight'].default_value = clear
        if glow:
            b.inputs['Emission Color'].default_value = (*glow, 1)
            b.inputs['Emission Strength'].default_value = k
        _mats[key] = m
    return _mats[key]


def lava():
    """dark crust over a red glow"""
    m = bpy.data.materials.new('lava')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    g, n, r = t.nodes.new('ShaderNodeNewGeometry'), t.nodes.new('ShaderNodeTexNoise'), t.nodes.new('ShaderNodeValToRGB')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Distortion'].default_value = 1.1, 7, 1.6
    e = r.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = 0.4, (0.05, 0.006, 0.002, 1), 0.62, (0.09, 0.01, 0.003, 1)
    e.new(0.505).color = (1.3, 0.24, 0.02, 1)
    t.links.new(g.outputs['Position'], n.inputs['Vector'])
    t.links.new(n.outputs[0], r.inputs[0])
    t.links.new(r.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1
    b.inputs['Base Color'].default_value = (0.02, 0.01, 0.01, 1)
    return m


def _done(mat, group=None, smooth=False, bevel=0.0):
    o = bpy.context.object
    o.data.materials.clear()
    o.data.materials.append(mat)
    if smooth:
        bpy.ops.object.shade_smooth()
    if bevel:
        m = o.modifiers.new('b', 'BEVEL')
        m.width, m.segments = bevel, 2
    if group:
        lamps[group].append(o)
    return o


def box(at, size, mat, turn=0.0, bevel=0.03, tilt=(0, 0), group=None):
    """`at` is the middle of its foot"""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(at[0], at[1], at[2] + size[2] / 2), rotation=(tilt[0], tilt[1], turn))
    bpy.context.object.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _done(mat, group, bevel=bevel)


def tube(at, r, h, mat, top=None, rot=(0, 0, 0), n=48, group=None, bevel=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if top is None else top, depth=h, location=(at[0], at[1], at[2] + (h / 2 if rot == (0, 0, 0) else 0)), rotation=rot)
    o = _done(mat, group, bevel=bevel)
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return o


def ball(at, r, mat, squash=1.0, group=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=at, segments=48, ring_count=24)
    bpy.context.object.scale = (1, 1, squash)
    return _done(mat, group, smooth=True)


def ring(at, r, thick, mat, rot=(0, 0, 0), group=None):
    bpy.ops.mesh.primitive_torus_add(location=at, major_radius=r, minor_radius=thick, rotation=rot, major_segments=72, minor_segments=14)
    return _done(mat, group, smooth=True)


def pipe(points, r, mat, group=None, flanges=None):
    c = bpy.data.curves.new('pipe', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', r, 6, True
    s = c.splines.new('POLY')
    pts = [Vector(points[0])]
    for a, b, d in zip(points, points[1:], points[2:]):  # round the corners
        a, b, d = Vector(a), Vector(b), Vector(d)
        k = min(r * 2.6, (a - b).length / 2, (d - b).length / 2)
        p, q = b + (a - b).normalized() * k, b + (d - b).normalized() * k
        pts += [p.lerp(b, u).lerp(b.lerp(q, u), u) for u in np.linspace(0, 1, 9)]
    pts.append(Vector(points[-1]))
    s.points.add(len(pts) - 1)
    for p, v in zip(s.points, pts):
        p.co = (*v, 1)
    s.use_smooth = True
    o = bpy.data.objects.new('pipe', c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(mat)
    if group:
        lamps[group].append(o)
    if flanges:
        for a, b in zip(points, points[1:]):
            a, b = Vector(a), Vector(b)
            n = max(1, int((b - a).length / 2.2))
            for i in range(n):
                tube(a.lerp(b, (i + 0.5) / n), r * 1.28, r * 0.7, flanges, rot=(b - a).to_track_quat('Z', 'Y').to_euler(), n=24)
    return o


def model(name, at, turn=0.0, height=None, width=None, tilt=(0, 0), tint=None):
    """a Poly Haven model, its foot at `at`, made `height` (or `width`) long"""
    if name not in _models:
        old = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=f'{ASSETS}/{name}/{name}.gltf')
        new = [o for o in bpy.data.objects if o not in old]
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]
        if tint:
            for m in {x.material for o in new for x in o.material_slots if x.material}:
                b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                for l in list(b.inputs['Base Color'].links) if b else []:
                    v = m.node_tree.nodes.new('ShaderNodeVectorMath')
                    v.operation, v.inputs[1].default_value = 'MULTIPLY', tint
                    m.node_tree.links.new(l.from_socket, v.inputs[0])
                    m.node_tree.links.new(v.outputs[0], b.inputs['Base Color'])
        lo = Vector([min(p[i] for p in pts) for i in range(3)])
        hi = Vector([max(p[i] for p in pts) for i in range(3)])
        _models[name] = (new, lo, hi, {o: o.location.copy() for o in new})
        copies = {o: o for o in new}
    else:
        copies = {o: o.copy() for o in _models[name][0]}
        for c in copies.values():
            bpy.context.scene.collection.objects.link(c)
    new, lo, hi, was = _models[name]
    size = hi - lo
    k = height / size.z if height else width / max(size.x, size.y) if width else 1
    h = bpy.data.objects.new('hold', None)
    bpy.context.scene.collection.objects.link(h)
    mid = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    for o, c in copies.items():
        first = _parents.setdefault(o, o.parent)
        c.parent = copies[first] if first in copies else h
        if first not in copies:
            c.matrix_parent_inverse.identity()
            c.location = was[o] - mid
    h.location, h.rotation_euler, h.scale = at, (tilt[0], tilt[1], turn), (k,) * 3
    return h, size * k


_parents = {}


def lamp(at, watts, color, group='steady', size=0.1, kind='POINT', to=None, spread=None):
    l = bpy.data.lights.new('l', kind)
    l.energy, l.color = watts, color
    if kind == 'AREA':
        l.size = size
        if spread:
            l.spread = spread
    elif kind == 'SUN':
        l.angle = size
    else:
        l.shadow_soft_size = size
    if kind == 'SPOT':
        l.spot_size, l.spot_blend = spread or 0.8, 0.5
    o = bpy.data.objects.new('l', l)
    o.location = at
    if to:
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    lamps[group].append(o)
    return o


def screen(p):
    s = bpy.context.scene
    bpy.context.view_layer.update()
    v = world_to_camera_view(s, s.camera, Vector(p))
    return [round(v.x, 4), round(1 - v.y, 4)]


def mark(kind, *points, **more):
    """tells the client where something moves: the points as parts of the picture's width and height"""
    live.append({'kind': kind, 'at': [screen(p) for p in points], **more})


def candle(at, watts=14, size=0.16):
    lamp((at[0], at[1], at[2] + size * 0.6), watts, (1, 0.52, 0.2), 'live', 0.05)
    mark('flame', at, (at[0], at[1], at[2] + size))


def candles(at, tall, arms=5, wide=0.3, metal=None, watts=6, wax=0.3, color=None):
    """a standing candle holder: one light for all its flames, each flame drawn by the client"""
    m = metal or plain((0.05, 0.045, 0.05), 0.45, 0.9)
    x, y, z = at
    tube((x, y, z), wide * 0.8, wide * 0.2, m, top=wide * 0.55)
    tube((x, y, z), wide * 0.13, tall, m, n=20)
    ring((x, y, z + tall), wide, wide * 0.08, m)
    for i in range(arms):
        a = i * 2 * math.pi / arms + 0.3
        h = wax * (1 + 0.25 * (i % 2))
        p = (x + wide * math.cos(a), y + wide * math.sin(a), z + tall)
        pipe([(x, y, z + tall - wide * 0.4), p], wide * 0.06, m)
        tube(p, wide * 0.17, h, plain((0.8, 0.7, 0.52), 0.6), n=20)
        top = (p[0], p[1], p[2] + h)
        mark('flame', top, (top[0], top[1], top[2] + 0.17), **({'color': color} if color else {}))
    lamp((x, y, z + tall + wax + 0.35), watts * arms, color or (1, 0.52, 0.2), 'live', 0.12)


def books(x0, x1, y, z, h, depth=0.3):
    import random
    r = random.Random(int(x0 * 97 + z * 31))
    x = x0
    while x < x1 - 0.1:
        w = r.uniform(0.05, 0.12)
        t = h * r.uniform(0.7, 0.98)
        c = r.choice([(0.16, 0.03, 0.03), (0.03, 0.07, 0.05), (0.04, 0.05, 0.12), (0.16, 0.1, 0.05), (0.07, 0.05, 0.04)])
        if r.random() < 0.9:
            box((x + w / 2, y, z), (w * 0.92, depth, t), plain(c, 0.6), bevel=0.008, tilt=(0, r.choice([0, 0, 0, 0.08])))
        x += w


def chain(x, y, z, n, m, link=0.1):
    """hangs down from `z`"""
    for i in range(n):
        ring((x, y, z - i * link * 1.7), link, link * 0.28, m, rot=(math.pi / 2, 0, (i % 2) * math.pi / 2))


def gear(at, r, m, teeth=16, turn=0.0, thick=0.14):
    """on the back wall, its face to the camera"""
    x, y, z = at
    ring(at, r * 0.82, r * 0.12, m, rot=(math.pi / 2, 0, 0)); tube(at, r * 0.24, thick * 1.5, m, rot=(math.pi / 2, 0, 0))
    for i in range(teeth):
        a = turn + i * 2 * math.pi / teeth
        box((x + r * math.cos(a), y, z + r * math.sin(a) - r * 0.11), (r * 0.26, thick, r * 0.22), m, tilt=(0, -a), bevel=0.01)
    for i in range(6):
        a = turn + i * math.pi / 3
        pipe([(x, y, z), (x + r * 0.8 * math.cos(a), y, z + r * 0.8 * math.sin(a))], r * 0.055, m)


def icicles(x0, x1, y, z, m, r, n=20, long=0.9):
    for _ in range(n):
        h = long * r.uniform(0.25, 1)
        tube((r.uniform(x0, x1), y + r.uniform(-0.1, 0.1), z - h), 0.004, h, m, top=0.03 + 0.06 * h, n=10)


def scroll(x, y, k, l, size, m, z=0.04, thick=0.028):
    """an S of metal in a corner of the floor, turned in at both ends, with a leaf at its middle; k and l (1 or -1) mirror it"""
    def curl(cx, cy, r, a0, way):
        return [(cx + r * (1 - 0.8 * u) * math.cos(a0 + way * u * 8.2), cy + r * (1 - 0.8 * u) * math.sin(a0 + way * u * 8.2)) for u in np.linspace(0, 1, 34)]
    a, b = curl(size * 0.95, size * 0.3, size * 0.3, math.pi, -1), curl(size * 0.3, size * 0.95, size * 0.3, -math.pi / 2, 1)
    for part in (a, b, [(0, 0), (size * 0.42, size * 0.42)]):
        pipe([(x + k * u, y + l * v, z) for u, v in part], thick, m)
    ball((x + k * size * 0.46, y + l * size * 0.46, z), thick * 2.6, m, 0.5)


def border(w, d, y, m, step=0.55, z=0.03, thick=0.022):
    """a key pattern along the four sides of a floor `w` by `d`"""
    for along, off, flat in ((w, d / 2, True), (w, -d / 2, True), (d, w / 2, False), (d, -w / 2, False)):
        n = round(along / step); s = along / n; way = -1 if off > 0 else 1; q = []
        for i in range(n):
            u = -along / 2 + i * s
            q += [(u, 0), (u, 0.6 * s), (u + 0.62 * s, 0.6 * s), (u + 0.62 * s, 0.25 * s), (u + 0.32 * s, 0.25 * s), (u + 0.32 * s, 0), (u + s, 0)]
        pipe([(a, off + way * b + y, z) if flat else (off + way * b, a + y, z) for a, b in q], thick, m)


_leaf = {}


def leaf(at, size, m, r):
    """one leaf, any way round; all of a color share their shape"""
    if m not in _leaf:
        g = bpy.data.meshes.new('leaf')
        g.from_pydata([(0, 0, 0), (0.28, 0.4, 0.09), (0, 1, 0), (-0.28, 0.4, 0.09)], [], [(0, 1, 2), (0, 2, 3)]); g.materials.append(m); _leaf[m] = g
    o = bpy.data.objects.new('leaf', _leaf[m])
    o.location, o.scale, o.rotation_euler = at, (size * r.uniform(0.7, 1.2),) * 3, (r.uniform(-0.9, 0.9), r.uniform(-0.9, 0.9), r.uniform(0, 6.3))
    bpy.context.scene.collection.objects.link(o)


def vine(points, stem, green, r, size=0.2, per=16, thick=0.03):
    """a climbing plant along `points`, `per` leaves to each part of it"""
    pipe(points, thick, stem)
    for a, b in zip(points, points[1:]):
        for _ in range(per):
            p = Vector(a).lerp(Vector(b), r.random())
            leaf((p.x + r.uniform(-0.16, 0.16), p.y - r.uniform(0, 0.16), p.z + r.uniform(-0.16, 0.16)), size, green, r)


def cloth(a, b, h, m, folds=7, deep=0.1, sag=0.0, point=0.0):
    """hangs from the line a-b down `h`, in folds; `point` draws its lower edge to a tip, `sag` lets its top hang through"""
    a, b = Vector(a), Vector(b)
    side = Vector((b.y - a.y, a.x - b.x, 0)).normalized()
    n, k = folds * 10, 12
    v = []
    for j in range(k + 1):
        for i in range(n + 1):
            u, w = i / n, j / k
            p = a.lerp(b, u) + side * deep * math.sin(u * folds * 2 * math.pi) * (0.4 + 0.6 * w)
            v.append((p.x, p.y, p.z - w * (h + point * (1 - abs(2 * u - 1))) - sag * 4 * u * (1 - u)))
    g = bpy.data.meshes.new('cloth')
    g.from_pydata(v, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)])
    g.materials.append(m)
    for f in g.polygons:
        f.use_smooth = True
    o = bpy.data.objects.new('cloth', g)
    bpy.context.scene.collection.objects.link(o)
    return o


def pile(x, y, z, n, r):
    """books that lie on each other"""
    for i in range(n):
        box((x + r.uniform(-0.04, 0.04), y + r.uniform(-0.04, 0.04), z + i * 0.1), (r.uniform(0.42, 0.56), 0.36, 0.095), plain(r.choice([(0.18, 0.03, 0.03), (0.03, 0.08, 0.05), (0.04, 0.06, 0.15), (0.18, 0.11, 0.05)]), 0.6), turn=r.uniform(0, 3), bevel=0.012)


def _shoot(path, w, h, samples):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_denoising, c.use_adaptive_sampling = 'CPU', samples, True, True
    c.adaptive_threshold, c.max_bounces, c.sample_clamp_indirect = 0.03, 6, 6
    c.caustics_reflective = c.caustics_refractive = False
    s.render.threads_mode, s.render.threads = 'FIXED', int(os.environ.get('CORES', '3'))
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.image_settings.file_format = 'OPEN_EXR'
    s.render.use_persistent_data = True
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(path)
    a = np.empty(w * h * 4, np.float32)
    i.pixels.foreach_get(a)
    os.remove(path)
    return a.reshape(h, w, 4)[::-1, :, :3]


def tone(x):  # the same curve as in the client (arena/live.ts)
    x = np.maximum(x, 0)
    return np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2)


def save(name, out, gain=1.0):
    """<name>.webp the still room, <name>-a and <name>-b its steady and moving light, <name>.json what moves"""
    from PIL import Image
    w, h, n = (int(x) for x in os.environ.get('SIZE', '1920,1080,96').split(','))
    s = bpy.context.scene
    bg = s.world.node_tree.nodes['Background'].inputs[1]
    keep = bg.default_value
    for o in lamps['live']:
        o.hide_render = True
    a = _shoot(f'{out}/{name}-a.exr', w, h, n) * gain
    for o in lamps['live']:
        o.hide_render = False
    for o in lamps['steady']:
        o.hide_render = True
    bg.default_value = 0
    b = _shoot(f'{out}/{name}-b.exr', w, h, n) * gain if lamps['live'] else a * 0
    bg.default_value = keep

    def put(x, f, q):
        Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f, quality=q, method=6)
    put(tone(a + b), f'{out}/{name}.webp', 86)
    # light up to 4, kept as its square root of 2.2
    put((np.minimum(a, 4) / 4) ** (1 / 2.2), f'{out}/{name}-a.webp', 88)
    put((np.minimum(b, 4) / 4) ** (1 / 2.2), f'{out}/{name}-b.webp', 84)
    json.dump(live, open(f'{out}/{name}.json', 'w'))
    print(name, 'saved', len(live), 'live')
