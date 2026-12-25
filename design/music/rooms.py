"""rooms.py <room>-<1|2> <outdir>: the music of the rooms, composed for XMage Prism. Quiet enough to think over.

The first piece of a room is its theme, the second one is sparser."""
import sys
from band import rng
from tunes import Score, chords, low, report, tune


class Room(Score):
    def hold(self, who, at, midi, long, vel, breath=4.2, **extra):
        """A long note: the players take turns, so that no recording runs out."""
        most = breath / self.eighth
        n = max(1, int(-(-long // most)))
        lap = .5 / self.eighth if n > 1 else 0
        for k in range(n):
            self.add(who, at + k * long / n, midi, long / n + (lap if k < n - 1 else 0), vel, loose=.012, **{**dict(attack=.45, release=.6), **extra})

    def bed(self, bar, harmony, vel, voices, rise=0., most=2):
        """Slow chords; every voice moves to the nearest note and stays when it can, `most` bars at the longest."""
        part = self.size / len(harmony[0])
        flat = [(b * self.size + h * part, *harmony[b][h]) for b in range(len(harmony)) for h in range(len(harmony[0]))]
        for who, lo, hi in voices:
            k = 0
            while k < len(flat):
                at, root, notes = flat[k]
                m = low(root, lo) if who == 'deep' or hi == lo else self.near((who, lo), notes, lo, hi)
                long = part
                while k + 1 < len(flat) and long < most * self.size and m % 12 in flat[k + 1][2] and (who != 'deep' or flat[k + 1][1] == root):
                    k += 1
                    long += part
                self.hold(who, bar * self.size + at, m, long, vel * (1 + rise * at / (len(harmony) * self.size)))
                k += 1

    def bells(self, bar, bars, vel, who='chime', ring=1.5):
        """A line of bells: each rings a little into the next."""
        for b, row in enumerate(bars):
            for at, m, long in row:
                if m is not None:
                    self.add(who, (bar + b) * self.size + at, m, long * ring if long < self.size else long, vel * rng.uniform(.8, 1.1), loose=.02)

    def scatter(self, bar, harmony, vel, order, who='pizz', lo=36, hi=64, chance=.8, long=2.):
        """Single plucked notes at the places `order` gives (eighth, step of the chord), some left out."""
        for b, row in enumerate(harmony):
            for at, k in order[b % len(order)]:
                notes = row[int(at * len(row) // self.size)][1]
                pool = [m for m in range(lo, hi) if m % 12 in notes]
                if at == 0 or rng.random() < chance:
                    self.add(who, (bar + b) * self.size + at, pool[k % len(pool)], long, vel * (1.1 if at == 0 else .8), loose=.015)


LOW = (('viola', 53, 64), ('cello', 43, 55), ('deep', 31, 31))


# ---------------------------------------------------------------- graveyard
def graveyard1(out):
    """The Names Worn Smooth: a violin by itself, five slow beats to a bar, and what is left of the others below."""
    s = Room(.34, size=10, beat=2, sway=.09, slow=(44, 1.2))
    s.scale = {4, 6, 7, 9, 11, 0, 2}
    T = lambda text: tune(text, 10)
    va = T('''b4:6 a4:2 g4:2 | f#4:4 e4:6 | g4:4 a4:2 b4:4 | c5:6 a4:4 | e5:6 d5:2 b4:2 | c5:4 a4:6 | b4:2 a4:2 g4:2 f#4:4 | e4:8 -:2''')
    ha = chords('Em D/Em G Am Em Am Em/Bm Em')
    vb = T('''g4:4 c5:4 e5:2 | d5:6 b4:4 | c5:4 e5:4 d5:2 | b4:8 -:2 | a4:4 c5:4 f5:2 | e5:6 c5:4 | c5:2 b4:2 a4:6 | b4:4 d#5:4 -:2''')
    hb = chords('C G Am Em F C Am B')
    vb2 = vb[:5] + T('e5:4 c5:2 a4:4 | b4:4 a4:2 f#4:4 | e4:8 -:2')
    hb2 = chords('C G Am Em F Am B Em')
    vc = T('''a4:6 c5:4 | b4:4 g4:6 | a4:4 c5:2 f4:4 | g4:6 e4:4 | f4:4 a4:2 d5:4 | c5:6 a4:4 | b4:4 g#4:6 | e4:8 -:2''')
    hc = chords('Am Em F C Dm Am E E')
    steps = [[(0, 0), (4, 2), (8, 1)], [(0, 0), (6, 2)], [(0, 0), (4, 3), (6, 2)], [(0, 0)]]

    s.hold('deep', 0, 40, 38, .3)
    s.bells(0, T('-:6 b4:4 | -:10 | -:4 g4:2 e4:4 | -:10'), .5)
    b = 4
    s.melody('fiddle', b, va, .56, legato=1., ornaments=.05)
    s.bed(b, ha, .24, (('deep', 31, 31),))
    s.scatter(b + 4, ha[4:], .36, steps)
    b += 8
    s.melody('fiddle', b, vb, .6, legato=1., ornaments=.06, swell=.08)
    s.bed(b, hb, .3, LOW, rise=.2)
    s.scatter(b, hb, .4, steps)
    b += 8
    # the violin listens
    s.melody('cello', b, vc, .8, up=-12, legato=1.02)
    s.bed(b, hc, .26, (('viola', 53, 64), ('deep', 31, 31)))
    s.bells(b, T('-:10 | -:4 e5:2 b4:4 | -:10 | -:4 g4:2 c5:4 | -:10 | -:4 e5:2 a4:4 | -:10 | -:2 b4:4 e4:4'), .3)
    b += 8
    s.melody('fiddle', b, va, .62, legato=1., ornaments=.08)
    s.second('viola', b, va, ha, .34)
    s.bed(b, ha, .32, (('cello', 43, 55), ('deep', 31, 31)))
    s.scatter(b, ha, .4, steps)
    b += 8
    s.melody('fiddle', b, vb2, .72, legato=1., ornaments=.08, swell=.06)
    s.bed(b, hb2, .42, LOW + (('viola', 59, 69),), rise=-.2)
    s.scatter(b, hb2, .44, steps)
    for k in (0, 2, 4):
        s.add('boom', (b + k) * 10, 0, 8, .2, loose=.01)
    b += 8
    s.melody('fiddle', b, T('b4:6 a4:2 g4:2 | f#4:4 e4:6 | -:10 | -:10'), .46, legato=1.)
    s.hold('deep', b * 10, 40, 32, .28)
    s.hold('cello', b * 10 + 14, 47, 20, .24)
    s.bells(b, T('-:10 | -:10 | b4:2 g4:2 e4:6 | -:10'), .28)
    b += 4
    return s, b, s.finish('graveyard-1', b * 10 * s.eighth + 5, out, room=(2.6, .8), loud=-20., stage=dict(fiddle=(-.12, 1.1, .5), pizz=(.2, 1.7, .5)))


def graveyard2(out):
    """No Hand on the Lantern: three bells that fall, a cello that answers late, a violin far off."""
    s = Room(.5, size=8, beat=2, sway=.12, slow=(30, 1.4))
    s.scale = {2, 4, 5, 7, 9, 10, 0}
    T = lambda text: tune(text, 8)
    bell = T('''-:2 a5:2 f5:2 d5:2 | e5:8 | -:2 g5:2 e5:2 c5:2 | d5:8 | -:2 f5:2 a5:2 f5:2 | c5:8 | -:2 e5:2 g5:2 e5:2 | c#5:8''')
    hbell = chords('Dm Am C Dm Dm F C A')
    line = T('''d4:6 e4:2 | f4:4 e4:2 d4:2 | a4:6 g4:2 | e4:6 -:2 | f4:4 g4:2 a4:2 | bb4:4 a4:4 | g4:2 f4:2 e4:4 | d4:6 -:2''')
    hline = chords('Dm Dm F Am F Gm/Dm Gm/A Dm')
    s.bells(0, bell, .28, ring=1.)
    s.bed(0, hbell, .34, (('deep', 31, 31), ('cello', 43, 50)))
    b = 8
    s.melody('cello', b, line, .7, up=-12, legato=1.02)
    s.bed(b, hline, .15, (('deep', 31, 31), ('viola', 53, 62)))
    b += 8
    s.melody('fiddle', b, T('a4:8 | g4:4 f4:4 | e4:6 -:2 | -:8 | f4:8 | e4:4 c#4:4'), .38, legato=1., swell=.1)
    s.bed(b, chords('Dm C/F Am Am Bb A'), .26, (('viola', 52, 62), ('cello', 43, 53)), rise=.2)
    s.bells(b, T('-:8 | -:8 | -:4 c5:2 a4:2 | e5:8 | -:8 | -:8'), .28, ring=1.)
    b += 6
    s.melody('cello', b, line, .74, up=-12, legato=1.02)
    s.bed(b, hline, .19, (('deep', 31, 31), ('viola', 53, 64)), rise=.15)
    s.scatter(b, hline, .3, [[(4, 3)], [(2, 2), (6, 4)], [(4, 4)], []], hi=60)
    s.bells(b, T('-:8 | -:6 a4:2 | -:8 | -:4 e5:2 c5:2 | -:8 | -:8 | -:8 | -:4 f5:2 a5:2'), .26, ring=1.)
    b += 8
    s.bells(b, T('-:2 a5:2 f5:2 d5:2 | -:8 | -:4 a4:2 d5:2 | -:8'), .28, ring=1.)
    s.hold('deep', b * 8, 38, 26, .26)
    s.hold('cello', b * 8 + 8, 45, 14, .2)
    b += 4
    return s, b, s.finish('graveyard-2', b * 8 * s.eighth + 5, out, room=(3.2, .75), loud=-20., stage=dict(fiddle=(-.5, .7, 1.1), chime=(.3, 1.35, .8)))


# ---------------------------------------------------------------- lavahall
def lavahall1(out):
    """Where the Mountain Works: big drums in threes and a two, low brass, and somebody else's hammer."""
    s = Room(.36, size=8, beat=2, lilt=(0, .03), slow=(50, .8))
    s.scale = {7, 8, 10, 0, 2, 3, 5}
    T = lambda text: tune(text, 8)
    ta = T('''g3:3 ab3 bb3:4 | ab3:3 g3 f3:4 | g3:3 bb3 c4:4 | bb3:2 ab3:2 g3:4 | g3:3 ab3 c4:4 | eb4:3 d4 c4:4 | bb3:2 ab3:2 f3:2 ab3:2 | g3:7 -''')
    ha = chords('Gm Fm Gm/Cm Bb/Gm Cm Cm Bb/Fm G5')
    tb = T('''g4:3 f4 eb4:4 | d4:3 eb4 f4:4 | eb4:3 d4 c4:4 | d4:7 - | c4:3 d4 eb4:4 | g4:4 eb4:4 | f4:2 eb4:2 c4:2 ab3:2 | g3:7 -''')
    hb = chords('Eb Bb Cm Gm Ab Eb Fm G5')
    tc = T('''c3:6 eb3:2 | ab2:7 - | f3:6 eb3:2 | d3:7 - | c3:6 eb3:2 | ab3:6 g3:2 | f3:4 db3:4 | d3:7 -''')
    hc = chords('Cm Ab Fm G5 Cm Ab Db G5')

    def pulse(bar, bars, v, rise=0., full=True):
        """Three, three, two; the third bar breathes, the fourth answers."""
        for b in range(bars):
            w = v * (1 + rise * b / bars)
            at = (bar + b) * 8
            for e, g in ((0, 1), (3, .62), (6, .7)) if b % 4 != 2 else ((0, .9), (6, .5)):
                s.add('mallet', at + e, 0, 3, w * g, loose=.008)
            if full:
                for e in (1, 2, 4, 5, 7):
                    if rng.random() < (.75 if e in (2, 5) else .35):
                        s.add('giant', at + e, 0, 1, w * rng.uniform(.25, .45), loose=.01)
            if b % 2 == 0:
                s.add('boom', at, 0, 8, w * .9)
            if b % 4 == 3:
                for e, g in ((4, .3), (5, .4), (7, .5)):
                    s.add('giant', at + e, 0, 1, w * g * 1.3)

    def hammer(*places):
        for bar, e in places:
            s.add('anvil', bar * 8 + e, 0, 4, rng.uniform(.4, .55), loose=.02)

    pulse(0, 6, .3, rise=.35, full=False)
    s.hold('deep', 0, 31, 46, .34)
    s.add('gong', 0, 0, 40, .3)
    hammer((2, 4), (4, 4), (4, 7))
    b = 6
    s.melody('bone', b, ta, .56, legato=1.)
    s.bed(b, ha, .27, (('deep', 31, 31), ('cello', 41, 53)))
    pulse(b, 8, .4)
    hammer((b + 3, 4), (b + 7, 4), (b + 7, 6))
    b += 8
    s.melody('horn', b, tb, .6, legato=1., swell=.06)
    s.bed(b, hb, .25, (('tuba', 32, 43), ('bone', 46, 57), ('cello', 41, 53)))
    pulse(b, 8, .42)
    hammer((b + 3, 6), (b + 6, 4))
    b += 8
    # the bellows rest: only the glow
    s.melody('tuba', b, tc, .6, legato=1.)
    s.bed(b, hc, .34, (('viola', 55, 67), ('cello', 43, 55)), rise=.2)
    for k in range(0, 8, 2):
        s.add('boom', (b + k) * 8, 0, 8, .3)
    s.add('roll', (b + 6) * 8, 0, 18, .2)
    hammer((b + 1, 4), (b + 5, 4))
    b += 8
    s.melody('bone', b, ta, .6, legato=1.)
    s.melody('horn', b, T('''-:4 d4:4 | c4:7 - | -:4 eb4:4 | d4:7 - | eb4:7 - | g4:4 eb4:4 | d4:4 c4:4 | d4:7 -'''), .42, legato=1.)
    s.bed(b, ha, .4, (('deep', 31, 31), ('cello', 41, 53)))
    pulse(b, 8, .44)
    hammer((b + 1, 4), (b + 3, 4), (b + 5, 4), (b + 7, 4))
    b += 8
    s.melody('horn', b, tb, .6, legato=1.)
    s.melody('bone', b, tb, .46, up=-12, legato=1.)
    s.bed(b, hb, .44, (('tuba', 32, 43), ('viola', 53, 65), ('cello', 43, 55), ('deep', 31, 31)))
    pulse(b, 8, .48)
    hammer((b + 1, 4), (b + 3, 4), (b + 5, 4), (b + 7, 4), (b + 7, 6))
    b += 8
    # the shift goes home
    s.melody('bone', b, T('g3:3 ab3 bb3:4 | ab3:3 g3 f3:4 | g3:4 ab3:4 | g3:7 - | -:8 | -:8'), .46, legato=1.)
    s.bed(b, chords('Gm Fm Gm/Fm G5 G5 G5'), .34, (('deep', 31, 31), ('cello', 43, 55)), rise=-.4)
    pulse(b, 4, .36, rise=-.4, full=False)
    s.add('boom', (b + 4) * 8, 0, 8, .22)
    hammer((b + 3, 4), (b + 5, 0))
    b += 6
    return s, b, s.finish('lavahall-1', b * 8 * s.eighth + 5, out, room=(2.2, .7), loud=-20., air=2.)


def lavahall2(out):
    """The Slag Cools: a horn calls down an empty hall and waits for the answer."""
    s = Room(.5, size=6, beat=2, sway=.1, slow=(40, 1.2))
    s.scale = {5, 7, 8, 10, 0, 1, 3}
    T = tune
    call = T('''-:2 c4:4 | f4:3 eb4 c4:2 | db4:4 bb3:2 | c4:5 - | ab3:4 f4:2 | eb4:4 c4:2 | db4:3 c4 bb3:2 | c4:5 -''')
    hcall = chords('Fm Fm Bbm Fm Db Ab Bbm C5')
    reply = T('''f3:4 ab3:2 | f3:3 eb3 db3:2 | c3:4 eb3:2 | bb2:5 - | ab3:4 c4:2 | ab3:3 f3 db3:2 | db3:4 f3:2 | e3:5 -''')
    hreply = chords('Fm Db Ab Eb Fm Db Bbm C')

    def embers(bar, bars, v):
        for b in range(bars):
            if b % 2 == 0:
                s.add('boom', (bar + b) * 6, 0, 6, v, loose=.01)
            if b % 4 == 1:
                s.add('mallet', (bar + b) * 6 + 4, 0, 3, v * .55)
                s.add('mallet', (bar + b) * 6 + 5, 0, 3, v * .4)

    s.hold('deep', 0, 41, 34, .3)
    embers(0, 6, .28)
    s.add('anvil', 3 * 6 + 2, 0, 4, .34)
    b = 6
    s.melody('horn', b, call, .56, legato=1.)
    s.bed(b, hcall, .24, (('deep', 31, 31), ('cello', 43, 55)))
    embers(b, 8, .26)
    b += 8
    s.melody('cello', b, reply, .76, legato=1.02)
    s.bed(b, hreply, .24, (('viola', 53, 64), ('deep', 31, 31)), rise=.15)
    embers(b, 8, .24)
    s.add('anvil', (b + 3) * 6 + 4, 0, 4, .3)
    b += 8
    # the brass breathes together, once
    s.bed(b, chords('Db Ab Bbm Fm Gb Db C5 C'), .4, (('horn', 53, 65), ('bone', 46, 57), ('tuba', 32, 43)), rise=.2)
    s.melody('fiddle', b + 4, T('-:6 | f4:4 ab4:2 | g4:6 | e4:5 -'), .26, legato=1.)
    embers(b, 8, .28)
    b += 8
    s.melody('horn', b, call, .58, legato=1.)
    s.melody('cello', b, T('''f3:6 | ab3:5 - | f3:4 db3:2 | c3:5 - | f3:4 ab3:2 | c4:5 - | bb3:4 f3:2 | g3:5 -'''), .56, legato=1.)
    s.bed(b, hcall, .28, (('deep', 31, 31), ('viola', 53, 63)))
    embers(b, 8, .28)
    b += 8
    s.melody('horn', b, T('-:2 c4:4 | f4:3 eb4 c4:2 | -:6 | -:6 | -:6 | -:6'), .44, legato=1.)
    s.bed(b, chords('Fm Fm Db Fm F5 F5'), .28, (('deep', 31, 31), ('cello', 43, 55)), rise=-.4)
    embers(b, 4, .24)
    s.add('anvil', (b + 3) * 6 + 2, 0, 4, .28)
    b += 6
    return s, b, s.finish('lavahall-2', b * 6 * s.eighth + 5, out, room=(3., .65), loud=-20., air=2., stage=dict(horn=(-.2, 1.5, .8)))


# ---------------------------------------------------------------- hoard
def hoard1(out):
    """Every Coin Has Its Place: seven to a bar, as one counts who has all night. The bassoon is the owner."""
    s = Room(.44, size=7, beat=2, sway=.06, slow=(44, 1.2))
    s.scale = {11, 1, 2, 4, 6, 7, 9}
    T = lambda text: tune(text, 7)
    H = lambda text: chords(text, 1)
    ta = T('''b2:3 d3:2 c#3:2 | b2:4 f#2:3 | g2:3 b2:2 d3:2 | c#3:6 - | e3:3 g3:2 f#3:2 | d3:4 b2:3 | c#3:3 a#2:2 c#3:2 | b2:6 -''')
    ha = H('Bm Bm G F# Em Bm F# B5')
    tb = T('''f#4:3 e4:2 d4:2 | e4:4 g#4:3 | f#4:3 d4:2 b3:2 | c#4:4 e4:3 | f#4:3 a4:2 d4:2 | g#4:4 e4:3 | g4:3 d4:2 b3:2 | a#3:4 c#4:3''')
    hb = H('D E Bm A D E G F#')
    tc = T('''e3:4 g3:3 | b3:4 g3:3 | a#3:4 f#3:3 | c#4:6 - | b3:4 d4:3 | g3:4 b3:3 | a#3:3 b3:2 c#4:2 | f#3:6 -''')
    hc = H('Em Em F# F# G G F# F#')
    walk = [[(0, 0), (3, 2), (5, 1)], [(0, 0), (4, 2)], [(0, 0), (3, 1), (5, 3)], [(0, 0), (5, 2)]]

    def gold(bar, harmony, v):
        """Light on coins: two or three high notes that slide down, never in the same place."""
        for b, row in enumerate(harmony):
            pool = [m for m in range(66, 87) if m % 12 in row[0][1]]
            at = int(rng.integers(0, 4))
            top = int(rng.integers(3, len(pool)))
            for k in range(int(rng.integers(2, 4))):
                s.add('harp' if b % 2 else 'chime', (bar + b) * 7 + at + k * (1 if b % 2 else 1.5), pool[max(0, top - k)], 3, v * (1 - .15 * k), loose=.03)

    def rumble(bar, bars, v):
        for b in range(0, bars, 2):
            s.add('roll', (bar + b) * 7, 0, 14, v * rng.uniform(.8, 1.1), loose=.05)

    s.hold('deep', 0, 35, 27, .36)
    s.hold('trem', 7, 47, 20, .24)
    rumble(0, 4, .24)
    s.add('glint', 2 * 7 + 3, 0, 6, .3)
    b = 4
    s.melody('bassoon', b, ta, .6, legato=1.)
    s.bed(b, ha, .28, (('deep', 31, 31),))
    s.scatter(b, ha, .34, walk, hi=59)
    b += 8
    s.melody('cello', b, tb, .78, up=-12, legato=1.02)
    s.bed(b, hb, .28, (('viola', 54, 66), ('deep', 31, 31)))
    gold(b, hb, .4)
    b += 8
    # one eye opens
    s.melody('bassoon', b, tc, .62, legato=1., swell=.1)
    s.bed(b, hc, .4, (('trem', 47, 59), ('deep', 31, 31), ('trem', 40, 47)), rise=.25)
    rumble(b, 8, .3)
    s.add('gong', (b + 3) * 7, 0, 30, .22)
    b += 8
    s.melody('bassoon', b, ta, .62, legato=1.)
    s.melody('horn', b, T('''f#3:6 - | d3:6 - | d3:3 g3:4 | a#3:4 f#3:3 | g3:3 b3:4 | f#3:6 - | f#3:3 e3:4 | d#3:6 -''')[:7] + T('f#3:6 -'), .34, legato=1.)
    s.bed(b, ha, .32, (('deep', 31, 31), ('cello', 43, 54)))
    s.scatter(b, ha, .36, walk, hi=59)
    b += 8
    s.melody('cello', b, tb, .82, up=-12, legato=1.02)
    s.melody('fiddle', b, tb, .4, legato=1.)
    s.bed(b, hb, .38, (('viola', 54, 66), ('deep', 31, 31), ('horn', 50, 61)))
    s.scatter(b, hb, .4, walk, hi=59)
    gold(b, hb, .44)
    b += 8
    s.melody('bassoon', b, T('b2:3 d3:2 c#3:2 | b2:4 f#2:3 | -:7 | -:7'), .5, legato=1.)
    s.bed(b, H('Bm Bm B5 B5'), .3, (('deep', 31, 31), ('cello', 43, 54)), rise=-.3)
    rumble(b, 4, .2)
    s.add('glint', (b + 2) * 7 + 2, 0, 6, .26)
    s.add('chime', (b + 3) * 7, 83, 6, .26)
    b += 4
    return s, b, s.finish('hoard-1', b * 7 * s.eighth + 5, out, room=(2.4, .8), loud=-20., air=3.)


def hoard2(out):
    """Asleep, Mostly: two bars in, two bars out. Now and then a coin finds its way down."""
    s = Room(.5, size=8, beat=2, slow=(32, 1.4))
    s.scale = {9, 10, 0, 2, 4, 5, 7}
    T = lambda text: tune(text, 8)
    line = T('''a2:5 c3:3 | bb2:7 - | d3:5 bb2:3 | c3:4 a2:4 | c3:5 f3:3 | d3:7 - | f3:4 d3:2 bb2:2 | a2:7 -''')
    hline = chords('Am Bb Gm Am F Dm Bb A5')

    def breath(bar, harmony, v):
        """In over one bar, out over the next: low strings that swell and let go."""
        for b, row in enumerate(harmony):
            root, notes = row[0]
            inward = b % 2 == 0
            shape = dict(attack=2.6, release=.7) if inward else dict(attack=.5, release=2.4)
            s.add('deep', (bar + b) * 8, low(root), 7.4 if inward else 5, v * (1 if inward else .85), loose=.03, **shape)
            m = s.near('breath', notes, 43, 55)
            s.add('trem', (bar + b) * 8, m, 7.4 if inward else 5, v * (.8 if inward else .6), loose=.03, **shape)
            if inward:
                s.add('roll', (bar + b) * 8 + 2, 0, 9, v * .5, loose=.05)

    def coin(bar, at, *notes, v=.3):
        """It falls, and hits something softer each time."""
        for k, m in enumerate(notes):
            s.add('chime', bar * 8 + at + k * (1.4 - .2 * k), m, 3, v * .8 ** k, loose=.03)
        s.add('glint', bar * 8 + at, 0, 4, v * .7)

    breath(0, chords('Am Am Am Am'), .6)
    coin(2, 3, 81, 76, 72, v=.16)
    b = 4
    s.melody('bassoon', b, line, .54, legato=1.)
    breath(b, hline, .3)
    coin(b + 3, 5, 84, 81)
    coin(b + 7, 3, 81, 76, 69)
    b += 8
    # what it dreams of
    s.bells(b, T('''-:2 e4:2 c5:2 a4:2 | f4:4 d5:4 | -:2 d4:2 bb4:2 g4:2 | e4:4 c5:4 | -:2 c5:2 a4:2 f4:2 | f4:4 a4:4 | -:2 f4:2 d5:2 bb4:2 | e4:8'''), .95, who='harp', ring=1.)
    s.bed(b, hline, .2, (('viola', 53, 65), ('cello', 43, 55), ('deep', 31, 31)), rise=.1)
    b += 8
    s.melody('cello', b, line, .74, legato=1.02)
    s.melody('bassoon', b, T('''-:8 | -:4 d3:4 | -:8 | -:4 e3:4 | -:8 | -:4 a3:4 | -:8 | e3:7 -'''), .4, legato=1.)
    breath(b, hline, .32)
    s.scatter(b, hline, .3, [[(4, 3)], [(2, 2)], [(6, 4)], []], hi=60)
    coin(b + 1, 2, 82, 77, 74)
    coin(b + 5, 1, 81, 77)
    b += 8
    s.melody('bassoon', b, T('-:8 | -:8 | a2:5 c3:3 | bb2:6 -:2 | a2:7 - | -:8 | -:8'), .44, legato=1.)
    breath(b, chords('Am Am Am Bb A5 A5 A5'), .3)
    coin(b + 1, 4, 81, 76)
    coin(b + 5, 4, 76, 69, v=.24)
    b += 7
    return s, b, s.finish('hoard-2', b * 8 * s.eighth + 5, out, room=(3., .7), loud=-20., air=3.)


ROOMS = {'graveyard-1': graveyard1, 'graveyard-2': graveyard2, 'lavahall-1': lavahall1, 'lavahall-2': lavahall2, 'hoard-1': hoard1, 'hoard-2': hoard2}

if __name__ == '__main__':
    name, folder = sys.argv[1:3]
    score, length, made = ROOMS[name](folder)
    report(name, score, length, *made)
