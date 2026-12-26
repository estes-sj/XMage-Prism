"""Coats of arms of houses that never were: a shield of one or two colors, its mark, and swords behind it."""
from kit import *

TINT = {'blue': (0.02, 0.06, 0.2), 'red': (0.24, 0.02, 0.02), 'green': (0.02, 0.11, 0.05), 'black': (0.012, 0.013, 0.016), 'white': (0.62, 0.64, 0.68), 'gold': (0.62, 0.38, 0.09), 'violet': (0.1, 0.03, 0.18)}
paint = lambda c: plain(TINT[c], 0.42, 0.75 if c == 'gold' else 0.1)
half = [(0.5, 1.2), (0.5, 0.66), (0.46, 0.42), (0.36, 0.22), (0.2, 0.07), (0, 0)]
SHIELD = [(-x, z) for x, z in half[::-1]][1:][::-1]; SHIELD = [(x, z) for x, z in half] + [(-x, z) for x, z in half[-2::-1]]


def charge(kind, m):
    """what a shield shows, inside -0.4..0.4 by 0.1..1.1"""
    y, t = -0.05, 0.035
    if kind == 'pine':
        for z, w, h in ((0.78, 0.17, 0.3), (0.56, 0.24, 0.34), (0.34, 0.31, 0.38)):
            plate([(-w, z), (w, z), (0, z + h)], t, m, y)
        plate([(-0.045, 0.2), (0.045, 0.2), (0.045, 0.36), (-0.045, 0.36)], t, m, y)
    elif kind == 'peaks':
        plate([(-0.4, 0.38), (0.4, 0.38), (0.24, 0.66), (0.15, 0.56), (-0.05, 0.96), (-0.22, 0.62), (-0.29, 0.7)], t, m, y); ball((0.24, y - 0.02, 0.95), 0.075, m, 1)
    elif kind == 'tower':
        plate([(-0.2, 0.25), (0.2, 0.25), (0.17, 0.78), (0.25, 0.84), (0.25, 1.02), (0.13, 1.02), (0.13, 0.93), (0.06, 0.93), (0.06, 1.02), (-0.06, 1.02), (-0.06, 0.93), (-0.13, 0.93), (-0.13, 1.02), (-0.25, 1.02), (-0.25, 0.84), (-0.17, 0.78)], t, m, y)
        plate([(-0.06, 0.25), (0.06, 0.25), (0.06, 0.42), (0, 0.5), (-0.06, 0.42)], t + 0.012, paint('black'), y)
    elif kind == 'axes':
        for k in (-1, 1):
            pipe([(k * 0.3, y - 0.03 - 0.02 * k, 0.25), (-k * 0.27, y - 0.03 - 0.02 * k, 1.03)], 0.024, m)
            plate([(-k * 0.16, 0.83), (-k * 0.25, 0.97), (-k * 0.41, 0.93), (-k * 0.4, 0.72), (-k * 0.31, 0.68)][::k], t + 0.03, m, y)
    elif kind == 'flake':
        for i in range(6):
            a = math.pi / 2 + i * math.pi / 3; f = lambda u, w: (u * math.cos(a) - w * math.sin(a), y - 0.02, 0.66 + u * math.sin(a) + w * math.cos(a)); pipe([f(0, 0), f(0.34, 0)], 0.022, m)
            for u in (0.17, 0.26):
                pipe([f(u + 0.07, 0.085), f(u, 0), f(u + 0.07, -0.085)], 0.017, m)
    elif kind == 'key':
        ring((0, y - 0.02, 0.92), 0.12, 0.03, m, rot=(math.pi / 2, 0, 0)); pipe([(0, y - 0.02, 0.8), (0, y - 0.02, 0.26)], 0.03, m)
        for z in (0.29, 0.41):
            plate([(0, z), (0.17, z), (0.17, z + 0.07), (0, z + 0.07)], t, m, y)
    else:  # a hammer over an anvil
        plate([(-0.32, 0.6), (0.2, 0.6), (0.36, 0.55), (0.2, 0.47), (0.08, 0.45), (0.07, 0.36), (0.18, 0.28), (-0.18, 0.28), (-0.07, 0.36), (-0.08, 0.45), (-0.32, 0.47)], t, m, y)
        pipe([(-0.24, y - 0.02, 0.72), (0.12, y - 0.02, 0.92)], 0.022, m); plate([(0.04, 0.98), (0.12, 0.8), (0.24, 0.86), (0.16, 1.04)], t + 0.02, m, y)


def arms(at, turn, high, field, second, kind, mark_, split='none', crossed=False):
    with placed(at, (0.06, 0, turn), high / 1.2):
        if crossed:
            for k in (-1, 1):
                with placed((-k * 0.62, 0.0, -0.12), (0, k * 0.72, 0)):
                    pipe([(0, 0.03, 0), (0, 0.03, 1.75)], 0.02, plain((0.55, 0.58, 0.64), 0.3, 1)); pipe([(-0.13, 0.03, 0.3), (0.13, 0.03, 0.3)], 0.024, paint('gold')); ball((0, 0.03, -0.02), 0.045, paint('gold'))
        plate(SHIELD, 0.05, paint(field))
        if split == 'pale':
            plate([(x, z) for x, z in SHIELD if x >= 0] + [(0, 1.2)], 0.056, paint(second))
        elif split == 'chief':
            plate([(-0.5, 0.8), (0.5, 0.8), (0.5, 1.2), (-0.5, 1.2)], 0.056, paint(second))
        elif split == 'bend':
            plate([(-0.5, 1.2), (-0.5, 0.98), (0.3, 0.16), (0.42, 0.33), (-0.28, 1.2)][::-1], 0.056, paint(second))
        pipe([(x, -0.03, z) for x, z in SHIELD] + [(0.5, -0.03, 1.2), (0.5, -0.03, 1.1)], 0.032, plain((0.4, 0.42, 0.47), 0.32, 1))
        charge(kind, paint(mark_))


def hook(x, z, y, iron):
    tube((x, y + 0.04, z), 0.06, 0.03, iron, rot=(math.pi / 2, 0, 0), n=16); pipe(smooth([(x, y, z), (x, y - 0.17, z - 0.03), (x, y - 0.24, z + 0.01), (x, y - 0.24, z + 0.09)], 4), 0.02, iron)


def board(x, z, w, h, B, dark, wood, brass):
    """a panel in a frame on the back wall at y = B, its foot at z"""
    box((x, B + 0.0, z), (w, 0.1, h), dark, bevel=0.03)
    for d in (0, h - 0.09):
        box((x, B - 0.05, z + d), (w + 0.1, 0.08, 0.09), wood, bevel=0.02)
    for i in (-1, 1):
        box((x + i * (w / 2 - 0.02), B - 0.05, z), (0.09, 0.08, h), wood, bevel=0.02); [tube((x + i * (w / 2 - 0.02), B - 0.1, z + q), 0.035, 0.03, brass, rot=(math.pi / 2, 0, 0), n=12) for q in (0.05, h - 0.05)]


def across(name, x, z, long, turn, y):
    """a weapon through its middle at x and z"""
    model(name, (x - long / 2 * math.sin(turn), y, z - long / 2 * math.cos(turn)), 0, long, tilt=(0, turn))
