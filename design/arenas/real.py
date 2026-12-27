"""real.py <room>: the room as a thing to walk around, for the 3D table.

Its objects are thinned to what their size deserves, the faces nobody can see are dropped, and its steady and moving light
are baked into two textures. Written to $OUT: <room>-3a.webp, <room>-3b.webp and <room>.room, a small binary file:
a line of JSON {verts, tris, lo, size, marks}, then positions (3 x uint16), texture places (2 x uint16) and corners (uint32).
"""
import json, math, os, random, runpy, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import kit

kit.WHOLE = True
OUT, SIZE, SAMPLES = os.environ.get('OUT', '/w/real'), int(os.environ.get('ATLAS', '3072')), int(os.environ.get('SAMPLES', '16'))
FRONT, REACH = -7.4, 13.5  # the room ends here toward the seat, and the client sets its mirror image behind it
t0 = time.time()
marks = []
_mark = kit.mark


def mark(kind, *points, **more):
    _mark(kind, *points, **more)
    marks.append({'kind': kind, 'at': [[round(c, 3) for c in p] for p in points], **more})


def say(*a):
    print('REAL', round(time.time() - t0), *a, flush=True)


def cared(at):
    """whether it belongs to somebody one looks at closely: kit.CARE = (his middle, how far around it), or a list of them"""
    c = getattr(kit, 'CARE', [])
    return any(math.dist(at, p) < q for p, q in (c if isinstance(c, list) else [c]))


def flat(o, dg):
    """an object as a plain mesh in the room's own measure, thinned"""
    e = o.evaluated_get(dg)
    m = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg)
    m.transform(o.matrix_world)
    if o.matrix_world.determinant() < 0:
        m.flip_normals()
    if not m.polygons:
        return None
    for l in list(m.uv_layers)[1:]:
        m.uv_layers.remove(l)
    if m.uv_layers:
        m.uv_layers[0].name = 'UVMap'
    else:
        m.uv_layers.new(name='UVMap')
    n = bpy.data.objects.new(o.name, m)
    bpy.context.scene.collection.objects.link(n)
    pts = [v.co for v in m.vertices]
    diag = math.dist([min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)])
    m.calc_loop_triangles()
    have = len(m.loop_triangles)
    if o.name.startswith('fused'):  # a face is small, but it is what one looks at
        return n, have, min(have, 3000)
    if o.name.startswith('land'):  # the ground a whole room stands on
        return n, have, min(have, 45000)
    mid = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
    if cared(mid):
        return n, have, min(have, 14000)
    k = getattr(kit, 'CLOSE', 1) if abs(mid[0]) < 10 and -7.5 < mid[1] < 6.5 and mid[2] < 3.2 else 1  # beside the table one looks closely
    return n, have, min(have, 640000) if o.name.startswith('coins') else min(have, 9000 * k, max(90, 520 * diag) * k)


def leafy(m):
    """the same material for what is seen from both sides: with a twin right behind it, a rounded edge comes out black and all of it worn"""
    m = m.copy()
    t = m.node_tree
    for n in [n for n in t.nodes if n.type == 'BEVEL']:
        before = n.inputs['Normal'].links[0].from_socket if n.inputs['Normal'].links else None
        for to in [l.to_socket for l in n.outputs[0].links]:
            t.links.remove(to.links[0])
            if before:
                t.links.new(before, to)
    for n in [n for n in t.nodes if n.type == 'AMBIENT_OCCLUSION' and n.inside]:
        for to in [l.to_socket for l in n.outputs['AO'].links]:
            t.links.remove(to.links[0])
            to.default_value = 1
    return m


BUDGET = 230000  # triangles a room may have beside its coins and fur


def thin(all_):
    """every object to what its size deserves; in a crowded room all of them give a share"""
    share = min(1, BUDGET / sum(want for n, _, want in all_ if not n.name.startswith('coins')))
    for n, have, want in all_:
        want = want if n.name.startswith('coins') else max(min(have, 28), want * share)
        if have > want * 1.2:
            # a model that comes in loose triangles has nothing to collapse until its points are joined
            b = bmesh.new()
            b.from_mesh(n.data)
            bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=1e-4)
            b.to_mesh(n.data)
            b.free()
            d = n.modifiers.new('d', 'DECIMATE')
            d.ratio = want / have
            d.use_collapse_triangulate = True
    return [n for n, _, _ in all_]


def seen(tris, co):
    """which faces some camera can see, and which of them from behind (a cloth, a leaf)"""
    r = random.Random(5)
    eyes = [Vector((x, y, z)) for x in (-7, -2.5, 2.5, 7) for y in (-18, -11, -5, 0, 4) for z in (1.2, 4, 9)]
    if getattr(kit, 'BACK', 11) > 11:  # under the open sky the camera also gets beside the floor, and looks at the ground there
        eyes += [Vector((x, y, z)) for x in (-11, 11) for y in (-6.5, -2, 3) for z in (0.8, 3)]
    r.shuffle(eyes)
    tree = BVHTree.FromPolygons(co, tris, epsilon=0.0)
    front, back = [], []
    for i, t in enumerate(tris):
        a, b, c = (co[k] for k in t)
        n = (b - a).cross(c - a)
        if n.length < 1e-9:
            continue
        n.normalize()
        mid = (a + b + c) / 3
        # a larger face shows when any corner of it does
        spots = [mid] if max((a - b).length, (b - c).length, (c - a).length) < 0.25 else [mid] + [mid.lerp(p, 0.85) for p in (a, b, c)]
        f = g = False
        for e, mid in ((e, q) for e in eyes for q in spots):
            d = e - mid
            up = d.dot(n) > 0
            if (f if up else g):
                continue
            far = d.length
            d /= far
            if tree.ray_cast(mid + n * (0.004 if up else -0.004), d, far)[0] is None:
                if up:
                    f = True
                else:
                    g = True
                if f and g:
                    break
        if not f and len(spots) > 1:  # a strip of it may still show in a gap between two things
            k = min(7, math.ceil(max((a - b).length, (b - c).length, (c - a).length) / 0.18))
            for u in ((i_ + 1 / 3) / k for i_ in range(k)):
                for w in ((j_ + 1 / 3) / k for j_ in range(k)):
                    if f or u + w > 1:
                        break
                    q = a + (b - a) * u + (c - a) * w + n * 0.004
                    f = any((e - q).dot(n) > 0 and tree.ray_cast(q, (e - q).normalized(), (e - q).length)[0] is None for e in eyes)
        if f:
            front.append(i)
        if g:
            back.append(i)
    return front, back


def save(name, out, gain=1.0):
    grain = floor(name)
    if os.environ.get('MARKS'):  # a room that is already good, with new marks
        f = f'{OUT}/{name}.room'
        data = open(f, 'rb').read()
        end = data.index(b'\n')
        head = json.dumps({**json.loads(data[:end]), 'marks': marks, **grain}).encode()
        open(f, 'wb').write(head + b' ' * (-(len(head) + 1) % 4) + b'\n' + data[end + 1:])
        return say(name, len(marks), 'marks')
    s = bpy.context.scene
    for o in bpy.data.objects:
        for x in o.modifiers:
            if x.type == 'BEVEL':  # too many corners for what it shows
                x.show_viewport = x.show_render = False
    for parts, _, bend, poses, _, _ in kit.flips:  # he is looked at and lit with the arm up too: where skin lies on skin there would be a black hole
        top = max(poses, key=lambda p: abs(p[3]))
        bend([0.85 * v for v in top])
        up = [np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices], np.float32) for o in parts]
        bend(None)
        for o, q in zip(parts, up):
            o.data.attributes.new('up', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', q.ravel())
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    glow = {o.name for o in kit.lamps['live'] if o.type != 'LIGHT'}
    steady = [o for o in kit.lamps['steady'] if o.type == 'LIGHT']  # a glowing thing is joined with the rest below
    old = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE')]
    new = thin([n for n in (flat(o, dg) for o in old) if n])
    say(len(old), 'objects')
    for o in old:
        o.hide_render = o.hide_viewport = True
    bpy.ops.object.select_all(action='DESELECT')
    for n in new:
        n.select_set(True)
    bpy.context.view_layer.objects.active = new[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    one = bpy.context.object
    for o in old:
        bpy.data.objects.remove(o)
    m = one.data
    m.calc_loop_triangles()
    say('joined', len(m.loop_triangles))
    b = bmesh.new()
    b.from_mesh(m)
    # a wall in small pieces: only what is really hidden behind something is left out
    for _ in range(5):
        long = [e for e in b.edges if e.calc_length() > 1.3]
        if not long:
            break
        bmesh.ops.subdivide_edges(b, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(b, faces=b.faces[:])
    back = getattr(kit, 'BACK', 11)  # a room under the open sky may show what lies behind it, wider the farther off
    far = [f for f in b.faces for q in (f.calc_center_median(),) if q.y < FRONT or abs(q.x) > REACH + max(0, q.y - 11) * 1.3 or q.y > back]
    bmesh.ops.delete(b, geom=far, context='FACES')
    b.verts.ensure_lookup_table(); b.faces.ensure_lookup_table(); b.verts.index_update()
    tris = [tuple(v.index for v in f.verts) for f in b.faces]
    front, back = seen(tris, [v.co.copy() for v in b.verts])
    if up := b.verts.layers.float_vector.get('up'):  # what the arm hides when it is down
        more = seen(tris, [v[up].copy() if v[up].length > 0.01 else v.co.copy() for v in b.verts])
        front, back = sorted({*front, *more[0]}), sorted({*back, *more[1]})
    keep, turn = set(front), [b.faces[i] for i in back]
    gone = [f for i, f in enumerate(b.faces) if i not in keep]  # before new faces take the free places between them
    if turn:
        twin = [g for g in bmesh.ops.duplicate(b, geom=turn)['geom'] if isinstance(g, bmesh.types.BMFace)]
        bmesh.ops.reverse_faces(b, faces=twin)
        thin_ = {}
        for f in (*turn, *twin):
            f.material_index = thin_.setdefault(f.material_index, len(m.materials) + len(thin_))
        for i in thin_:
            m.materials.append(leafy(m.materials[i]))
    bmesh.ops.delete(b, geom=gone, context='FACES')
    b.to_mesh(m)
    b.free()
    say('seen', len(front), 'and from behind', len(back))
    m.uv_layers['UVMap'].active_render = True
    m.uv_layers.new(name='bake')
    m.uv_layers.active = m.uv_layers['bake']
    m.uv_layers['UVMap'].active_render = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.0004, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    share(m)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=0.0004)
    bpy.ops.object.mode_set(mode='OBJECT')
    say('unwrapped')
    c = s.cycles
    s.render.engine = 'CYCLES'
    c.device, c.samples, c.use_adaptive_sampling, c.max_bounces, c.sample_clamp_indirect = kit.device(), SAMPLES, False, 5, 5
    c.caustics_reflective = c.caustics_refractive = False
    s.render.threads_mode, s.render.threads = 'FIXED', int(os.environ.get('CORES', '2'))
    s.render.bake.view_from = 'ACTIVE_CAMERA'
    s.render.bake.margin = 4
    bg = s.world.node_tree.nodes['Background'].inputs[1]
    light = bg.default_value
    glowing = {}
    for x in m.materials:  # what glows by itself belongs to the moving light only where the room says so
        p = next((q for q in x.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None) if x and x.node_tree else None
        if p:
            glowing[x.name] = p.inputs['Emission Strength'].default_value
    # where its light comes from: [x, y, z, r, g, b (watts), 1 when it flickers], for highlights; an area light has no spot to shine from
    lights = [[*(round(v, 3) for v in o.location), *(round(o.data.energy * v, 2) for v in o.data.color), int(o not in steady)] for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'POINT']
    lit = {'steady': steady, 'live': []}
    lit['live'] = [o for o in bpy.data.objects if o.type == 'LIGHT' and o not in lit['steady']]

    def bake(group, color=False):
        i = bpy.data.images.new(group, SIZE, SIZE, float_buffer=True)
        for x in m.materials:
            t = x.node_tree.nodes.new('ShaderNodeTexImage')
            t.image = i
            for q in x.node_tree.nodes:
                q.select = False
            t.select = True
            x.node_tree.nodes.active = t
        if color:
            c.samples = 32 if any('aged' in x for x in m.materials if x) else 4  # wear and dirt are found by feeling around
            bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_clear=True)
            c.samples = SAMPLES
        else:
            for k, os_ in lit.items():
                for o in os_:
                    o.hide_render = k != group
            bg.default_value = light if group == 'steady' else 0
            bpy.ops.object.bake(type='COMBINED', use_clear=True)
        say('traced', 'color' if color else group)
        a = np.empty(SIZE * SIZE * 4, np.float32)
        i.pixels.foreach_get(a)
        bpy.data.images.remove(i)
        return a.reshape(SIZE, SIZE, 4)[::-1, :, :3] * (1 if color else gain)

    from PIL import Image
    os.makedirs(out_dir := OUT, exist_ok=True)
    rest = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', rest)
    if 'up' in m.attributes:
        up = np.empty_like(rest); m.attributes['up'].data.foreach_get('vector', up); up = up.reshape(-1, 3)
        m.vertices.foreach_set('co', np.where(np.abs(up).sum(1, keepdims=True) > 0.01, up, rest.reshape(-1, 3)).ravel()); m.update()
        say('half up', int((np.abs(up).sum(1) > 0.01).sum()))
    paint = bake('color', True) + 0.03
    for f, group in (('3a', 'steady'), ('3b', 'live')):
        a = clean(bake(group) / paint) * paint  # only the light has grain; the stone keeps its detail
        Image.fromarray((np.clip((np.clip(a, 0, 4) / 4) ** (1 / 2.2), 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{out_dir}/{name}-{f}.webp', quality=82, method=5)
        say('baked', group)
    if os.environ.get('SURFACE'):
        surface(m, f'{out_dir}/{name}')
    m.vertices.foreach_set('co', rest); m.update()
    m.calc_loop_triangles()
    uv, spots, co, at, idx = m.uv_layers['bake'].data, {}, [], [], []
    for t in m.loop_triangles:
        for l in t.loops:
            v, u = m.loops[l].vertex_index, uv[l].uv
            k = (v, round(u.x * 65535), round(u.y * 65535))
            if k not in spots:
                spots[k] = len(co)
                co.append(m.vertices[v].co[:]); at.append(k[1:])
            idx.append(spots[k])
    co = np.array(co)
    co = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)  # the client's axes: y up, z toward the seat
    lo = co.min(0); size = np.maximum(co.max(0) - lo, 1e-6)
    head = json.dumps({'verts': len(co), 'tris': len(idx) // 3, 'lo': lo.round(4).tolist(), 'size': size.round(4).tolist(), 'front': -FRONT, 'marks': marks, **grain, **({'lamps': lights} if os.environ.get('SURFACE') else {})}).encode()
    head += b' ' * (-(len(head) + 1) % 4) + b'\n'
    with open(f'{out_dir}/{name}.room', 'wb') as f:
        f.write(head)
        q = np.round((co - lo) / size * 65535).astype('<u2'); f.write(q.tobytes()); f.write(b'\0' * (-q.nbytes % 4))
        f.write(np.array(at, '<u2').tobytes()); f.write(np.array(idx, '<u4').tobytes())
    say(name, 'saved', len(co), 'corners', len(idx) // 3, 'faces')


def floor(name):
    """a floor's own picture, for a room that names it as kit.FLOOR = (texture, scale): the client lays it over the bake"""
    if not getattr(kit, 'FLOOR', None):
        return {}
    from PIL import Image
    what, scale = kit.FLOOR
    Image.open(f'{kit.ASSETS}/{what}/diff.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(f'{OUT}/{name}-3d.webp', quality=78, method=6)
    # the bake shows some 46 spots of a meter of floor at 4096
    return {'grain': [scale, round(math.log2(1024 * scale / (46 * SIZE / 4096)) + 0.6, 2)]}


def surface(m, file):
    """what the client needs to light a room by itself: which way each spot faces (-3n), and how rough, how much of metal and how bright by itself it is (-3m)"""
    from PIL import Image
    c = bpy.context.scene.cycles
    c.samples = 8
    side = SIZE * 2 // 3

    def bake(kind, **more):
        i = bpy.data.images.new(kind, SIZE, SIZE, float_buffer=True)
        i.colorspace_settings.name = 'Non-Color'
        for x in m.materials:
            t = x.node_tree.nodes.new('ShaderNodeTexImage')
            t.image = i
            for q in x.node_tree.nodes:
                q.select = False
            t.select = True
            x.node_tree.nodes.active = t
        bpy.ops.object.bake(type=kind, use_clear=True, **more)
        a = np.empty(SIZE * SIZE * 4, np.float32)
        i.pixels.foreach_get(a)
        bpy.data.images.remove(i)
        say('traced', kind)
        return a.reshape(SIZE, SIZE, 4)[::-1, :, :3]

    def write(a, f, q):
        Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((side, side), Image.LANCZOS).save(f'{file}-{f}.webp', quality=q, method=5)

    write(bake('NORMAL', normal_space='OBJECT', normal_r='POS_X', normal_g='POS_Z', normal_b='NEG_Y'), '3n', 88)  # the client's axes
    rough, glow = bake('ROUGHNESS')[..., 0], bake('EMIT').max(2)
    for x in m.materials:  # metal has no bake of its own: it is written as light
        t = x.node_tree
        p = next((q for q in t.nodes if q.type == 'BSDF_PRINCIPLED'), None)
        e = t.nodes.new('ShaderNodeEmission')
        v = p.inputs['Metallic'].default_value if p else 0
        e.inputs['Color'].default_value = (v, v, v, 1)
        o = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL' and q.is_active_output)
        t.links.new(e.outputs[0], o.inputs['Surface'])
    write(np.stack([rough, bake('EMIT')[..., 0], glow / 4], 2), '3m', 88)


def share(m):
    """more of the picture for the floor the cards lie on, less for what is far off or behind the seat"""
    from bpy_extras.mesh_utils import mesh_linked_uv_islands
    uv = m.uv_layers['bake'].data
    him = next((q['at'] for q in marks if q['kind'] == 'bard'), None)  # his head and both hands
    for island in mesh_linked_uv_islands(m):
        faces = [m.polygons[i] for i in island]
        all_ = sum(f.area for f in faces) or 1
        x, y, z = (sum(f.center[k] * f.area for f in faces) / all_ for k in range(3))
        up = sum(f.normal.z * f.area for f in faces) / all_
        k = getattr(kit, 'CLOSE', 1) ** 0.5 if up <= 0.8 and abs(x) < 10 and -7.5 < y < 6.5 and z < 3.2 else 2 if up > 0.8 and abs(z) < 0.3 and abs(x) < 9 and -8 < y < 6 else 0.25 if y > 14 and z < 7 else 0.7 if y < -8 or y > 9 or z > 7 else 1
        if him and (math.dist((x, y, z), him[1]) < 0.42 or min(math.dist((x, y, z), q) for q in him[2:4]) < 0.24):
            k = 3
        if cared((x, y, z)):
            k = 3
        for f in faces:
            for l in f.loop_indices:
                uv[l].uv = uv[l].uv * k


def clean(a):
    """takes the grain out: each point becomes the mean of its neighbors that look like it"""
    lum = np.log1p(a.mean(2) * 8)
    out, w = a.copy(), np.ones(lum.shape, np.float32)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1), (2, 0), (-2, 0), (0, 2), (0, -2)):
        b, l = np.roll(a, (dy, dx), (0, 1)), np.roll(lum, (dy, dx), (0, 1))
        k = np.exp(-((l - lum) / 0.16) ** 2) * (0.8 if abs(dx) + abs(dy) < 2 else 0.5)
        out += b * k[..., None]
        w += k
    return out / w[..., None]


kit.save, kit.mark = save, mark
os.environ['REAL'] = '1'
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[1] + '.py'))
