"""A temple above the clouds at dusk: white columns, a still basin, the last sun between them."""
import random
from kit import *
reset()
world((0.18, 0.16, 0.3), 0.55)
r = random.Random(5)
white, floor = tex('marble_01', 0.3, (0.75, 0.7, 0.68), rough=0.35), tex('marble_tiles', 0.2, (0.42, 0.38, 0.42), rough=0.24)
gold, blue = plain((0.8, 0.53, 0.2), 0.26, 1), plain((0.05, 0.08, 0.2), 0.3)
SUN = (1, 0.62, 0.32)
B = 5.6
box((0, -0.8, -0.6), (19.6, 14, 0.6), floor, bevel=0.08)
for i in range(3):  # steps down into the clouds, at the back
    box((0, B + 0.75 + i * 0.6, -0.75 - i * 0.22), (20 + i, 0.7, 0.6), white, bevel=0.04)
# the sky: a wall of light far behind, dusk from gold to violet
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 30, 2), rotation=(math.pi / 2 - 0.5, 0, 0)); sky = bpy.context.object; sky.scale = (110, 60, 1)
m = bpy.data.materials.new('sky'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
co, ra, em, out = (t.nodes.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeValToRGB', 'ShaderNodeEmission', 'ShaderNodeOutputMaterial'))
sep, nz, ad = t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeTexNoise'), t.nodes.new('ShaderNodeMath')
mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 22, 1); nz.inputs['Detail'].default_value = 9; nz.inputs['Scale'].default_value = 1.6
ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 0.5
t.links.new(co.outputs['UV'], sep.inputs[0]); t.links.new(co.outputs['UV'], mp.inputs[0]); t.links.new(mp.outputs[0], nz.inputs[0]); t.links.new(nz.outputs[0], ad.inputs[0]); t.links.new(sep.outputs[1], ad.inputs[2]); t.links.new(ad.outputs[0], ra.inputs[0]); t.links.new(ra.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], out.inputs[0])
e = ra.color_ramp.elements; e[0].position, e[0].color = 0.42, (0.09, 0.06, 0.16, 1); e[1].position, e[1].color = 1.1, (0.06, 0.06, 0.2, 1)
for p, c in ((0.55, (0.3, 0.13, 0.2, 1)), (0.64, (0.75, 0.36, 0.2, 1)), (0.72, (0.5, 0.22, 0.24, 1)), (0.86, (0.16, 0.1, 0.26, 1))):
    x = e.new(p); x.color = c
em.inputs[1].default_value = 0.42
sky.data.materials.append(m); sky.visible_shadow = False


def column(x, y, h=5.2, broken=None):
    box((x, y, 0), (1.25, 1.25, 0.25), white, bevel=0.03); ring((x, y, 0.33), 0.5, 0.1, white)
    H = broken or h
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.46, depth=H - 0.4, location=(x, y, 0.4 + (H - 0.4) / 2))
    o = bpy.context.object
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 - 0.09 * abs(math.sin(a * 10)) ** 0.7
        v.co.x *= k; v.co.y *= k
        if broken and v.co.z > 0:
            v.co.z += 0.3 * math.sin(a * 2 + x) + 0.1 * math.sin(a * 7)
    o.data.materials.append(white)
    if not broken:
        ring((x, y, h), 0.5, 0.09, gold); box((x, y, h + 0.05), (1.3, 1.3, 0.3), white, bevel=0.04)


for x in (-8.6, -5.2, 5.2, 8.6):
    column(x, B - 0.2)
box((-6.9, B - 0.2, 5.5), (5.2, 1.2, 0.6), white, bevel=0.05); box((6.9, B - 0.2, 5.5), (5.2, 1.2, 0.6), white, bevel=0.05)
for k in (-1, 1):
    column(k * 8.8, 1.6); column(k * 8.8, -2.2, broken=2.3 if k > 0 else None); column(k * 8.8, -6.0)
# the basin at the back
tube((0, 4.3, 0), 1.9, 0.5, white, n=80, bevel=0.06); ring((0, 4.3, 0.5), 1.8, 0.1, gold); tube((0, 4.3, 0.42), 1.7, 0.03, plain((0.02, 0.05, 0.1), 0.02, glow=(0.03, 0.06, 0.12), k=0.6), n=80)
mark('water', (-1.35, 3.2, 0.47), (1.35, 3.2, 0.47), (1.35, 5.4, 0.47), (-1.35, 5.4, 0.47), color=[0.75, 0.5, 0.34])
tube((0, 4.3, 0.4), 0.22, 0.9, white, top=0.16); model('marble_bust_01', (0, 4.3, 1.25), 0, 1.35, tint=(0.95, 0.88, 0.85))
# the sun set in the floor
ring((0, -0.9, 0), 3.4, 0.05, gold); ring((0, -0.9, 0), 1.3, 0.05, gold)
for i in range(24):
    a = i * math.pi / 12
    L = 3.1 if i % 2 == 0 else 2.3
    pipe([(1.45 * math.cos(a - 0.09), 1.45 * math.sin(a - 0.09) - 0.9, 0.0), (L * math.cos(a), L * math.sin(a) - 0.9, 0.0), (1.45 * math.cos(a + 0.09), 1.45 * math.sin(a + 0.09) - 0.9, 0.0)], 0.026, gold)
# plants and lamps
for x, y in ((-6.9, 4.6), (6.9, 4.6), (-8.0, -4.2), (8.0, -0.3)):
    tube((x, y, 0), 0.34, 0.75, white, top=0.52, bevel=0.03); ring((x, y, 0.75), 0.5, 0.06, gold)
    model('fern_02', (x, y, 0.72), r.random() * 6, width=2.0, tint=(0.8, 0.9, 0.7))
for x, y in ((-3.2, 5.0), (3.2, 5.0), (-7.5, 0.0), (7.6, -4.3)):
    tube((x, y, 0), 0.34, 0.12, gold, bevel=0.02); tube((x, y, 0.1), 0.07, 1.5, gold); bowl((x, y, 1.85), 0.44, gold, None, 75, 2.4, x)
# ---- a key pattern round the floor, silk between the columns, creepers, gifts, benches
border(17.0, 11.6, -0.9, gold, 0.66, 0.0)
silk = plain((0.5, 0.16, 0.2), 0.75); green, stem = plain((0.09, 0.2, 0.05), 0.7), plain((0.1, 0.08, 0.04), 0.9)
for k in (-1, 1):
    cloth((k * 5.7, B - 0.25, 5.0), (k * 8.1, B - 0.25, 5.0), 0.9, silk, 6, 0.09, sag=0.5, air=1.1); cloth((k * 8.75, 1.0, 4.9), (k * 8.75, -1.6 if k < 0 else 0.4, 4.9), 0.8, silk, 5, 0.08, sag=0.4, air=1.1)
    for x, y, h in ((k * 5.2, B - 0.72, 3.6), (k * 8.35, -6.0, 3.0)):
        vine([(x + 0.4 * math.sin(i * 1.5), y - 0.25 + 0.2 * abs(math.sin(i * 1.5)), h * i / 5) for i in range(6)], stem, green, r, 0.22, 16)
    box((k * 7.1, 2.4, 0), (0.7, 2.0, 0.12), white, turn=0); box((k * 7.1, 2.4, 0.42), (0.75, 2.2, 0.12), white, bevel=0.03); [box((k * 7.1, 2.4 + d, 0.1), (0.5, 0.2, 0.34), white) for d in (-0.8, 0.8)]
    model('antique_ceramic_vase_01', (k * 2.35, 5.0, 0), k, 1.2, tint=(0.95, 0.75, 0.6)); model('brass_vase_03', (k * 7.4, -2.6, 0), 0, 1.0); model('brass_pot_01', (k * 7.8, 4.4, 0), 0, 0.5)
model('brass_goblets', (-1.4, 3.0, 0), 0.4, width=0.8); model('brass_vase_01', (1.3, 2.75, 0), 0.4, 0.7)
for i in range(130):  # petals the wind left
    x, y = r.uniform(-9, 9), r.uniform(-7, 5)
    if abs(x) > 5.6 or y > 2.6:
        leaf((x, y, 0.02), 0.11, plain((0.8, 0.45, 0.5), 0.7), r)
for i in range(24):
    a = i * math.pi / 12 + math.pi / 24; ball((3.22 * math.cos(a), 3.22 * math.sin(a) - 0.9, 0), 0.055, gold, 0.5)
for i in range(3):
    ring((0, -0.9, 0), 0.4 + 0.28 * i, 0.02, gold)
lamp((3, 24, 9), 4.2, SUN, 'steady', 0.03, 'SUN', to=(-1.2, 0, 0))
lamp((0, -3, 9), 170, (0.75, 0.72, 1), 'steady', 8, 'AREA', to=(0, 0, 0))
mark('shaft', (-6.5, 2, 0), (6.5, 2, 0), (5.5, 7, 6), (-5.5, 7, 6), color=[0.26, 0.14, 0.07])
mark('ship', (-6.8, 12, -2.4), (6.8, 12, -2.4), (6.8, 12, 2.4), (-6.8, 12, 2.4), color=[1.0, 0.55, 0.4])
save('skytemple', '/w/rooms')
