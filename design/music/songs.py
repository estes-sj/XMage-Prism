"""songs.py <song> <outdir>: more songs for the tavern's bard, composed for XMage Prism."""
import sys
from band import rng
from tunes import Score, chords, lifted, low, report, tune

MAJOR = {0, 2, 4, 5, 7, 9, 11}


def key(tonic, steps=MAJOR):
    return {(n + tonic) % 12 for n in steps}


def ending(s, bar, notes, v=.5, who='harp', low_=None, long=12, roll=.07):
    """The last chord, left to ring."""
    at = bar * s.size
    s.strum(who, at, notes, v, long=long, roll=roll)
    s.add('bass', at, low_ or notes[0], long, v * .9)


# ---------------------------------------------------------------- a waltz: "Lanterns on the Ferry"
WA = '''b4:2 d5:2 g5:2 | f#5:3 e5 d5:2 | e5:4 b4:2 | c5:3 b4 a4:2 | b4:2 d5:2 b4:2 | g4:3 a4 b4:2 | c5:2 e5:2 c5:2 | a4:6'''
WA2 = '''b4:2 d5:2 g5:2 | a5:3 g5 f#5:2 | g5:2 e5:2 b4:2 | c5:3 d5 e5:2 | d5:2 b4:2 g4:2 | a4:3 b4 c5:2 | b4:2 a4:2 f#4:2 | g4:6'''
WB = '''g5:4 f#5 e5 | f#5:3 e5 d5:2 | e5:2 c5:2 g4:2 | b4:4 d5:2 | c5:3 b4 a4:2 | b4:3 g4 e4:2 | f4:2 a4:2 c5:2 | d5:6'''
WB2 = '''g5:4 f#5 e5 | f#5:2 b5:2 a5:2 | g5:3 e5 c5:2 | d5:6 | e5:2 c5:2 a4:2 | d5:3 c5 a4:2 | b4 c5 b4 a4 g4 f#4 | g4:6'''
WC = '''c5:6 | a4:4 c5:2 | e5:4 d5 c5 | d5:6 | e5:4 c5:2 | f5:4 e5 d5 | a4:4 d5:2 | b4:4 g#4:2'''
WC2 = '''c5:6 | a4:4 c5:2 | g5:4 e5:2 | d5:4 b4:2 | a4:2 c5:2 f5:2 | e5:4 c5:2 | e5:2 c5:2 a4:2 | a4:4 f#4:2'''
WHA, WHA2 = 'G D Em C G Em C D', 'G D Em C G Am D G'
WHB, WHB2 = 'Em Bm C G Am Em F D', 'Em Bm C G Am D G/D G'
WHC, WHC2 = 'Am F C G Am F Dm E', 'Am F C G F C Am D'


def ferry(out):
    s = Score(.205, lilt=(0, .06), beat=2, sway=.03, slow=(112, .5))
    s.scale = key(7)
    T = lambda text: tune(text)
    H = lambda text: chords(text, 3)

    def oom(bar, harmony, v, who='lute', ground=True):
        """The bass on one, light chords on two and three, not all of them."""
        for b, row in enumerate(harmony):
            at = (bar + b) * 6
            root, notes = row[0]
            s.add(who, at, low(root, 43) if b % 2 == 0 or row[0] != row[2] else low((root + 7) % 12, 43), 3.5, v)
            if ground:
                s.add('bass', at, low(root) if b % 2 == 0 or row[0] != row[2] else low((root + 7) % 12), 3, v * 1.15)
            for h in (1, 2):
                if h == 2 and b % 4 == 3 and rng.random() < .6:
                    continue
                s.strum(who, at + 2 * h, s.voicing(row[h][1], 53, 70)[1:], v * (.58 if h == 1 else .48), down=h == 1, long=1.5, roll=.014)

    def ripple(bar, harmony, v):
        """Harp: up over the bar like water against a hull, each second bar turning back."""
        for b, row in enumerate(harmony):
            for h in range(3):
                root, notes = row[h]
                up = [m for m in range(low(root, 43), 84) if m % 12 in notes]
                for e, k in enumerate(([0, 2], [3, 4], [5, 4])[h] if b % 2 == 0 else ([0, 3], [5, 4], [3, 2])[h]):
                    s.add('harp', (bar + b) * 6 + h * 2 + e, up[k], 6 - 2 * h - e if row[0] == row[2] else 2 - e, v * (1.1 if h + e == 0 else .74), loose=.011)

    def beat(bar, bars, v, full=False):
        for b in range(bars):
            at = (bar + b) * 6
            s.add('frame', at, 0, 4, v)
            if b % 4 != 3:
                s.add('tap', at + 2, 0, 2, v * .42)
            s.add('tap', at + 4, 0, 2, v * .5)
            if b % 4 == 3:
                s.add('tap', at + 3, 0, 1, v * .35)
                s.add('tap', at + 5, 0, 1, v * .5)
            if full:
                s.add('tamb', at + (2 if b % 2 else 4), 0, 2, v * .8)
                if b % 2 == 0:
                    s.add('drum', at, 0, 4, v * .7)

    # the water, then a bell-like answer from the lute
    ripple(0, H('G C G D G C Am D'), .5)
    s.melody('lead', 4, T('- - d4 g4 b4:2 | a4:2 g4:2 e4:2 | c4:2 e4:2 a4:2 | f#4:6'), .5)
    b = 8
    s.melody('recorder', b, T(WA), .68, ornaments=.12)
    ripple(b, H(WHA), .46)
    b += 8
    s.melody('recorder', b, T(WA2), .7, ornaments=.2)
    ripple(b, H(WHA2), .42)
    oom(b, H(WHA2), .38)
    s.pad(b, H(WHA2), .26, ('cello',), rise=.3)
    b += 8
    # on board: the fiddle, in the relative minor
    s.melody('fiddle', b, T(WB), .62, ornaments=.2)
    oom(b, H(WHB), .46)
    beat(b, 8, .34)
    s.pad(b, H(WHB), .32, ('cello',))
    b += 8
    s.melody('fiddle', b, T(WB2), .66, ornaments=.25, swell=.08)
    s.melody('recorder', b + 4, T(WB2)[4:], .42, ornaments=.1)
    oom(b, H(WHB2), .48)
    beat(b, 8, .38)
    s.pad(b, H(WHB2), .36, ('cello', 'viola'))
    b += 8
    s.melody('lead', b, T(WA), .72, ornaments=.2)
    s.second('fiddle', b, T(WA), H(WHA), .34)
    oom(b, H(WHA), .42, 'gut')
    beat(b, 8, .34)
    b += 8
    s.melody('fiddle', b, T(WA2), .66, ornaments=.25)
    s.second('recorder', b, T(WA2), H(WHA2), .44)
    oom(b, H(WHA2), .5)
    ripple(b, H(WHA2), .32)
    beat(b, 8, .4)
    s.pad(b, H(WHA2), .34, ('cello',))
    b += 8
    # the middle of the river: no beat, only the far shore
    s.scale = key(0)
    s.melody('tenor', b, T(WC), .7, ornaments=.08, legato=1.)
    ripple(b, H(WHC), .4)
    s.pad(b, H(WHC), .3, ('viola', 'cello', 'deep'))
    b += 8
    s.melody('cello', b, T(WC2), .92, up=-12, legato=1.02, swell=.12)
    s.melody('flute', b, T('- - e5:4 | f5:4 e5:2 | e5:6 | g5:4 d5:2 | c5:6 | g5:4 e5:2 | e5:4 c5:2 | d5:6'), .36, legato=1.)
    ripple(b, H(WHC2), .42)
    s.pad(b, H(WHC2), .34, ('viola',), rise=.4)
    for k in range(4, 8):
        s.add('frame', (b + k) * 6, 0, 4, .16 + .05 * (k - 4))
        s.add('tap', (b + k) * 6 + 4, 0, 2, .1 + .05 * (k - 4))
    b += 8
    # four bars climb into a brighter key
    s.scale = key(9)
    s.melody('lead', b, T('e4 a4 b4 c#5 e5:2 | d5:2 b4:2 g#4:2 | f#4 a4 b4 d5 f#5:2 | e5:4 g#4:2'), .66)
    oom(b, H('A E D E'), .44)
    s.pad(b, H('A E D E'), .36, ('viola', 'cello'), rise=.4)
    beat(b, 4, .34)
    b += 4
    for line, harmony, k in ((WA, WHA, 0), (WA2, WHA2, 8)):
        h = lifted(H(harmony), 2)
        moved = [[(at, m and m + 2, long) for at, m, long in row] for row in T(line)]
        s.melody('fiddle', b + k, moved, .74, ornaments=.25)
        s.melody('lead', b + k, moved, .56)
        if k:
            s.second('recorder', b + k, moved, h, .46)
        oom(b + k, h, .5)
        ripple(b + k, h, .3)
        s.pad(b + k, h, .4, ('viola', 'cello'))
        beat(b + k, 8, .46, full=True)
    b += 16
    for line, harmony, k in ((WB, WHB, 0), (WB2, WHB2, 8)):
        h = lifted(H(harmony), 2)
        moved = [[(at, m and m + 2, long) for at, m, long in row] for row in T(line)]
        s.melody('fiddle', b + k, moved, .8, ornaments=.25)
        s.melody('recorder', b + k, moved, .5, ornaments=.1)
        s.second('tenor', b + k, moved, h, .42)
        oom(b + k, h, .52)
        s.pad(b + k, h, .46, ('viola', 'cello', 'deep') if k else ('viola', 'cello'))
        beat(b + k, 8, .5, full=True)
    b += 16
    # it goes on into the dark
    end = lifted(H('G C G/D G'), 2)
    s.melody('recorder', b, T('c#5:2 e5:2 a5:2 | f#5:3 e5 d5:2 | c#5:3 b4 a4 g#4 | a4:6'), .56, legato=1.)
    ripple(b, end[:3], .4)
    s.pad(b, end, .3, ('viola', 'cello'), rise=-.4)
    ending(s, b + 3, [45, 52, 57, 61, 64, 69, 76], .48, low_=33)
    b += 4
    return s, b, s.finish('ferry', b * 6 * s.eighth + 5, out, room=(1.4, 1.), loud=-18., air=2.5)


# ---------------------------------------------------------------- a dance over a drone: "The Goat at the Gate"
GA = '''a4:2 e5 e5 e5:2 d5 c#5 | d5 e5 d5 c#5 b4:2 a4:2 | g4:2 b4 d5 d5:2 b4 g4 | a4 b4 c#5 d5 e5:4 |
        a4:2 e5 e5 e5:2 f#5 g5 | a5:2 g5 f#5 e5:2 c#5:2 | d5 b4 g4 b4 e5 d5 b4 g4 | a4:3 b4 a4:4'''
GA2 = '''a4 c#5 e5 c#5 e5 f#5 e5 c#5 | d5 e5 f#5 d5 b4:2 a4:2 | g4 b4 d5 b4 g5:2 d5 b4 | c#5 d5 e5 f#5 e5:4 |
         a5:2 e5 c#5 e5:2 f#5 g5 | a5 b5 a5 f#5 e5:2 c#5:2 | b4 d5 g5 d5 b4 e5 d5 b4 | a4:3 b4 a4:4'''
GB = '''a5:2 f#5 a5 a5 g5 f#5 d5 | e5:2 c#5 e5 e5 d5 c#5 a4 | b4:2 d5 b4 g4:2 b4 d5 | c#5 d5 e5 c#5 a4:4 |
        a5:2 f#5 a5 b5 a5 g5 f#5 | e5:3 f#5 e5 d5 c#5:2 | d5 c#5 b4 g4 b4:2 e5:2 | c#5 b4 a4 g4 a4:4'''
GB2 = '''a5:2 f#5 d5 f#5 a5 b5 a5 | e5 a5 g5 e5 c#5:2 a4:2 | b4 d5 g5 d5 b4:2 g4:2 | a4 c#5 e5 a5 e5:4 |
         f#5 a5 f#5 d5 a5:2 f#5:2 | e5 f#5 g5 f#5 e5 c#5 a4:2 | b4 c#5 d5 b4 g4 b4 e5 d5 | a4:3 g4 a4:4'''
GC = '''a4:4 bb4:2 c#5:2 | d5:3 c#5 bb4:2 a4:2 | bb4:2 d5:2 f5:3 e5 | c#5:4 e5:4 |
        f5:3 e5 d5:2 a4:2 | bb4:2 d5:2 g5:3 f5 | f5:2 d5:2 e5:2 c#5:2 | a4:8'''
GHA, GHB = 'A A G A A A G/Em A', 'D A G A D A G/Em A'
GHC = 'A5 Dm Bb A Dm Gm Bb/A A5'


def goat(out):
    s = Score(.158, lilt=(0, .07), size=8, beat=2, slow=(108, .35))
    s.scale = key(2)
    T = lambda text: tune(text, 8)

    def drone(bar, bars, v, wheel=True):
        """A and E under everything, and the wheel's rattle: short bows that push the off beats."""
        for b in range(0, bars, 2):
            for who, m, w in (('cello', 45, 1), ('viola', 52, .8), ('deep', 33, .7)):
                s.add(who, (bar + b) * 8, m, 8 * min(2, bars - b) + .5, v * w, loose=.015)
        if wheel:
            for b in range(bars):
                for e, w in ((0, 1), (3, .8), (4, .55), (6, .9), (7, .5)):
                    s.add('bow', (bar + b) * 8 + e, 57 if e != 6 else 64, .8, v * w * .95, loose=.004)

    def pluck(bar, harmony, v):
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                at = (bar + b) * 8 + 4 * h
                shape = s.voicing(notes, 52, 69)
                s.add('lute', at, low(root, 45), 2, v)
                s.strum('lute', at + 2, shape, v * .6, long=1.2)
                if rng.random() < .7:
                    s.strum('lute', at + 3, shape[1:], v * .4, down=False, long=1)
                s.add('bass', at, low(root) if h == 0 or halves[0] != halves[1] else low((root + 7) % 12), 2.6, v * (1.2 if h == 0 else .9))

    def drums(bar, bars, v, full=False):
        v *= .8
        for b in range(bars):
            at = (bar + b) * 8
            for e, w in ((0, 1), (3, .6), (6, .7)):
                s.add('frame', at + e, 0, 3, v * w)
            for e, w in ((2, .5), (4, .8), (7, .5)):
                s.add('tap', at + e, 0, 1, v * w)
            for e in range(8):
                if e % 2 or rng.random() < .6:
                    s.add('rim', at + e, 0, 1, v * (.5 if e % 2 else .7))
            if b % 4 == 3:
                for e, w in ((5, .5), (5.5, .55), (6.5, .65), (7.5, .7)):
                    s.add('tap', at + e, 0, 1, v * w)
            if full:
                s.add('drum', at, 0, 6, v * .75)
                s.add('tamb', at + 4, 0, 2, v * .8)
                s.add('clap', at + 4, 0, 1, v * .7, loose=.012)

    drone(0, 8, .4, wheel=False)
    for b in range(4, 8):
        for e, w in ((0, 1), (3, .6), (6, .7)):
            s.add('frame', b * 8 + e, 0, 3, .4 * w)
        s.add('tap', b * 8 + 4, 0, 1, .3)
    s.melody('lead', 3, T('- - - - e4 g4 a4:2 | e5:4 d5 c#5 a4:2 | g4 a4 b4 g4 a4:4 | e4 g4 a4 b4 c#5:2 a4:2 | g4:2 b4:2 a4:4'), .55)
    b = 8
    s.melody('fiddle', b, T(GA), .68, ornaments=.35)
    drone(b, 8, .42)
    drums(b, 8, .38)
    b += 8
    s.melody('fiddle', b, T(GA2), .68, ornaments=.35)
    drone(b, 8, .4)
    pluck(b, chords(GHA), .42)
    drums(b, 8, .46)
    b += 8
    s.melody('recorder', b, T(GB), .84, ornaments=.35)
    pluck(b, chords(GHB), .46)
    s.pad(b, chords(GHB), .32, ('cello',))
    drums(b, 8, .46)
    b += 8
    s.melody('recorder', b, T(GB2), .72, ornaments=.35)
    s.melody('fiddle', b, T(GB2), .5, up=-12, ornaments=.2)
    pluck(b, chords(GHB), .48)
    s.pad(b, chords(GHB), .36, ('cello', 'viola'))
    drums(b, 8, .5)
    b += 8
    s.melody('lead', b, T(GA2), .74)
    s.melody('fiddle', b, T(GA), .54, ornaments=.2)
    drone(b, 8, .42)
    drums(b, 8, .5, full=True)
    b += 8
    # hands and drums, then the goat looks at you
    drums(b, 4, .46)
    for k in range(4):
        for e in (0, 4, 7) if k % 2 else (0, 3, 4):
            s.add('clap', (b + k) * 8 + e, 0, 1, .36, loose=.014)
    b += 4
    s.scale = {9, 10, 1, 2, 4, 5, 7}
    s.melody('tenor', b, T(GC), .74, ornaments=.2, legato=1.)
    s.pad(b, chords(GHC), .3, ('cello', 'deep'))
    for k in range(8):
        s.add('frame', (b + k) * 8, 0, 6, .36)
        s.add('frame', (b + k) * 8 + 6, 0, 3, .2)
        s.add('rim', (b + k) * 8 + 4, 0, 1, .3)
    b += 8
    s.melody('fiddle', b, T(GC), .7, ornaments=.25, legato=1., swell=.15)
    s.melody('cello', b, T(GC), .54, up=-12, legato=1.)
    s.pad(b, chords(GHC), .36, ('viola', 'deep'), rise=.3)
    for k, halves in enumerate(chords(GHC)):
        for h, (root, notes) in enumerate(halves):
            for e in range(4):
                shape = [m for m in range(52, 74) if m % 12 in notes]
                s.add('gut', (b + k) * 8 + 4 * h + e, shape[(0, 2, 1, 2)[e]], 1.4, .34 * (1.15 if e == 0 else .85))
    drums(b, 8, .34)
    b += 8
    # almost nothing: the lute remembers the tune
    s.scale = key(2)
    s.melody('lead', b, T(GA), .56, up=-12)
    for k in range(8):
        s.add('tap', (b + k) * 8 + 4, 0, 1, .24 + .03 * k)
        if k > 3:
            s.add('frame', (b + k) * 8, 0, 4, .2 + .05 * (k - 3))
            s.add('frame', (b + k) * 8 + 3, 0, 4, .12 + .04 * (k - 3))
    for e in range(8):
        s.add('tap', (b + 7) * 8 + 4 + e / 2, 0, 1, .2 + .05 * e)
    drone(b + 4, 4, .3, wheel=False)
    b += 8
    for line, k in ((GA, 0), (GA2, 8)):
        s.melody('fiddle', b + k, T(line), .8, ornaments=.35)
        s.melody('recorder', b + k, T(line), .42, ornaments=.15)
        s.melody('lead', b + k, T(line), .56)
        drone(b + k, 8, .42)
        pluck(b + k, chords(GHA), .5)
        drums(b + k, 8, .56, full=True)
    b += 16
    for line, k in ((GB, 0), (GB2, 8)):
        s.melody('fiddle', b + k, T(line), .82, ornaments=.35)
        s.melody('recorder', b + k, T(line), .56, ornaments=.2)
        s.melody('lead', b + k, T(line), .56, up=-12)
        pluck(b + k, chords(GHB), .54)
        s.pad(b + k, chords(GHB), .42, ('viola', 'cello', 'deep'))
        drums(b + k, 8, .6, full=True)
    b += 16
    tag = T('a5:2 g5 f#5 e5:2 c#5:2 | d5 b4 g4 b4 e5 d5 b4 g4 | a4 b4 c#5 e5 g4:2 b4:2 | a4:8')
    for who, v, up in (('fiddle', .8, 0), ('recorder', .5, 0), ('lead', .6, -12)):
        s.melody(who, b, tag, v, up)
    drone(b, 3, .4)
    pluck(b, chords('A G/Em A/G'), .52)
    drums(b, 3, .58, full=True)
    s.strum('lead', (b + 3) * 8, [45, 52, 57, 61, 64, 69], .74, long=14)
    for who, m, v in (('bass', 33, .7), ('cello', 45, .45), ('viola', 52, .4), ('frame', 0, .7), ('drum', 0, .6)):
        s.add(who, (b + 3) * 8, m, 9, v)
    b += 4
    return s, b, s.finish('goat', b * 8 * s.eighth + 4, out, room=(1.15, 1.), loud=-18.)


# ---------------------------------------------------------------- a lament: "The Empty Chair at Supper"
LA = '''g4:3 ab4 g4:4 | f4:3 g4 d4:4 | eb4:3 f4 ab4:2 c5:2 | c5:2 d5:2 b4:4 |
        eb5:3 d5 c5:4 | c5:2 ab4:2 f4:4 | eb4:2 ab4:2 g4:2 d4:2 | c4:8'''
LB = '''c5:2 g5:4 f5 eb5 | d5:4 bb4:4 | c5:3 d5 eb5:2 c5:2 | c5:2 g5:2 d5:4 |
        eb5:2 g5:4 ab5 g5 | f5:4 c5:2 ab4:2 | c5:3 eb5 d5:2 b4:2 | c5:8'''
LC = '''g5:3 f5 eb5:4 | f5:3 g5 bb5:4 | g5:2 eb5:2 c5:4 | eb5:3 c5 ab4:4 |
        bb4:2 eb5:2 g5:4 | f5:2 d5:2 bb4:4 | c5:2 eb5:2 ab5:3 g5 | f5:8'''
LC2 = '''g5:3 ab5 bb5:4 | f5:3 eb5 d5:4 | eb5:2 g5:2 c5:4 | c5:3 d5 eb5:4 |
         ab5:4 f5:2 c5:2 | g5:4 eb5:4 | c5:2 ab4:2 f5:4 | d5:4 b4:4'''
LH = 'Cm Bb Ab Gsus/G Cm Fm Ab/G Cm'
LHC, LHC2 = 'Eb Bb Cm Ab Eb Bb Ab Bb', 'Eb Bb Cm Ab Fm Cm Ab/Fm G'


def chair(out):
    s = Score(.4, size=8, beat=2, sway=.07, slow=(48, 1.1))
    s.scale = key(3)
    T = lambda text: tune(text, 8)

    def lute(bar, harmony, v, who='lute'):
        """The same few steps down in the bass, the hand above them never twice the same."""
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                at = (bar + b) * 8 + 4 * h
                if h == 0 or halves[0] != halves[1]:
                    s.add(who, at, low(root, 43), 4, v, loose=.012)
                shape = s.voicing(notes, 53, 70)
                order = [(1, 2, 3), (2, 1, 3), (1, 3, 2), (0, 2, 3)][int(rng.integers(4))]
                for e, k in zip((1, 2, 3), order):
                    if e == 1 and h == 1 and rng.random() < .45:
                        continue
                    s.add(who, at + e, shape[k], 4 - e - .3, v * (.72 if e == 2 else .56), loose=.014)

    def harp(bar, harmony, v):
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                up = [m for m in range(low(root, 39), 84) if m % 12 in notes]
                for e, k in enumerate((0, 2, 3, 4) if h == 0 or halves[0] != halves[1] else (5, 4, 3, 4)):
                    s.add('harp', (bar + b) * 8 + 4 * h + e, up[k], (8 - 4 * h if halves[0] == halves[1] else 4) - e, v * (1.1 if e == 0 else .74), loose=.013)

    def ground(bar, harmony, v):
        for b, halves in enumerate(harmony):
            for h, (root, _) in enumerate(halves):
                if h == 0 or halves[0] != halves[1]:
                    s.add('bass', (bar + b) * 8 + 4 * h, low(root), 4, v, loose=.012)

    lute(0, chords('Cm Bb Ab G'), .66)
    s.add('deep', 24, 31, 7, .2)
    b = 4
    s.melody('cello', b, T(LA), .72, up=-12, legato=1.02, ornaments=.06)
    lute(b, chords(LH), .42)
    b += 8
    s.melody('fiddle', b, T(LB), .56, ornaments=.12, legato=1.)
    lute(b, chords(LH), .44)
    s.pad(b, chords(LH), .32, ('cello',), rise=.2)
    ground(b, chords(LH), .38)
    b += 8
    # how it was: the major, a flute, the harp
    s.melody('flute', b, T(LC), .88, ornaments=.1, legato=1.)
    harp(b, chords(LHC), .42)
    s.pad(b, chords(LHC), .26, ('viola',))
    b += 8
    s.melody('fiddle', b, T(LC2), .62, ornaments=.12, legato=1., swell=.12)
    s.second('tenor', b, T(LC2), chords(LHC2), .36)
    harp(b, chords(LHC2), .44)
    s.pad(b, chords(LHC2), .36, ('viola', 'cello'), rise=.35)
    ground(b, chords(LHC2), .46)
    for k in range(4, 8):
        s.add('drum', (b + k) * 8, 0, 8, .16 + .05 * (k - 4), loose=.01)
    b += 8
    # both tunes at once: the one who is gone and the one who set the table
    s.melody('fiddle', b, T(LB), .76, ornaments=.12, legato=1., swell=.05)
    s.melody('cello', b, T(LA), .84, up=-12, legato=1.02)
    s.pad(b, chords(LH), .42, ('viola', 'deep'))
    lute(b, chords(LH), .5)
    harp(b, chords(LH), .4)
    ground(b, chords(LH), .52)
    for k in range(8):
        s.add('drum', (b + k) * 8, 0, 8, .4, loose=.01)
        s.add('frame', (b + k) * 8 + 6, 0, 3, .17, loose=.01)
    b += 8
    s.melody('tenor', b, T(LA)[:7] + T('c4:4 - - - -'), .64, legato=1.)
    lute(b, chords('Cm Bb Ab Gsus/G Cm Fm Ab/G'), .4)
    s.pad(b, chords('Cm Bb Ab Gsus/G Cm Fm Ab/G Cm'), .24, ('viola',), rise=-.4)
    s.strum('lute', (b + 7) * 8, [48, 55, 60, 63, 67], .42, long=9, roll=.09)
    s.add('bass', (b + 7) * 8, 36, 8, .36)
    b += 8
    return s, b, s.finish('chair', b * 8 * s.eighth + 5, out, room=(1.8, .95), loud=-18., air=3.)


SONGS = dict(ferry=ferry, goat=goat, chair=chair)

if __name__ == '__main__':
    name, folder = sys.argv[1:3]
    score, length, made = SONGS[name](folder)
    report(name, score, length, *made)
