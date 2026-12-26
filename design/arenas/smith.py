"""The smith of the lava forge: a giant of black stone with fire in his seams. He faces -y, his anvil stands at his left hand.
`python smith.py out.png` makes a portrait of him. The arm that swings is a thing of its own: see kit.sprite."""
import random
import sys
from kit import *
from kit import _shoot

SHOULDER, RAISED, LANDS = (0.86, -0.3, 2.02), 0.75, 0.65  # where the arm turns, how high it is modeled, and how far below level it is when the hammer lands (radians)
ANVIL = (2.22, -0.3)


def stone():
    """basalt in blocks, with a glow deep in the joints"""
    m = bpy.data.materials.new('basalt'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new
    g, warp, add, e, n, c, h, u = N('ShaderNodeNewGeometry'), N('ShaderNodeTexNoise'), N('ShaderNodeVectorMath'), N('ShaderNodeTexVoronoi'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
    warp.inputs['Scale'].default_value = 3.0; add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = (0.16,) * 3
    L(g.outputs['Position'], warp.inputs['Vector']); L(warp.outputs['Color'], add.inputs[0]); L(g.outputs['Position'], add.inputs[2])
    e.feature = 'DISTANCE_TO_EDGE'; e.inputs['Scale'].default_value = 3.4; L(add.outputs[0], e.inputs['Vector'])
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 9, 8; L(g.outputs['Position'], n.inputs['Vector'])
    r = c.color_ramp.elements; r[0].position, r[0].color, r[1].position, r[1].color = 0.25, (0.012, 0.011, 0.012, 1), 0.8, (0.17, 0.145, 0.135, 1); L(n.outputs[0], c.inputs[0]); L(c.outputs[0], b.inputs['Base Color'])
    r = h.color_ramp.elements; r[0].position, r[0].color, r[1].position, r[1].color = 0.0, (1, 0.17, 0.015, 1), 0.036, (0, 0, 0, 1); L(e.outputs['Distance'], h.inputs[0]); L(h.outputs[0], b.inputs['Emission Color'])
    # some joints burn, others have gone cold
    w, k = N('ShaderNodeTexNoise'), N('ShaderNodeMapRange'); w.inputs['Scale'].default_value = 1.3; L(g.outputs['Position'], w.inputs['Vector']); k.inputs['From Min'].default_value, k.inputs['From Max'].default_value, k.inputs['To Max'].default_value = 0.44, 0.68, 2.4; L(w.outputs[0], k.inputs[0]); L(k.outputs[0], b.inputs['Emission Strength'])
    s = N('ShaderNodeMapRange'); s.inputs['From Max'].default_value = 0.16; L(e.outputs['Distance'], s.inputs[0]); a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 0.35; L(n.outputs[0], a.inputs[0]); L(s.outputs[0], a.inputs[2])
    L(a.outputs[0], u.inputs['Height']); u.inputs['Strength'].default_value, u.inputs['Distance'].default_value = 1, 0.07; L(u.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.62
    return m


def rough(o, k=0.09, size=0.3):
    """blocky, as if broken from a cliff"""
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; s.subdivision_type = 'SIMPLE'
    d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('v', 'VORONOI'); t.noise_scale, t.distance_metric = size, 'DISTANCE'; d.texture, d.strength, d.mid_level, d.texture_coords = t, k, 0.4, 'GLOBAL'
    return o


def fist(at, s, m):
    ball(at, 0.17 * s, m, 0.95)
    for i in range(4):
        ball((at[0] + 0.02, at[1] - 0.12 * s, at[2] - 0.13 * s + 0.085 * s * i), 0.068 * s, m)


def smith():
    """returns the parts of the swinging arm"""
    rock, iron, dark = stone(), tex('metal_plate', 0.9, (0.2, 0.18, 0.18), 0.4, 0.9), plain((0.06, 0.05, 0.05), 0.35, 1)
    hide, bronze, fire = tex('quatrefoil_jacquard_fabric', 0.01, (0.16, 0.07, 0.035), rough=0.75), plain((0.5, 0.25, 0.1), 0.34, 1), plain((0.2, 0.03, 0), 0.5, glow=(1, 0.36, 0.06), k=7)
    # ---- legs like pillars, a broad chest, shoulders wider than his hips
    for k in (-1, 1):
        rough(loft(smooth([(k * 0.4, -0.04, 0.0, 0.33, 0.42), (k * 0.4, 0.0, 0.22, 0.27, 0.3), (k * 0.36, 0.0, 0.6, 0.27, 0.28), (k * 0.27, 0.02, 1.02, 0.33, 0.33)], 5), rock, 26, flat=0.4))
    rough(loft(smooth([(0, 0.04, 0.88, 0.5, 0.36), (0, 0.03, 1.15, 0.47, 0.36), (0, 0.0, 1.5, 0.66, 0.46), (0, -0.05, 1.85, 0.84, 0.52), (0, -0.03, 2.12, 0.76, 0.46), (0, 0.0, 2.32, 0.36, 0.3)], 6), rock, 40, flat=0.35), 0.11, 0.34)
    # ---- the head sits low between the shoulders: a heavy brow, coals for eyes, a jaw like an anvil
    with placed((0.1, -0.42, 2.3), (0.12, 0, 0.32)):
        rough(loft(smooth([(0, 0.03, -0.24, 0.2, 0.19), (0, 0, -0.1, 0.25, 0.25), (0, 0.02, 0.1, 0.23, 0.25), (0, 0.05, 0.27, 0.13, 0.15)], 5), rock, 28, flat=0.5), 0.05, 0.2)
        rough(box((0, -0.2, 0.02), (0.46, 0.2, 0.13), rock, bevel=0.03), 0.04, 0.15); rough(box((0, -0.19, -0.33), (0.36, 0.2, 0.19), rock, bevel=0.04), 0.04, 0.15)
        for k in (-1, 1):
            ball((k * 0.105, -0.235, -0.035), 0.05, fire, 0.62)
        box((0, -0.262, -0.142), (0.2, 0.05, 0.032), fire, bevel=0.01)
        for k in (-1, 1):  # horns of slag
            loft(smooth([(k * 0.17, 0.02, 0.17, 0.08, 0.08), (k * 0.32, 0.03, 0.28, 0.06, 0.06), (k * 0.38, 0.0, 0.45, 0.012, 0.012)], 5), rock, 12)
    # ---- an apron of hide on iron rings, a belt with a bronze clasp
    n = 26
    rows = [[((0.3 + 0.24 * min(1, v * 1.7)) * math.sin(a), -(0.56 - 0.1 * v + 0.12 * math.sin(v * 3.0)) * math.cos(a * 0.8) - 0.02 * math.sin(a * 7 + 2) * v, 1.98 - 1.52 * v) for a in np.linspace(-1.15, 1.15, n)] for v in np.linspace(0, 1, 22)]
    g = bpy.data.meshes.new('apron'); g.from_pydata([p for q in rows for p in q], [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(21) for i in range(n - 1)]); g.materials.append(hide)
    o = bpy.data.objects.new('apron', g); bpy.context.scene.collection.objects.link(o); [setattr(f, 'use_smooth', True) for f in g.polygons]; q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = 0.035
    for k in (-1, 1):
        pipe(smooth([(k * 0.27, -0.5, 1.95), (k * 0.42, -0.42, 2.18), (k * 0.4, -0.1, 2.36)], 6), 0.035, hide); ring((k * 0.27, -0.55, 1.93), 0.06, 0.018, bronze, rot=(math.pi / 2, 0, 0))
    ring((0, 0.0, 1.12), 0.53, 0.05, dark).scale = (1, 0.92, 1.5); tube((0, -0.52, 1.12), 0.13, 0.07, bronze, rot=(math.pi / 2, 0, 0), bevel=0.02)
    # ---- the hand that holds the work: tongs, and a blade still in the making
    a = smooth([(-0.84, -0.05, 2.0, 0.25, 0.25), (-1.02, -0.3, 1.62, 0.2, 0.2), (-0.86, -0.68, 1.28, 0.18, 0.18), (-0.38, -0.92, 1.18, 0.19, 0.18), (0.02, -0.92, 1.16, 0.14, 0.14)], 6)
    rough(loft(a, rock, 24, flat=0.3), 0.06, 0.24); ball((-0.86, -0.05, 2.06), 0.34, rock, 0.9); ring((-0.2, -0.92, 1.17), 0.2, 0.045, iron, rot=(0, math.pi / 2, 0)); fist((0.12, -0.9, 1.15), 1.05, rock)
    for d in (-0.05, 0.05):
        pipe(smooth([(-0.1, -0.9 + d, 1.18), (0.9, -0.62 + d * 0.3, 1.14), (1.35, -0.5 - d, 1.12), (1.62, -0.42 - d * 0.6, 1.1)], 6), 0.026, dark)
    ax, ay = ANVIL
    box((ax, ay, 0), (0.95, 0.8, 0.5), tex('dark_wood', 0.6, (0.6, 0.45, 0.35)), bevel=0.05)
    for w, z, h in ((0.7, 0.5, 0.12), (0.42, 0.62, 0.2), (0.62, 0.8, 0.22)):
        box((ax, ay, z), (w * 1.2, w * 0.68, h), iron, bevel=0.04)
    tube((ax + 0.32, ay, 0.92), 0.12, 0.6, iron, top=0.015, rot=(0, math.pi / 2, 0))
    box((ax - 0.12, ay - 0.02, 1.02), (1.05, 0.13, 0.05), plain((0.3, 0.05, 0), 0.5, glow=(1, 0.3, 0.035), k=5), turn=0.12, bevel=0.015, group='live')
    lamp((ax, ay - 0.1, 1.35), 30, (1, 0.36, 0.08), 'live', 0.12)
    # ---- the arm with the hammer, held up; it turns around the shoulder in the plane of the picture
    had = set(bpy.data.objects); x, y, z = SHOULDER; c, s = math.cos(RAISED), math.sin(RAISED); at = lambda u, w=0.0, d=0.0: (x + u * c - w * s, y + d, z + u * s + w * c)
    ball((x, y + 0.06, z), 0.36, rock, 0.95)
    # the elbow is bent: from the shoulder down to it, and up to a fist one step from the shoulder
    rough(loft([(*p[:3], p[3], p[3]) for p in smooth([(*at(0.03, -0.02), 0.3, 0.3), (*at(0.25, -0.24), 0.27, 0.27), (*at(0.47, -0.42), 0.2, 0.2), (*at(0.68, -0.3), 0.22, 0.22), (*at(0.96, -0.04), 0.14, 0.14)], 6)], rock, 24, flat=0.3), 0.06, 0.24)
    bend = math.atan2(0.26, 0.28); ring(at(0.84, -0.15), 0.2, 0.05, iron, rot=(0, math.pi / 2 - RAISED - bend, 0)); fist(at(1.0), 1.2, rock)
    # a sledge: its handle lies level when it lands, so that the face meets the work flat
    c, s = math.cos(LANDS), math.sin(LANDS); reach = lambda u, w=0.0: at(1.0 + u * c - w * s, u * s + w * c, -0.05); ash = tex('dark_wood', 0.6, (0.6, 0.45, 0.35))
    pipe([reach(-0.34), reach(0.92)], 0.05, ash); [ring(reach(u), 0.056, 0.016, dark, rot=(0, math.pi / 2 - RAISED - LANDS, 0)) for u in (-0.3, 0.42, 0.48, 0.54)]
    with placed(reach(0.74), (0, -RAISED - LANDS, 0)):
        box((0, 0, -0.27), (0.38, 0.4, 0.54), iron, bevel=0.05)
        for k in (-1, 1):
            box((0, 0, k * 0.29 - 0.06), (0.47, 0.49, 0.12), dark, bevel=0.03); box((0, 0, k * 0.17 - 0.02), (0.41, 0.43, 0.04), bronze, bevel=0.01)
        plate([(-0.1, 0), (0, -0.12), (0.1, 0), (0, 0.12)], 0.02, plain((0.2, 0.03, 0), 0.5, glow=(1, 0.36, 0.06), k=4), -0.2)
    return [o for o in bpy.data.objects if o not in had]


if __name__ == '__main__':
    reset((1.6, -8.2, 4.6), (0.75, -0.2, 1.45), 50)
    world((0.3, 0.3, 0.36), 0.3)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.08, 0.06, 0.05), 0.8), bevel=0)
    lamp((-3, -4, 4.5), 420, (1, 0.6, 0.35), 'steady', 0.9); lamp((4.5, -1.5, 3), 260, (1, 0.36, 0.1), 'steady', 0.6); lamp((0.5, 3.5, 4.5), 300, (0.6, 0.7, 1), 'steady', 0.8)
    smith()
    from PIL import Image
    a = _shoot('/tmp/smith.exr', 760, 640, 10)
    Image.fromarray((tone(a * 1.2) * 255).astype(np.uint8)).save(sys.argv[1])
