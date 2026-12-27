"""What every arena is built from: walls, textured blocks, furniture, lights, and the two pictures a room is saved as.

A room is rendered twice: once by its steady light, once only by what flickers (fire, arcs, lava). The client adds the
two, so a flame lights the whole room as it moves. `live` lists where the client draws the flames and the like.
"""
import json, math, os, sys
import bpy, bmesh, numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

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


def age(wear=0.5, dirt=0.6, dust=(0.3, 0.25, 0.2)):
    """what years do to every surface: edges rubbed pale and smooth, dirt in the corners, and no edge sharp as a knife"""
    for m in bpy.data.materials:
        t = m.node_tree
        p = next((q for q in t.nodes if q.type == 'BSDF_PRINCIPLED'), None) if t else None
        if not p or 'aged' in m or p.inputs['Transmission Weight'].default_value > 0 or p.inputs['Emission Strength'].default_value > 0 and any(p.inputs['Emission Color'].default_value[:3]) and p.inputs['Emission Strength'].default_value != 1:
            continue
        m['aged'] = True
        N, L = t.nodes.new, t.links.new
        edge, nook, geo, spot = N('ShaderNodeAmbientOcclusion'), N('ShaderNodeAmbientOcclusion'), N('ShaderNodeNewGeometry'), N('ShaderNodeTexNoise')
        edge.inside, edge.samples, nook.samples = True, 8, 8
        edge.inputs['Distance'].default_value, nook.inputs['Distance'].default_value = 0.016, 0.5
        spot.inputs['Scale'].default_value, spot.inputs['Detail'].default_value = 3.5, 6
        L(geo.outputs['Position'], spot.inputs['Vector'])

        def math_(op, a, b):
            n = N('ShaderNodeMath')
            n.operation, n.use_clamp = op, True
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)):
                    n.inputs[i].default_value = v
                else:
                    L(v, n.inputs[i])
            return n.outputs[0]

        span = lambda *a: _span(t.nodes, t.links, *a)
        patchy = span(spot.outputs[0], 0.36, 0.62, 0.15)
        rubbed = math_('MULTIPLY', math_('MULTIPLY', span(edge.outputs['AO'], 0.85, 0.4), patchy), wear)
        dirty = math_('MULTIPLY', math_('MULTIPLY', span(nook.outputs['AO'], 0.85, 0.25), patchy), dirt)

        def blend(kind, how_much, socket, second):
            n = N('ShaderNodeMix')
            n.data_type, n.blend_type = 'RGBA', kind
            L(how_much, n.inputs[0])
            if socket.links:
                L(socket.links[0].from_socket, n.inputs[6])
            else:
                n.inputs[6].default_value = socket.default_value
            n.inputs[7].default_value = (*second, 1)
            L(n.outputs[2], socket)
        base, rough = p.inputs['Base Color'], p.inputs['Roughness']
        blend('SCREEN', rubbed, base, (0.42, 0.36, 0.3))
        blend('MULTIPLY', dirty, base, dust)
        old = rough.links[0].from_socket if rough.links else rough.default_value
        L(math_('ADD', math_('SUBTRACT', old, math_('MULTIPLY', rubbed, 0.25)), math_('MULTIPLY', dirty, 0.3)), rough)
        # edges catch the light as rounded ones do, whatever the shape has
        soft = N('ShaderNodeBevel')
        soft.samples = 6
        soft.inputs['Radius'].default_value = 0.022
        first = p.inputs['Normal'].links[0].from_node if p.inputs['Normal'].links else None
        if first is None:
            L(soft.outputs[0], p.inputs['Normal'])
        elif first.type in ('BUMP',) and not first.inputs['Normal'].links:
            L(soft.outputs[0], first.inputs['Normal'])


def skinned(m, deep=0.07, much=0.8):
    """skin: some of the light goes in, and comes out red beside where it fell"""
    p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    p.inputs['Subsurface Weight'].default_value, p.inputs['Subsurface Scale'].default_value = much, deep
    p.inputs['Subsurface Radius'].default_value = (1, 0.36, 0.2)
    return m


def shine(name, wire):
    """a material that only gives light, its color and strength made by `wire(nodes, links, emission)`"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    e, out = n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
    l.new(e.outputs[0], out.inputs[0])
    wire(n, l, e)
    return m


def _ramp(n, stops):
    r = n.new('ShaderNodeValToRGB')
    for i, (where, c) in enumerate(stops):
        stop = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(where)
        stop.position, stop.color = where, (*c, 1)
    return r


def _span(n, l, source, a, b, c=0.0, d=1.0, soft=False):
    r = n.new('ShaderNodeMapRange')
    if soft:
        r.interpolation_type = 'SMOOTHSTEP'
    for k, v in zip(('From Min', 'From Max', 'To Min', 'To Max'), (a, b, c, d)):
        r.inputs[k].default_value = v
    l.new(source, r.inputs[0])
    return r.outputs[0]


def _noise(n, l, scale, detail, bend, stretch=(1, 1, 1)):
    at, put, q = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise')
    put.inputs['Scale'].default_value = stretch
    q.inputs['Scale'].default_value, q.inputs['Detail'].default_value, q.inputs['Roughness'].default_value, q.inputs['Distortion'].default_value = scale, detail, 0.6, bend
    l.new(at.outputs['Position'], put.inputs[0])
    l.new(put.outputs[0], q.inputs['Vector'])
    return at, q


def sky(stops, scale, bend, stretch=(1, 1, 1), haze=None):
    """drifts of light: soft noise read through a row of colors; `haze`: (axis, from, to, color) where they melt into one color"""
    def wire(n, l, e):
        at, q = _noise(n, l, scale, 12, bend, stretch)
        r = _ramp(n, stops)
        l.new(q.outputs[0], r.inputs[0])
        l.new(r.outputs[0], e.inputs[0])
        if haze:
            part, mix = n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMixRGB')
            mix.inputs[2].default_value = (*haze[3], 1)
            l.new(at.outputs['Position'], part.inputs[0])
            l.new(_span(n, l, part.outputs[haze[0]], haze[1], haze[2], soft=True), mix.inputs[0])
            l.new(r.outputs[0], mix.inputs[1])
            l.new(mix.outputs[0], e.inputs[0])
    return shine('sky', wire)


def night(z0, z1, low=(0.02, 0.036, 0.095), high=(0.003, 0.006, 0.022), clouds=0.6):
    """the sky behind a window: lighter near the ground, with thin clouds"""
    def wire(n, l, e):
        at, q = _noise(n, l, 0.9, 8, 0.8, (1, 1, 2.6))
        part, r = n.new('ShaderNodeSeparateXYZ'), _ramp(n, ((0, low), (1, high)))
        l.new(at.outputs['Position'], part.inputs[0])
        l.new(_span(n, l, part.outputs['Z'], z0, z1), r.inputs[0])
        l.new(r.outputs[0], e.inputs[0])
        l.new(_span(n, l, q.outputs[0], 0.42, 0.68, 1.0 - clouds * 0.5, 1.0 + clouds, True), e.inputs['Strength'])
    return shine('night', wire)


def stars(n, spot, r, size=0.011):
    """`spot()` gives a place for each"""
    for _ in range(n):
        k = r.random() ** 3
        ball(spot(), size * (0.6 + k), plain((0, 0, 0), 1, glow=(0.8, 0.88, 1), k=round(0.6 + 2.2 * k, 1)))


def moon(at, r, side=False):
    """a disk with its seas, on a window in the back wall or (`side`) the left one"""
    def wire(n, l, e):
        _, q = _noise(n, l, 1.1 / r, 6, 0.2)
        c = _ramp(n, ((0.4, (0.2, 0.23, 0.3)), (0.62, (0.72, 0.76, 0.82))))
        l.new(q.outputs[0], c.inputs[0])
        l.new(c.outputs[0], e.inputs[0])
        e.inputs['Strength'].default_value = 0.9
    tube(at, r, 0.012, shine('moon', wire), rot=(0, math.pi / 2, 0) if side else (math.pi / 2, 0, 0))


def cut(c, k=1.0):
    """a stone lit from inside, every face by the way it is turned, so its cut can be seen"""
    def wire(n, l, e):
        at, dot = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeVectorMath')
        dot.operation, dot.inputs[1].default_value = 'DOT_PRODUCT', (-0.62, -0.55, 0.56)
        l.new(at.outputs['True Normal'], dot.inputs[0])
        # veins and clouds inside the stone, and a pale core where they are thick
        _, q = _noise(n, l, 2.6, 7, 1.6, (1, 1, 0.4))
        vein, mul, tone = _span(n, l, q.outputs[0], 0.36, 0.7, 0.35, 1.5, True), n.new('ShaderNodeMath'), _ramp(n, ((0.0, tuple(v * v for v in c)), (0.55, c), (1.0, tuple(0.5 * v + 0.42 for v in c))))
        mul.operation = 'MULTIPLY'
        l.new(_span(n, l, dot.outputs['Value'], -0.5, 1.0, 0.03 * k, 0.6 * k), mul.inputs[0])
        l.new(vein, mul.inputs[1])
        l.new(mul.outputs[0], e.inputs['Strength'])
        l.new(_span(n, l, q.outputs[0], 0.34, 0.74), tone.inputs[0])
        l.new(tone.outputs[0], e.inputs[0])
    return shine('cut', wire)


def gem(at, w, low, high, stone, edge, tilt=(0, 0, 0), group=None):
    """a cut stone: its point, a wide belt, a long crown, and light along its edges"""
    with placed(at, tilt):
        for m in (stone, edge):
            for o in (tube((0, 0, 0), 0.04, low, m, top=w, n=6, group=group), tube((0, 0, low), w, high * 0.45, m, top=w * 0.86, n=6, group=group), tube((0, 0, low + high * 0.45), w * 0.86, high * 0.55, m, top=0.0, n=6, group=group)):
                for p in o.data.polygons:
                    p.use_smooth = False
                if m is edge:
                    o.modifiers.new('w', 'WIREFRAME').thickness = 0.004 + 0.008 * w


def lava():
    """dark crust with deep red pools; the client draws the bright seams that move over it"""
    return sky([(0.4, (0.004, 0.0015, 0.001)), (0.54, (0.016, 0.002, 0.0008)), (0.64, (0.1, 0.009, 0.001)), (0.78, (0.5, 0.07, 0.006))], 0.9, 1.4)


def mushroom(x, y, z, h, color, r):
    """a stalk, gills that glow softly in `color`, and a dark domed cap with pale spots over them"""
    w, dim = 0.05 + h * 0.24, tuple(c * 0.16 for c in color)
    tube((x, y, z), 0.032, h, plain((0.45, 0.5, 0.44), 0.6), top=0.024, n=12)
    tube((x, y, z + h - 0.025), w * 0.3, 0.035, plain(dim, 0.6, glow=color, k=0.55), top=w * 0.98, n=24)
    ball((x, y, z + h), w, plain(dim, 0.35, glow=color, k=0.03), 0.8)
    for i in range(5):
        a, e = i * 1.26 + x * 9, r.uniform(0.5, 1.1)
        ball((x + w * math.cos(a) * math.cos(e), y + w * math.sin(a) * math.cos(e), z + h + w * 0.8 * math.sin(e)), w * 0.1, plain((0.5, 0.6, 0.52), 0.5, glow=color, k=0.2), 0.7)


def crack(at, turn, length, mat, r, thick=0.045, group='live', forks=2):
    """a crack in the floor: jagged, thin at its end, with side cracks; most of its round body lies below the floor"""
    x, y, z = at
    q, a = [], turn
    n = max(5, int(length / 0.11))
    for i in range(n + 1):
        q.append((x, y, z - thick * 0.55, max(0.06, (1 - i / n) ** 0.7 * r.uniform(0.55, 1.1))))
        a += r.gauss(0, 0.42) + (turn - a) * 0.3
        x, y = x + math.cos(a) * length / n, y + math.sin(a) * length / n
    c = bpy.data.curves.new('crack', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', thick, 2
    s = c.splines.new('POLY')
    s.points.add(n)
    for p, v in zip(s.points, q):
        p.co, p.radius = (*v[:3], 1), v[3]
    o = bpy.data.objects.new('crack', c)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    _done(mat, group)
    for i in range(forks):
        p = q[r.randrange(1, max(2, int(n * 0.7)))]
        crack((p[0], p[1], z), turn + r.choice((-1, 1)) * r.uniform(0.5, 1.1), length * r.uniform(0.25, 0.5), mat, r, thick * 0.6, group, 0)


def _solid(make, at, rot=(0, 0, 0), size=(1, 1, 1)):
    """a new object from what `make` puts into a bmesh; Blender's own operators walk the whole scene for each one, which took minutes in a room of 2000 things"""
    b = bmesh.new()
    make(b)
    g = bpy.data.meshes.new('solid')
    b.to_mesh(g)
    b.free()
    if size != (1, 1, 1):
        g.transform(Matrix.Diagonal((*size, 1)))
    o = bpy.data.objects.new('solid', g)
    o.location, o.rotation_euler = at, rot
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    return o


def _done(mat, group=None, smooth=False, bevel=0.0):
    o = bpy.context.object
    o.data.materials.clear()
    o.data.materials.append(mat)
    if smooth:
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if bevel:
        m = o.modifiers.new('b', 'BEVEL')
        m.width, m.segments = bevel, 2
    if group:
        lamps[group].append(o)
    return o


def box(at, size, mat, turn=0.0, bevel=0.03, tilt=(0, 0), group=None):
    """`at` is the middle of its foot"""
    _solid(lambda b: bmesh.ops.create_cube(b, size=1), (at[0], at[1], at[2] + size[2] / 2), (tilt[0], tilt[1], turn), tuple(size))
    return _done(mat, group, bevel=bevel)


def tube(at, r, h, mat, top=None, rot=(0, 0, 0), n=48, group=None, bevel=0.0):
    _solid(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=n, radius1=r, radius2=r if top is None else top, depth=h), (at[0], at[1], at[2] + (h / 2 if rot == (0, 0, 0) else 0)), rot)
    o = _done(mat, group, bevel=bevel)
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return o


def ball(at, r, mat, squash=1.0, group=None):
    _solid(lambda b: bmesh.ops.create_uvsphere(b, u_segments=48, v_segments=24, radius=r), at)
    bpy.context.object.scale = (1, 1, squash)
    return _done(mat, group, smooth=True)


def drift(at, w, d, h, mat, turn=0.0):
    """a heap of blown snow: a ragged foot that runs out thin, a steep side and a long one, small ripples from the wind"""
    from mathutils import noise
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60, y_subdivisions=60, size=2, location=(0, 0, 0))
    o = bpy.context.object
    for v in o.data.vertices:
        x, y = v.co.x, v.co.y
        a, q = math.atan2(y, x), math.hypot(x, y)
        q /= 0.72 + 0.26 * noise.noise((math.cos(a) * 1.4 + at[0], math.sin(a) * 1.4 + at[1], 1))
        k = max(0, 1 - q)
        z = k ** (1.3 if y > 0 else 0.75) * (1 + 0.35 * noise.noise((x * 2 + at[0], y * 2 + at[1], 2))) + 0.03 * math.sin(9 * y + 4 * noise.noise((x * 1.5, y * 1.5, at[0]))) * min(1, k * 4)
        v.co = (x * w, y * d, z * h - 0.03 - 0.1 * (q > 1))
    o.location, o.rotation_euler = at, (0, 0, turn)
    return _done(mat, None, smooth=True)


def crag(x, y):
    """split rock: slabs at different heights with cracks between them, sharp ridges over it"""
    from mathutils import noise
    q = noise.noise_vector((x * 0.7, y * 0.7, 3)); x += 0.5 * q[0]; y += 0.5 * q[1]; h = 0
    for f, a in ((0.55, 0.9), (1.25, 0.42), (2.7, 0.17)):
        d, at = noise.voronoi((x * f, y * f * 0.8, 1)); h += a * (0.5 * noise.cell(at[0] * 7) + min(0.5, (d[1] - d[0]) * 2.4) + 0.45 * (1 - 2 * abs(noise.noise((x * f, y * f, 5)))))
    return h


WHOLE = False  # true while a room is built to be walked around: then it also needs what the picture never shows


def ring(at, r, thick, mat, rot=(0, 0, 0), group=None):
    def torus(b):
        v = [[b.verts.new(((r + thick * math.cos(j * math.pi / 7)) * math.cos(i * math.pi / 36), (r + thick * math.cos(j * math.pi / 7)) * math.sin(i * math.pi / 36), thick * math.sin(j * math.pi / 7))) for j in range(14)] for i in range(72)]
        for i in range(72):
            for j in range(14):
                b.faces.new((v[i][j], v[(i + 1) % 72][j], v[(i + 1) % 72][(j + 1) % 14], v[i][(j + 1) % 14]))
    _solid(torus, at, rot)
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
        for o in [o for o in new if any(c.name.startswith('glTF_not_exported') for c in o.users_collection)]:  # what the importer adds for bones
            new.remove(o)
            bpy.data.objects.remove(o)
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


still = []  # things only the still picture shows: the client draws them itself where the room moves


def crowd(near, far):
    """people the client seats (webclient/src/components/game/arena/crowd.ts): it gets this camera, and how far away everything is from `near` to `far` (<name>-d.webp)"""
    s = bpy.context.scene; bpy.context.view_layer.update()
    view = s.camera.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=1920, y=1080) @ s.camera.matrix_world.inverted()
    mark('crowd', view=[round(view[r][c], 6) for c in range(4) for r in range(4)], deep=[near, far])


def _depth(path, w, h, near, far):
    m = bpy.data.materials.new('deep'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    e, o, c, k = (t.nodes.new('ShaderNode' + n) for n in ('Emission', 'OutputMaterial', 'CameraData', 'MapRange'))
    k.inputs['From Min'].default_value, k.inputs['From Max'].default_value = near, far
    t.links.new(c.outputs['View Z Depth'], k.inputs['Value']); t.links.new(k.outputs['Result'], e.inputs['Color']); t.links.new(e.outputs[0], o.inputs['Surface'])
    l = bpy.context.view_layer; l.material_override = m
    a = _shoot(path, w, h, 1, clean=False)[..., 0]
    l.material_override = None
    return a


arms = []  # parts that turn by themselves: their things, where they are in the picture


def swing(parts, at, x, z, raised, **more):
    """parts that turn around `at` in the plane of x and z: the 2D picture gets them as one of their own (<name>-c.webp)"""
    s = bpy.context.scene
    bpy.context.view_layer.update()
    q = [world_to_camera_view(s, s.camera, o.matrix_world @ Vector(c)) for o in parts for c in o.bound_box]
    m = 0.02
    crop = [min(p.x for p in q) - m, 1 - max(p.y for p in q) - m, max(p.x for p in q) + m, 1 - min(p.y for p in q) + m]
    crop = [round(min(1, max(0, c)), 4) for c in crop]
    arms.append((parts, crop))
    mark('swing', at, x, z, crop=crop, raised=raised, **more)


flips = []  # someone who moves: his parts, what stands before him, where he is in the picture, the poses and what puts him in one


def flip(kind, parts, before, bend, times, poses, points, **more):
    """someone who is bent into many poses: the 2D picture gets one small picture of each (<name>-c.webp), 3D bends him itself"""
    s = bpy.context.scene; q = []
    for p in poses:
        bend(p); bpy.context.view_layer.update()
        q += [world_to_camera_view(s, s.camera, o.matrix_world @ v.co) for o in parts for v in list(o.data.vertices)[::60]]
    crop = [min(p.x for p in q) - 0.006, 1 - max(p.y for p in q) - 0.01, max(p.x for p in q) + 0.006, 1 - min(p.y for p in q) + 0.01]
    crop = [round(min(1, max(0, c)), 4) for c in crop]; grid = [8, math.ceil(len(poses) / 8)]
    bend(None); flips.append((parts, before, bend, poses, crop, grid)); mark(kind, *points, crop=crop, grid=grid, times=times, poses=[[round(v, 4) for v in p] for p in poses], **more)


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


def books(x0, x1, y, z, h, depth=0.3, bright=1.0, gilt=None):
    import random
    r = random.Random(int(x0 * 97 + z * 31))
    x = x0
    while x < x1 - 0.1:
        w = r.uniform(0.05, 0.12)
        t = h * r.uniform(0.7, 0.98)
        c = r.choice([(0.16, 0.03, 0.03), (0.03, 0.07, 0.05), (0.04, 0.05, 0.12), (0.16, 0.1, 0.05), (0.07, 0.05, 0.04)])
        if r.random() < 0.94:
            box((x + w / 2, y, z), (w * 0.92, depth, t), plain(tuple(v * bright for v in c), 0.55), bevel=0.008, tilt=(0, r.choice([0, 0, 0, 0.08])))
            if gilt:
                for u in r.choice(((0.2, 0.8), (0.15, 0.25, 0.75), (0.5,), (0.7, 0.8))):
                    box((x + w / 2, y - depth / 2, z + t * u), (w * 0.94, 0.012, 0.016), gilt, bevel=0)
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
    """a ram's horn of metal in a corner of the floor: one line turned in at both ends, beads toward the corner; k and l (1 or -1) mirror it"""
    def curl(cx, cy, r, a0, way):
        return [(cx + r * (1 - 0.8 * u) * math.cos(a0 + way * u * 8.2), cy + r * (1 - 0.8 * u) * math.sin(a0 + way * u * 8.2)) for u in np.linspace(0, 1, 34)]
    a, b = curl(size * 0.95, size * 0.3, size * 0.3, math.pi, -1), curl(size * 0.3, size * 0.95, size * 0.3, -math.pi / 2, 1)
    p = [np.array(q) * size for q in ((0.65, 0.3), (0.65, -0.12), (-0.12, 0.65), (0.3, 0.65))]
    neck = [tuple((1 - u) ** 3 * p[0] + 3 * u * (1 - u) ** 2 * p[1] + 3 * u * u * (1 - u) * p[2] + u ** 3 * p[3]) for u in np.linspace(0, 1, 22)]
    pipe([(x + k * u, y + l * v, z) for u, v in a[::-1] + neck[1:-1] + b], thick, m)
    for i, u in enumerate((0.2, 0.09, 0.0)):
        ball((x + k * size * u, y + l * size * u, z), thick * (2.4 - 0.6 * i), m, 0.5)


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


def cloth(a, b, h, m, folds=7, deep=0.1, sag=0.0, point=0.0, air=0.7):
    """hangs from the line a-b down `h`, in folds; `point` draws its lower edge to a tip, `sag` lets its top hang through, `air` moves it"""
    a, b = Vector(a), Vector(b)
    if air:
        low = Vector((0, 0, h + point + sag * 0.6))
        mark('sway', tuple(a), tuple(b), tuple(b - low), tuple(a - low), speed=air)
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


def loft(rings, mat, n=28, flat=0.0, group=None, cap=True):
    """a body through `rings` of (x, y, z, wide, high), each ring standing across the way the body runs; a list of materials goes along it"""
    c = [Vector(q[:3]) for q in rings]
    v, f = [], []
    for i, q in enumerate(rings):
        d = (c[min(i + 1, len(c) - 1)] - c[max(i - 1, 0)]).normalized()
        side = d.cross(Vector((0, 0, 1)))
        side = side.normalized() if side.length > 0.05 else Vector((1, 0, 0))
        if i and side.dot(last) < 0:  # a body that leans the other way now is not turned round
            side = -side
        last = side
        up = side.cross(d).normalized()
        for j in range(n):
            a = j * 2 * math.pi / n
            s = math.sin(a)
            v.append(c[i] + side * math.cos(a) * q[3] + up * (s if s > 0 else s * (1 - flat)) * q[4])
    for i in range(len(rings) - 1):
        for j in range(n):
            f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    if cap:
        f += [tuple(range(n))[::-1], tuple(range((len(rings) - 1) * n, len(rings) * n))]
    g = bpy.data.meshes.new('loft')
    g.from_pydata([tuple(p) for p in v], [], f)
    mats = mat if isinstance(mat, list) else [mat]
    for m in mats:
        g.materials.append(m)
    for k, p in enumerate(g.polygons):
        p.use_smooth = len(p.vertices) == 4
        p.material_index = (k // n) % len(mats)
    o = bpy.data.objects.new('loft', g)
    bpy.context.scene.collection.objects.link(o)
    if group:
        lamps[group].append(o)
    return o


def smooth(points, k=6):
    """more points on a soft curve through `points` (Catmull-Rom); works on rings of a loft too"""
    p = [np.array(points[0], float)] + [np.array(q, float) for q in points] + [np.array(points[-1], float)]
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, k, endpoint=False):
            out.append(tuple(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3)))
    return out + [tuple(points[-1])]


class placed:
    """what is built inside is moved as one: with placed(at, (rx, ry, rz), size): ..."""

    def __init__(self, at, rot=(0, 0, 0), size=1.0):
        self.at, self.rot, self.size = at, rot, size

    def __enter__(self):
        self.old = set(bpy.data.objects)

    def __exit__(self, *_):
        h = bpy.data.objects.new('hold', None)
        bpy.context.scene.collection.objects.link(h)
        for o in list(bpy.data.objects):
            if o not in self.old and o is not h and o.parent is None:
                o.parent = h
        h.location, h.rotation_euler, h.scale = self.at, self.rot, (self.size,) * 3


def plate(points, thick, mat, y=0.0):
    """a flat shape in x and z that faces the camera, its face at -y"""
    n = len(points)
    v = [(p[0], y, p[1]) for p in points] + [(p[0], y - thick, p[1]) for p in points]
    g = bpy.data.meshes.new('plate')
    g.from_pydata(v, [], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    g.materials.append(mat)
    o = bpy.data.objects.new('plate', g)
    bpy.context.scene.collection.objects.link(o)
    return o


def embers(x0, y0, x1, y1, z, color=(1, 0.16, 0.015), size=0.11, seed=1, round_=False):
    """a bed of coals that glows through its gaps"""
    import random
    r = random.Random(seed)
    cx, cy, w, d = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    glow = plain((0.03, 0.005, 0), 1, glow=color, k=0.3)
    if round_:
        tube((cx, cy, z - 0.03), w / 2, 0.03, glow, group='live')
    else:
        box((cx, cy, z - 0.03), (w, d, 0.03), glow, group='live', bevel=0)
    for i in range(int(w / size) + 1):
        for j in range(int(d / size) + 1):
            x, y = x0 + (i + r.uniform(0.2, 0.8)) * size, y0 + (j + r.uniform(0.2, 0.8)) * size
            if x > x1 or y > y1 or (round_ and math.hypot(x - cx, y - cy) > w / 2 - size * 0.4):
                continue
            c = r.uniform(0.008, 0.03)
            box((x, y, z - 0.02), (size * r.uniform(0.7, 1.05), size * r.uniform(0.7, 1.05), size * r.uniform(0.5, 1.1)), plain((c, c * 0.8, c * 0.75), 0.95), turn=r.uniform(0, 3), tilt=(r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3)), bevel=size * 0.15)


def bowl(at, r, m, color=None, watts=120, tall=2.3, seed=1):
    """a fire bowl, its rim at `at`: hollow, black inside, with coals and logs that stand out of it; the fire is the client's"""
    x, y, z = at
    prof = [(0.3, -0.62), (0.62, -0.5), (0.86, -0.27), (1.0, 0), (0.93, 0.02), (0.8, -0.2)]
    n = 48
    v = [(x + r * q * math.cos(i * 2 * math.pi / n), y + r * q * math.sin(i * 2 * math.pi / n), z + r * h) for q, h in prof for i in range(n)]
    g = bpy.data.meshes.new('bowl')
    g.from_pydata(v, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)])
    soot = plain((0.012, 0.01, 0.009), 0.95)
    g.materials.append(m); g.materials.append(soot)
    for k, p in enumerate(g.polygons):
        p.use_smooth, p.material_index = True, int(k // n >= 4)
    o = bpy.data.objects.new('bowl', g)
    bpy.context.scene.collection.objects.link(o)
    ring(at, r * 0.97, r * 0.06, m)
    fire = color or (1, 0.16, 0.015)
    top = max(fire)
    embers(x - r * 0.84, y - r * 0.84, x + r * 0.84, y + r * 0.84, z - r * 0.14, tuple(c / top for c in fire), r * 0.2, seed, True)
    bark = tex('bark_brown_02', 0.9, (0.05, 0.035, 0.028))
    for i in range(5):
        a = seed + i * 1.257
        pipe([(x + r * 0.62 * math.cos(a), y + r * 0.62 * math.sin(a), z - r * 0.1), (x - r * 0.16 * math.cos(a), y - r * 0.16 * math.sin(a), z + r * (0.42 + 0.1 * (i % 2)))], r * 0.095, bark)
    l = color or (1, 0.45, 0.14)
    lamp((x, y - r * 0.4, z + r * 1.7), watts, tuple(c / max(l) for c in l), 'live', r * 0.5)
    mark('fire', (x - r * 0.72, y, z - r * 0.06), (x + r * 0.72, y, z - r * 0.06), (x, y, z + r * tall), **({'color': list(color)} if color else {}))


def pile(x, y, z, n, r):
    """books that lie on each other"""
    for i in range(n):
        box((x + r.uniform(-0.04, 0.04), y + r.uniform(-0.04, 0.04), z + i * 0.1), (r.uniform(0.42, 0.56), 0.36, 0.095), plain(r.choice([(0.18, 0.03, 0.03), (0.03, 0.08, 0.05), (0.04, 0.06, 0.15), (0.18, 0.11, 0.05)]), 0.6), turn=r.uniform(0, 3), bevel=0.012)


def device():
    """the graphics card when GPU names its kind (OPTIX or CUDA), otherwise the processor"""
    kind = os.environ.get('GPU')
    if not kind:
        return 'CPU'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = kind
    p.get_devices()
    for d in p.devices:
        d.use = d.type == kind
    if not p.has_active_device():  # without this Blender would quietly use the processor
        sys.exit(f'Error: no {kind} device that Blender can use; its driver may be too old')
    return 'GPU'


def _shoot(path, w, h, samples, alpha=False, clean=True):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_denoising, c.use_adaptive_sampling = device(), samples, clean, clean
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
    return a.reshape(h, w, 4)[::-1, :, :4 if alpha else 3]


def tone(x):  # the same curve as in the client (arena/live.ts)
    x = np.maximum(x, 0)
    return np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2)


def save(name, out, gain=1.0):
    """<name>.webp the still room, <name>-a and <name>-b its steady and moving light, <name>.json what moves"""
    from PIL import Image
    w, h, n = (int(x) for x in os.environ.get('SIZE', '1920,1080,96').split(','))
    if os.environ.get('MARKS'):  # only what moves, for a picture that is already good
        return json.dump(live, open(f'{out}/{name}.json', 'w'))
    s = bpy.context.scene
    bg = s.world.node_tree.nodes['Background'].inputs[1]
    keep = bg.default_value
    for o in (o for parts, _ in arms for o in parts):
        o.hide_render = True
    for parts, _, bend, poses, _, _ in flips:  # the room gets his shadow only
        bend(poses[0])
        for o in parts:
            o.visible_camera = False
    for o in lamps['live']:
        o.hide_render = True
    if still:  # everything in all its light
        for o in lamps['live']:
            o.hide_render = False
        whole = _shoot(f'{out}/{name}-a.exr', w, h, n) * gain
        for o in lamps['live'] + still:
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
    put(tone(whole if still else a + b), f'{out}/{name}.webp', 86)
    # light up to 4, kept as its square root of 2.2
    put((np.minimum(a, 4) / 4) ** (1 / 2.2), f'{out}/{name}-a.webp', 88)
    put((np.minimum(b, 4) / 4) ** (1 / 2.2), f'{out}/{name}-b.webp', 84)
    json.dump(live, open(f'{out}/{name}.json', 'w'))
    for m in live:
        if m['kind'] == 'crowd':
            Image.fromarray((np.clip(_depth(f'{out}/{name}-d.exr', w, h, *m['deep']), 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{out}/{name}-d.webp', lossless=True, method=6)
    for parts, (x0, y0, x1, y1) in arms:  # in all its light, on nothing
        for o in lamps['steady']:
            o.hide_render = False
        for o in s.objects:
            o.visible_camera = o in parts
            o.hide_render = o.hide_render and o not in parts
        r = s.render
        r.film_transparent, r.use_border, r.use_crop_to_border = True, True, False
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
        c = _shoot(f'{out}/{name}-c.exr', w, h, n, alpha=True)[round(y0 * h):round(y1 * h), round(x0 * w):round(x1 * w)]
        c = np.concatenate([tone(c[..., :3] * gain / np.maximum(c[..., 3:], 1e-3)), c[..., 3:]], 2)
        put(c, f'{out}/{name}-c.webp', 90)
    for parts, before, bend, poses, (x0, y0, x1, y1), (cols, rows) in flips:
        for o in lamps['steady']:
            o.hide_render = False
        for o in s.objects:
            o.visible_camera = o in parts or o in before; o.is_holdout = o in before
        r = s.render; r.film_transparent, r.use_border, r.use_crop_to_border = True, True, False
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
        X0, X1, Y0, Y1 = round(x0 * w), round(x1 * w), round(y0 * h), round(y1 * h); all_ = np.zeros(((Y1 - Y0) * rows, (X1 - X0) * cols, 4), np.float32)
        for i, p in enumerate(poses):
            bend(p); c = _shoot(f'{out}/{name}-c.exr', w, h, n, alpha=True)[Y0:Y1, X0:X1]
            c = np.concatenate([tone(c[..., :3] * gain / np.maximum(c[..., 3:], 1e-3)), c[..., 3:]], 2); y, x = i // cols * (Y1 - Y0), i % cols * (X1 - X0); all_[y:y + Y1 - Y0, x:x + X1 - X0] = c
        put(all_, f'{out}/{name}-c.webp', 86)
    print(name, 'saved', len(live), 'live')
