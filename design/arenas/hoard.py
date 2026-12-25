"""A dragon's hoard: heaps of gold in a cave, and two eyes in the dark behind them."""
import random
from kit import *
from mathutils import noise
reset()
world((0.03, 0.03, 0.05), 0.4)
r = random.Random(12)
rock, slab = tex('rock_face_03', 0.2, (0.3, 0.27, 0.27), bump=2.2), tex('monastery_stone_floor', 0.2, (0.3, 0.27, 0.25), bump=1.6)
gold, old = plain((0.95, 0.62, 0.18), 0.24, 1), plain((0.6, 0.36, 0.12), 0.4, 1)
gem = {c: plain(c, 0.05, 0, clear=0.4) for c in ((0.8, 0.03, 0.05), (0.03, 0.5, 0.2), (0.05, 0.15, 0.85), (0.6, 0.1, 0.8))}
bpy.ops.mesh.primitive_grid_add(x_subdivisions=240, y_subdivisions=220, size=1, location=(0, 2, -0.12))
g = bpy.context.object; g.scale = (40, 34, 1); bpy.ops.object.transform_apply(scale=True)
for v in g.data.vertices:
    x, y = v.co.x, v.co.y + 2
    far = max(0, max(abs(x) / 8.6, y / 6.6) - 1)
    mouth = max(0, 1 - ((x / 3.4) ** 2)) if y > 5 else 0
    v.co.z = noise.noise((x * 0.7, y * 0.7, 1)) * 0.12 + min(8, far * 11) * (0.75 + 0.6 * noise.noise((x * 0.35, y * 0.35, 5))) * (1 - 0.97 * mouth)
g.data.materials.append(rock); bpy.ops.object.shade_smooth()
box((0, -0.6, -0.35), (12.4, 8.6, 0.38), slab, bevel=0.14)
# ---- the way into the dark, with what lives there
box((0, 12, -1), (14, 0.4, 9), plain((0.004, 0.003, 0.004), 1), bevel=0)
for k in (-1, 1):
    for i in range(7):  # teeth of stone around it
        a = 0.25 + i * 0.2; x, z = 3.7 * math.cos(a) * k, 4.6 * math.sin(a)
        o = ball((x, 6.8, z), 0.85 + 0.25 * r.random(), rock, 1.2); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.5; d.texture, d.strength, d.texture_coords = t, 0.8, 'GLOBAL'
        if i > 2:
            tube((x * 0.86, 6.5, z - 1.35), 0.02, 1.0 + 0.4 * r.random(), rock, top=0.2, n=9)
eye = plain((0.1, 0.02, 0), 0.4, glow=(1, 0.42, 0.04), k=7)
hide = tex('rock_wall_10', 1.1, (0.16, 0.05, 0.04), 0.35, bump=2.5)
# the head rests on the gold: a long muzzle, a brow, horns
def blob(at, size, turn=0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=at, segments=48, ring_count=28, rotation=(0, 0, turn)); bpy.context.object.scale = size
    return _hide()
def _hide():
    o = bpy.context.object; o.data.materials.append(hide); bpy.ops.object.shade_smooth(); return o
blob((0, 7.7, 1.75), (1.25, 1.35, 0.95)); blob((0, 6.35, 1.35), (0.72, 1.35, 0.5)); blob((0, 5.45, 1.32), (0.55, 0.5, 0.4)); blob((0, 9.6, 2.0), (1.5, 1.6, 1.2)); blob((0, 6.5, 0.92), (0.6, 1.3, 0.25))
for k in (-1, 1):
    blob((k * 0.62, 7.0, 2.18), (0.5, 0.62, 0.24), k * -0.35)
    o = ball((k * 0.72, 6.62, 1.98), 0.2, eye, 0.75, group='live'); box((k * 0.72, 6.42, 1.84), (0.045, 0.03, 0.27), plain((0, 0, 0), 1), bevel=0)
    mark('pulse', (k * 0.72 - 0.5, 6.4, 1.6), (k * 0.72 + 0.5, 6.4, 1.6), (k * 0.72 + 0.5, 6.4, 2.4), (k * 0.72 - 0.5, 6.4, 2.4), color=[0.7, 0.2, 0.02], speed=0.35)
    pipe([(k * 0.7, 8.2, 2.5), (k * 1.15, 8.7, 3.2), (k * 1.3, 8.6, 4.0), (k * 1.1, 8.1, 4.6)], 0.17, plain((0.12, 0.09, 0.07), 0.45)); tube((k * 1.1, 8.1, 4.5), 0.16, 0.55, plain((0.12, 0.09, 0.07), 0.45), top=0.0)
    for i in range(4):
        tube((k * (1.1 + 0.05 * i), 7.4 + 0.35 * i, 1.7 - 0.1 * i), 0.1, 0.6, hide, top=0, rot=(0, k * 1.2, 0), n=8)
    ball((k * 0.2, 5.02, 1.45), 0.07, plain((0, 0, 0), 1)); lamp((k * 0.7, 5.9, 2.2), 26, (1, 0.42, 0.08), 'live', 0.1)
    for i in range(5):
        tube((k * (0.35 + 0.05 * i), 5.25 + 0.33 * i, 0.86), 0.055, 0.26, plain((0.75, 0.68, 0.5), 0.4), top=0, rot=(math.pi, 0, 0), n=8)
for i in range(6):
    tube((0, 6.9 + 0.5 * i, 2.25 + 0.12 * i), 0.13, 0.6, hide, top=0, n=6)
# ---- heaps of coins: one mesh, laid on mounds
coin = None
def mound(x, y, w, h, n):
    global coin
    o = ball((x, y, -0.1), w, old, h / w); d = o.modifiers.new('n', 'DISPLACE'); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = 0.35; d.texture, d.strength, d.texture_coords = t, 0.25, 'GLOBAL'
    for _ in range(n):
        a, q = r.random() * 2 * math.pi, math.sqrt(r.random()) * 1.12
        px, py = x + w * q * math.cos(a), y + w * q * math.sin(a); z = -0.1 + h * math.sqrt(max(0, 1 - q * q)) + 0.05
        if px > -6.1 and px < 6.1 and -4.8 < py < 3.5:
            continue
        if coin is None:
            tube((0, 0, -9), 0.085, 0.022, gold, n=18); coin = bpy.context.object
        c = coin.copy(); c.location, c.rotation_euler = (px, py, max(0.02, z)), (r.uniform(-0.7, 0.7), r.uniform(-0.7, 0.7), 0); bpy.context.scene.collection.objects.link(c)
        if r.random() < 0.006:
            m = r.choice(list(gem.values())); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r.uniform(0.08, 0.12), location=(px, py, max(0.08, z + 0.08))); bpy.context.object.data.materials.append(m)
for x, y, w, h, n in ((-7.9, 4.6, 2.1, 1.5, 1400), (7.8, 4.7, 2.2, 1.6, 1400), (-8.3, 0.2, 1.7, 1.0, 900), (8.4, -0.4, 1.7, 1.0, 900), (-7.9, -4.7, 1.8, 1.0, 1000), (8.0, -5.0, 1.8, 0.95, 1000), (-3.4, 5.6, 1.7, 0.9, 600), (3.4, 5.6, 1.7, 0.85, 600), (0, 5.4, 2.2, 0.6, 600)):
    mound(x, y, w, h, n)
for _ in range(110):  # strewn over the floor's rim
    a = r.random() * 2 * math.pi; x, y = 6.3 * math.cos(a) + r.uniform(-0.5, 0.5), -0.6 + 4.5 * math.sin(a) + r.uniform(-0.4, 0.4)
    c = coin.copy(); c.location, c.rotation_euler = (x, y, 0.045), (0, 0, 0); bpy.context.scene.collection.objects.link(c)
model('treasure_chest', (-6.9, 3.5, 0.15), 0.6, 1.2); model('treasure_chest', (7.2, 2.2, 0.1), -0.8, 1.1); model('treasure_chest', (-7.2, -2.6, 0.1), 1.2, 1.0)
model('brass_goblets', (6.8, -3.4, 0.2), 0.3, 0.5); model('brass_vase_01', (-6.8, 1.4, 0.05), 0, 1.0); model('brass_vase_03', (7.0, 0.7, 0.1), 0, 0.9); model('brass_pot_01', (-6.7, -4.2, 0.1), 0.5, width=0.8)
model('kite_shield', (5.4, 5.0, 0.4), -0.3, 1.5, tilt=(-0.5, 0)); model('antique_estoc', (-5.4, 4.9, 0.5), 0.6, 2.0, tilt=(0, -0.35)); model('marble_bust_01', (-8.6, 2.6, 0.6), 0.7, 1.0); model('ornate_medieval_mace', (7.2, -2.9, 0.12), 0.4, 1.3, tilt=(math.pi / 2, 0))
# ---- a seal of gold in the floor
ring((0, -0.6, 0.03), 3.2, 0.06, gold); ring((0, -0.6, 0.03), 2.95, 0.02, gold); ring((0, -0.6, 0.03), 0.9, 0.04, gold)
for i in range(10):
    a = i * math.pi / 5 + math.pi / 10; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), u * math.sin(a) - 0.6 + w * math.cos(a), 0.03)
    pipe([f(0.95, 0.12), f(1.8, 0.32), f(2.9, 0), f(1.8, -0.32), f(0.95, -0.12)], 0.022, gold)
for x, y in ((-6.6, 5.0), (6.6, 5.2), (-7.0, -1.2), (7.0, -1.6)):  # torches left by those who came before
    pipe([(x, y, 0), (x, y, 1.9)], 0.06, old); tube((x, y, 1.8), 0.08, 0.3, old, top=0.18, n=10); lamp((x, y - 0.1, 2.5), 125, (1, 0.5, 0.18), 'live', 0.2); mark('flame', (x, y, 2.0), (x, y, 2.9))
for x, y, c in ((-9.5, -2.2, (0.3, 0.7, 1)), (9.6, 2.4, (0.55, 0.35, 1)), (-9.4, 6.0, (0.3, 0.7, 1)), (9.5, -3.0, (0.55, 0.35, 1))):  # crystals
    for i in range(6):
        tube((x + r.uniform(-0.4, 0.4), y + r.uniform(-0.4, 0.4), 0.6), 0.16, r.uniform(0.6, 1.4), plain(c, 0.1, glow=c, k=0.9), top=0.03, rot=(r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), 0.1), n=6)
    lamp((x * 0.95, y, 1.8), 40, c, 'steady', 0.4)
lamp((0, -2, 10), 260, (0.85, 0.8, 0.9), 'steady', 7, 'AREA', to=(0, 0, 0)); lamp((0, 3.6, 7), 150, (1, 0.6, 0.35), 'steady', 1.4, 'AREA', to=(0, 6.8, 1.2))
save('hoard', '/w/rooms')
