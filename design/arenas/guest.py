"""The tavern's guests: two old friends of the road on their stools, facing -y. `python guest.py out.png` makes a portrait of them.
The arm with the mug is a thing of its own (kit.swing): it is modeled raised, and the client lowers it."""
import random
import sys
from kit import *
from kit import _shoot

SHOULDER, RAISED = (0.225, -0.01, 1.2), 0.62  # where the arm turns, and how high it is modeled (radians)


def tankard(at, tip, m, iron, foam):
    with placed(at, (tip, 0, 0)):
        tube((0, 0, -0.1), 0.075, 0.2, m, top=0.066, n=20)
        for h in (-0.075, 0.065):
            ring((0, 0, h), 0.074, 0.009, iron)
        ring((0, 0.095, 0.0), 0.052, 0.012, iron, rot=(0, math.pi / 2, 0))
        ball((0, 0, 0.1), 0.068, foam, 0.5); ball((0.03, -0.03, 0.115), 0.036, foam, 0.7); ball((-0.035, 0.02, 0.11), 0.04, foam, 0.6)


def guest(coat, under, hair, long_beard=True, hood=False, raises=True, seed=1):
    """returns the parts of the arm that raises the mug"""
    r = random.Random(seed)
    skin, wool, linen = skinned(plain((0.58, 0.31, 0.2), 0.5), 0.03), plain(coat, 0.92), plain(under, 0.85)
    leather, iron, brass = plain((0.09, 0.042, 0.02), 0.5), plain((0.3, 0.3, 0.32), 0.35, 1), plain((0.72, 0.47, 0.15), 0.3, 1)
    oak, foam, locks, ink, white = tex('dark_wood', 0.6, (0.62, 0.42, 0.27)), plain((0.88, 0.82, 0.68), 0.8), plain(hair, 0.6), plain((0.012, 0.008, 0.006), 0.25), plain((0.85, 0.82, 0.76), 0.25)
    for k in (-1, 1):  # legs and heavy boots
        kx, fx = k * 0.19, k * 0.22
        loft(smooth([(k * 0.11, 0.06, 0.68, 0.13, 0.115), (k * 0.16, -0.18, 0.7, 0.122, 0.112), (kx, -0.4, 0.66, 0.093, 0.095), (fx, -0.42, 0.46, 0.085, 0.09), (fx, -0.4, 0.33, 0.075, 0.08)], 5), leather if hood else linen, 20)
        loft(smooth([(fx, -0.41, 0.4, 0.108, 0.11), (fx, -0.4, 0.36, 0.1, 0.1), (fx, -0.39, 0.2, 0.076, 0.082), (fx, -0.39, 0.09, 0.072, 0.08)], 5), leather, 20)
        loft(smooth([(fx, -0.32, 0.05, 0.05, 0.045), (fx, -0.4, 0.06, 0.068, 0.06), (fx, -0.53, 0.05, 0.066, 0.046), (fx, -0.61, 0.036, 0.03, 0.028)], 5), leather, 18); ring((fx, -0.4, 0.385), 0.107, 0.012, brass)
    # a stout body in a wool coat, its skirt over the stool, a broad belt
    loft(smooth([(0, 0.05, 0.52, 0.29, 0.25), (0, 0.05, 0.66, 0.265, 0.225), (0, 0.02, 0.8, 0.25, 0.215), (0, 0.0, 0.95, 0.245, 0.2), (0, 0.01, 1.1, 0.24, 0.17), (0, 0.02, 1.22, 0.2, 0.13), (0, 0.02, 1.3, 0.1, 0.09)], 7), wool, 40)
    ring((0, 0.015, 0.8), 0.25, 0.026, leather).scale = (1, 0.87, 1.5); box((0, -0.215, 0.77), (0.1, 0.025, 0.075), brass, bevel=0.01)
    for i in range(4):
        ball((0, -0.205 + 0.02 * abs(i - 0.5), 0.9 + i * 0.085), 0.016, brass)
    for k in (-1, 1):  # a collar of fleece
        for i in range(9):
            a = i * 0.36; ball((k * 0.13 * math.sin(a), 0.02 - 0.12 * math.cos(a), 1.285 + 0.012 * r.random()), 0.045, plain((0.5, 0.44, 0.36), 1), 0.85)
    # the arm that leans on the table
    ball((-0.19, 0.0, 1.2), 0.1, wool, 1)
    loft(smooth([(-0.2, 0.0, 1.21, 0.092, 0.095), (-0.28, -0.08, 1.05, 0.08, 0.082), (-0.27, -0.24, 0.93, 0.07, 0.072), (-0.17, -0.42, 0.93, 0.058, 0.058)], 6), wool, 20); ring((-0.17, -0.41, 0.93), 0.06, 0.016, leather, rot=(math.pi / 2, 0, 0.4))
    ball((-0.13, -0.47, 0.93), 0.052, skin, 0.75)
    for i in range(4):
        pipe(smooth([(-0.155 + 0.026 * i, -0.49, 0.94), (-0.145 + 0.026 * i, -0.535, 0.935), (-0.135 + 0.024 * i, -0.555, 0.91)], 4), 0.0135, skin)
    # ---- the head: a broad nose, bushy brows, cheeks red from the mead
    with placed((0, -0.02, 1.46), (0.02, 0, 0.12)):
        loft(smooth([(0, -0.03, -0.14, 0.055, 0.06), (0, -0.02, -0.08, 0.092, 0.1), (0, 0, 0.0, 0.106, 0.116), (0, 0.004, 0.06, 0.104, 0.114), (0, 0.01, 0.115, 0.08, 0.086), (0, 0.012, 0.142, 0.02, 0.02)], 6), skin, 28)
        loft(smooth([(0, -0.108, 0.035, 0.014, 0.012), (0, -0.13, 0.0, 0.021, 0.02), (0, -0.142, -0.022, 0.028, 0.021), (0, -0.115, -0.038, 0.02, 0.012)], 6), plain((0.66, 0.27, 0.18), 0.45), 18)
        for k in (-1, 1):
            ball((k * 0.055, -0.078, -0.02), 0.037, plain((0.66, 0.26, 0.18), 0.5), 0.8); ball((k * 0.041, -0.1, 0.02), 0.0155, white); ball((k * 0.04, -0.111, 0.019), 0.0078, ink); ball((k * 0.108, 0.01, 0.0), 0.027, skin, 1.4)
            loft(smooth([(k * 0.018, -0.116, 0.062, 0.009, 0.009), (k * 0.046, -0.114, 0.07, 0.013, 0.012), (k * 0.086, -0.086, 0.045, 0.005, 0.005)], 5), locks, 10)
            loft(smooth([(k * 0.004, -0.128, -0.05, 0.014, 0.014), (k * 0.045, -0.122, -0.062, 0.017, 0.015), (k * 0.088, -0.1, -0.095, 0.004, 0.004)], 6), locks, 12)  # half a moustache
        drop = 0.36 if long_beard else 0.17
        for i in range(15):  # a beard in locks
            a = (i - 7) / 7 * 1.45; x, y = 0.1 * math.sin(a), -0.108 * math.cos(a)
            f = drop * (1 - 0.55 * abs(a) / 1.45) * r.uniform(0.88, 1.1)
            loft(smooth([(x, y + 0.01, -0.03 - 0.045 * math.cos(a), 0.021, 0.02), (x * 1.08, y * 1.14, -0.08 - f * 0.25, 0.029, 0.027), (x * 0.8, y * 1.25, -0.1 - f * 0.65, 0.023, 0.022), (x * 0.45 + r.uniform(-0.01, 0.01), y * 1.15, -0.1 - f, 0.004, 0.004)], 6), locks, 9)
        if long_beard:
            ring((0, -0.137, -0.33), 0.034, 0.012, brass)
        if hood:
            for i in range(9):  # a hood pushed back on the neck
                a = i / 8 * math.pi; ball((0.13 * math.cos(a), 0.05 + 0.09 * math.sin(a), -0.13), 0.055, wool, 0.9)
        for i in range(17):  # hair, swept back
            a = (i / 16 - 0.5) * 3.3; x, y = 0.108 * math.sin(a), 0.012 + 0.118 * math.cos(a)
            loft(smooth([(x * 0.3, -0.03 + y * 0.35, 0.146, 0.02, 0.016), (x * 0.85, y * 0.8, 0.105, 0.03, 0.022), (x * 1.08, y * 1.08, 0.02, 0.028, 0.02), (x * 1.12, y * 1.16, -0.1 - 0.03 * r.random(), 0.005, 0.005)], 6), locks, 9)
    # ---- the arm with the mug
    had = set(bpy.data.objects); x, y, z = SHOULDER; c, s = math.cos(RAISED), math.sin(RAISED); at = lambda u, w=0.0, d=0.0: (x + d, y - u * c + w * s, z + u * s + w * c)
    ball((x - 0.01, y, z), 0.1, wool, 1)
    loft([(*p[:3], p[3], p[3]) for p in smooth([(*at(0.0), 0.098, 0.098), (*at(0.15, -0.045, 0.02), 0.086, 0.086), (*at(0.27, -0.06, 0.02), 0.076, 0.076), (*at(0.42, -0.005), 0.06, 0.06)], 6)], wool, 20)
    loft([(*at(0.4, -0.012), 0.069, 0.069), (*at(0.445, 0.0), 0.066, 0.066)], leather, 20); loft([(*at(0.44, 0.0), 0.036, 0.036), (*at(0.5, 0.01), 0.04, 0.04)], skin, 14)
    ball(at(0.515, 0.0), 0.047, skin, 1)
    for i in range(4):
        q = at(0.545, -0.045 + 0.027 * i); ball((q[0] + 0.012, q[1], q[2]), 0.019, skin)
    tankard(at(0.6, 0.02), 0.32, oak, iron, foam)
    arm = [o for o in bpy.data.objects if o not in had]
    if not raises:  # his friend keeps his on the table
        lower(arm, -0.98)
    return arm


def lower(arm, by):
    """turns the arm down around the shoulder"""
    h = bpy.data.objects.new('joint', None); bpy.context.scene.collection.objects.link(h); h.location = SHOULDER; bpy.context.view_layer.update()
    for o in arm:
        if o.parent is None:
            o.parent = h; o.matrix_parent_inverse = h.matrix_world.inverted()
    h.rotation_euler = (-by, 0, 0)


if __name__ == '__main__':
    reset((-0.2, -5.6, 2.5), (0.1, 0, 0.95), 55)
    world((0.35, 0.34, 0.36), 0.4)
    box((0, 0, -0.1), (30, 30, 0.1), plain((0.11, 0.08, 0.06), 0.8), bevel=0)
    lamp((-2.5, -3, 3), 150, (1, 0.7, 0.45), 'steady', 0.7); lamp((3, -1.5, 2.6), 100, (1, 0.55, 0.28), 'steady', 0.6); lamp((0.4, 2.5, 3), 130, (0.65, 0.75, 1), 'steady', 0.6)
    for px, turn, a in ((-1.05, 0.55, dict(coat=(0.07, 0.2, 0.07), under=(0.2, 0.13, 0.08), hair=(0.42, 0.13, 0.03))), (1.05, -math.pi / 2, dict(coat=(0.05, 0.13, 0.3), under=(0.25, 0.2, 0.15), hair=(0.42, 0.4, 0.38), long_beard=False, hood=True))):
        with placed((px, 0, 0), (0, 0, turn)):
            model('wooden_stool_01', (0, 0.05, 0), 0.3, 0.62, tint=(0.7, 0.55, 0.45)); guest(**a, seed=int(px * 3) + 5)
    from PIL import Image
    a = _shoot('/tmp/guest.exr', 960, 640, 12)
    Image.fromarray((tone(a * 1.2) * 255).astype(np.uint8)).save(sys.argv[1])
