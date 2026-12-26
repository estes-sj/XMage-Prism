"""songs2.py <song> <outdir>: three more songs for the tavern's bard, composed for XMage Prism."""
from rooms import LOWER, Room, run
from songs import ending, key
from tunes import chords, lifted, low, tune


class Tavern(Room):
    def hand(self, bar, harmony, vel, pattern, who='lute', gut=None):
        """The strumming hand. pattern: (eighth, 'b' bass, 'f' the fifth or 's' the chord, how hard)."""
        for b, row in enumerate(harmony):
            for e, what, w in pattern:
                root, notes = row[int(e * len(row) // self.size)]
                at, v = (bar + b) * self.size + e, vel * w
                if what == 's':
                    self.strum(who, at, self.voicing(notes, 53, 69)[1:], v * .62, down=e % 2 == 0)
                    if gut and e == pattern[1][0]:
                        self.strum('gut', at, [m for m in self.voicing(notes, 55, 72)], v * gut, long=2.4 if row[0] == row[-1] else min(2.4, self.size / 2 - e % (self.size / 2)), roll=.016)
                else:
                    self.add(who, at, low((root + 7) % 12 if what == 'f' and (root + 7) % 12 in notes else root, 45), 2, v)

    def dance(self, bar, harmony, *leads, vel=.5, pattern, second=None, pad=None, bass=None, hits=(), figure=(), gut=None):
        """leads: (who, line, vel, octaves up, ornaments)."""
        for who, line, v, up, orn in leads:
            self.melody(who, bar, line, v, up=12 * up, ornaments=orn)
        if second:
            self.second(second[0], bar, leads[0][1], harmony, second[1], up=second[2] if len(second) > 2 else 0)
        self.hand(bar, harmony, vel, pattern, gut=gut)
        if pad:
            self.bed(bar, harmony, *pad)
        if bass:
            self.bass(bar, harmony, bass[0], beats=bass[1])
        for f in figure:
            self.broken(bar, harmony, **f)
        for v, *places in hits:
            self.hits(bar, len(harmony), v, *places)
        return bar + len(harmony)


# ---------------------------------------------------------------- a reel: "Nobody Pays the Cook"
RA = '''d5 a4 f#4 a4 d5:2 f#5:2 | e5 d5 c#5 b4 a4:2 f#4:2 | g4 b4 d5 b4 a4 d5 f#5:2 | e5:2 c#5:2 a4:4 |
        d5 a4 f#4 a4 d5:2 f#5:2 | g5 f#5 e5 d5 b4:2 g4:2 | a4 b4 c#5 d5 e5 c#5 a4 c#5 | d5:2 a4:2 d5:4'''
RB = '''f#5:2 a5:2 f#5 e5 d5:2 | g5:2 b5:2 g5 f#5 e5:2 | a5 g5 f#5 e5 d5:2 b4:2 | c#5 d5 e5 c#5 a4:4 |
        f#5:2 a5:2 f#5 e5 d5:2 | b4 c#5 d5 e5 f#5:2 d5:2 | g5 f#5 e5 d5 c#5 b4 a4 c#5 | d5:2 f#5:2 d5:4'''
RC = 'f#4:4 b4:4 | d5:6 c#5:2 | b4:4 g4:4 | a4:8 | g4:4 b4:4 | d5:4 e5:4 | c#5:4 a#4:4 | c#5:8'
RC2 = 'f#4:4 b4:4 | d5:6 c#5:2 | b4:4 g4:4 | a4:8 | g4:4 b4:4 | d5:4 g5:4 | f#5:4 e5:4 | c#5:4 e5:4'
RHA, RHB = 'D A/D G/D A D G A D', 'D Em D/Bm A D Bm G/A D'
RHC, RHC2 = 'Bm Bm G D G G/Em F# F#', 'Bm Bm G D G G D/Em A'


def cook(out):
    """Nobody Pays the Cook: a reel; fiddle and recorder argue about the bill, the lute has already left through the kitchen."""
    s = Tavern(.158, size=8, beat=2, lilt=(0, .07), drift=.008)
    s.scale = key(2)
    T, C = lambda t: tune(t, 8), chords
    chop = ((0, 'b', 1.1), (2, 's', 1), (3, 's', .55), (4, 'f', .9), (6, 's', 1), (7, 's', .6))
    kit = (.56, ('frame', 0, 1), ('tap', 2, .7), ('tap', 3, .35), ('frame', 4, .6), ('tap', 6, .8), ('tap', 7, .45, 2, 1), ('rim', 0, .6), ('rim', 1, .3), ('rim', 2, .5), ('rim', 3, .3), ('rim', 4, .55), ('rim', 5, .3), ('rim', 6, .5), ('rim', 7, .35))
    big = (.6, ('drum', 0, .8), ('tamb', 2, .8), ('tamb', 6, 1), ('clap', 6, .55))
    pad = (.4, LOWER[:2])
    s.melody('lead', 0, T('d3:2 a3 d4 f#4:2 a3:2 | d3:2 a3 d4 e4 d4 a3:2 | d3:2 a3 d4 f#4:2 a3:2 | g3:2 b3 d4 c#4 b3 a3 c#4'), .66)
    s.hits(2, 2, .4, *kit[1:6])
    b = 4
    b = s.dance(b, C(RHA), ('fiddle', T(RA), .66, 0, .35), vel=.44, pattern=chop, hits=[(.42, *kit[1:])])
    b = s.dance(b, C(RHA), ('fiddle', T(RA), .7, 0, .45), ('lead', T(RA), .66, 0, 0), vel=.5, pattern=chop, bass=(.56, (0, 4)), hits=[kit], gut=.5)
    b = s.dance(b, C(RHB), ('recorder', T(RB), .74, 0, .4), vel=.5, pattern=chop, second=('fiddle', .42), bass=(.56, (0, 4)), hits=[kit], gut=.5)
    b = s.dance(b, C(RHB), ('recorder', T(RB), .72, 0, .45), ('fiddle', T(RB), .56, -1, .3), vel=.52, pattern=chop, pad=pad, bass=(.6, (0, 4)), hits=[kit], gut=.5)
    # the owner comes in: everybody looks at the table
    slow = ((0, 'b', 1), (3, 's', .6), (4, 's', .8), (6, 's', .6))
    walk = dict(who='harp', vel=.5, lo=43, hi=80, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 2)]])
    s.sing('cello', b, T(RC), .95, up=0)
    b = s.dance(b, C(RHC), vel=.36, pattern=slow, pad=(.36, (('viola', 55, 66), ('deep', 31, 31))), figure=[walk], hits=[(.34, ('frame', 0, 1), ('tap', 6, .6))])
    s.sing('violins', b, T(RC2), .85)
    s.sing('cello', b, T(RC2), .7, up=-12)
    b = s.dance(b, C(RHC2), vel=.42, pattern=slow, pad=(.4, (('viola', 55, 66), ('deep', 31, 31)), .3), figure=[walk], hits=[(.42, ('frame', 0, 1), ('tap', 4, .5), ('tap', 6, .7), ('tap', 7, .5))])
    b = s.dance(b, C(RHA), ('lead', T(RA), .8, 0, .2), ('recorder', T(RA), .5, 0, .3), vel=.46, pattern=chop, bass=(.56, (0, 4)), hits=[kit])
    b = s.dance(b, C(RHB), ('fiddle', T(RB), .78, 0, .45), vel=.52, pattern=chop, second=('recorder', .5), pad=pad, bass=(.6, (0, 4)), hits=[kit, big], gut=.5)
    # out into the yard, one step higher
    s.scale = key(4)
    up = lambda line: [[(at, None if m is None else m + 2, long) for at, m, long in row] for row in T(line)]
    for line, harmony in ((RA, RHA), (RB, RHB), (RA, RHA), (RB, RHB)):
        first = ('fiddle', up(line), .82, 0, .4)
        b = s.dance(b, lifted(C(harmony), 2), first, ('recorder', up(line), .6, 0, .3), ('lead', up(line), .6, -1 if line is RB else 0, 0), vel=.56, pattern=chop, second=('bow', .55), pad=(.48, LOWER), bass=(.66, (0, 4)), hits=[(.62, *kit[1:]), big], gut=.5)
    tag = up('d5 a4 f#4 a4 d5:2 f#5:2 | g5 f#5 e5 d5 c#5 b4 a4 c#5 | d5:4 -:4')
    s.dance(b, lifted(C('D G/A'), 2), ('fiddle', tag, .84, 0, 0), ('recorder', tag, .6, 0, 0), ('lead', tag, .7, 0, 0), vel=.58, pattern=chop, pad=(.48, LOWER), bass=(.66, (0, 4)), hits=[(.64, *kit[1:]), big])
    s.strum('lead', (b + 2) * 8, [52, 59, 64, 68, 76], .8, long=10)
    s.hits(b + 2, 1, .6, ('frame', 0, 1), ('drum', 0, .8))
    ending(s, b + 2, [40, 52, 59, 64, 68, 76], .6, roll=.03)
    b += 3
    return s, b, s.finish('cook', b * 8 * s.eighth + 4, out, room=(1.15, 1.), loud=-18., air=2.)


# ---------------------------------------------------------------- an amble: "The Donkey Knows the Way"
MA = '''c4:2 f4 g4 a4:2 c5:2 | bb4 a4 g4:2 d4:4 | g4:2 a4 bb4 c5:2 e4:2 | f4:3 g4 a4:4 |
        c5:2 d5 c5 a4:2 f4:2 | g4 a4 bb4:2 d5:4 | c5:2 a4:2 g4 a4 g4 e4 | f4:6 -:2'''
MB = '''d5:3 c5 bb4:2 d5:2 | c5:3 a4 f4:4 | bb4 a4 g4 a4 bb4:2 g4:2 | a4:2 c5:2 c5:4 |
        d5:3 e5 f5:2 d5:2 | c5:3 bb4 a4:4 | g4:2 b4:2 d5 c5 b4:2 | c5:6 -:2'''
MC = 'a4:4 d5:3 e5 | f5:3 e5 d5:4 | e5:4 c5:2 a4:2 | d5:8 | bb4:4 d5:4 | c5:3 bb4 a4:4 | g4:4 bb4:2 g4:2 | a4:4 c#5:4'
MHA, MHB, MHC = 'F Gm C F F/Dm Gm F/C F', 'Bb F Gm F Bb F G C', 'Dm Dm Am Dm Bb F Gm A'


def donkey(out):
    """The Donkey Knows the Way: a bassoon that takes its time, a lute that talks too much, and the last mile in the evening."""
    s = Tavern(.262, size=8, beat=2, lilt=(0, .12), sway=.03, slow=(64, .9))
    s.scale = key(5)
    T, C = lambda t: tune(t, 8), chords
    trot = ((0, 'b', 1), (2, 's', .8), (4, 'f', .85), (6, 's', .8), (7, 's', .4))
    hoof = (.4, ('rim', 0, 1), ('rim', 2, .5), ('rim', 4, .85), ('rim', 6, .5), ('rim', 7, .3), ('frame', 0, .6), ('tap', 4, .5))
    cart = dict(who='pizz', vel=.42, lo=41, hi=62, ring=2, shape=[[(0, 0), (2, 2), (4, 1), (6, 2)]])
    brook = dict(who='harp', vel=.42, lo=43, hi=81, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 4)], [(0, 0), (1, 2), (2, 4), (3, 3), (4, 5), (6, 4), (7, 3)]])
    b = s.dance(0, C('F Dm Gm C'), vel=.46, pattern=trot, hits=[(.3, *hoof[1:])], figure=[cart])
    b = s.dance(b, C(MHA), ('bassoon', T(MA), .7, -1, .15), vel=.42, pattern=trot, hits=[hoof], figure=[cart])
    b = s.dance(b, C(MHA), ('lead', T(MA), .84, 0, .3), ('bassoon', T(MA), .4, -1, 0), vel=.4, pattern=trot, pad=(.26, LOWER[:1]), bass=(.44, (0, 4)), hits=[hoof], figure=[cart])
    b = s.dance(b, C(MHB), ('clarinet', T(MB), .62, 0, .15), vel=.42, pattern=trot, second=('bassoon', .42, -12), pad=(.3, LOWER), bass=(.46, (0, 4)), hits=[hoof], figure=[brook])
    b = s.dance(b, C(MHA), ('fiddle', T(MA), .64, 0, .3), vel=.44, pattern=trot, second=('clarinet', .42), pad=(.32, LOWER), bass=(.5, (0, 4)), hits=[hoof], figure=[cart])
    # clouds, and nothing to hide under
    s.sing('fiddle', b, T(MC), .66)
    s.sing('cello', b, T('f4:8 | a4:4 f4:4 | c4:8 | f4:4 a4:4 | f4:8 | a4:4 f4:4 | d4:8 | e4:8'), .7, up=-12)
    b = s.dance(b, C(MHC), vel=.32, pattern=((0, 'b', 1), (3, 's', .7), (6, 's', .7)), pad=(.36, LOWER, .3), bass=(.44, (0,)), figure=[brook], hits=[(.2, ('frame', 0, 1), ('tap', 6, .5))])
    b = s.dance(b, C(MHB), ('tenor', T(MB), .74, 0, .25), ('lead', T(MB), .5, 0, 0), vel=.44, pattern=trot, second=('clarinet', .4), pad=(.32, LOWER), bass=(.5, (0, 4)), hits=[hoof], figure=[brook])
    b = s.dance(b, C(MHA), ('fiddle', T(MA), .74, 1, .3), ('clarinet', T(MA), .52, 0, 0), ('bassoon', T(MA), .5, -1, 0), vel=.48, pattern=trot, pad=(.38, LOWER), bass=(.56, (0, 4)), hits=[(.48, *hoof[1:]), (.3, ('tamb', 2, .8), ('tamb', 6, 1))], figure=[cart])
    b = s.dance(b, C('F Gm C F F/Dm Gm'), ('bassoon', T(MA)[:6], .62, -1, .1), vel=.36, pattern=trot, pad=(.24, LOWER[:2]), hits=[(.28, *hoof[1:])], figure=[cart])
    s.dance(b, C('F/C'), ('lead', T('c5:2 a4:2 g4 a4 g4 e4'), .6, 0, 0), vel=.3, pattern=trot, pad=(.22, LOWER[:2]))
    ending(s, b + 1, [41, 53, 60, 65, 69, 77], .5, roll=.08)
    s.sing('bassoon', b + 1, T('f3:8'), .44)
    s.add('rim', (b + 1) * 8 + 4, 0, 1, .3)
    b += 3
    return s, b, s.finish('donkey', b * 8 * s.eighth + 3, out, room=(1.2, .95), loud=-18., air=2.5, stage=dict(lute=(-.38, 1., .24)))


# ---------------------------------------------------------------- a work song: "Salt in the Rope"
SA = 'b4:3 d5:2 e5 | f#5:3 e5:2 d5 | e5:2 f#5 a5:3 | f#5:6 | b5:3 a5:2 f#5 | e5:2 d5 e5:3 | d5:2 c#5 b4:2 a4 | b4:6'
SB = 'd5:3 d5:2 c#5 | b4:3 f#4:3 | g4:2 a4 b4:3 | a4:6 | d5:3 e5:2 d5 | c#5:2 b4 a4:3 | b4:2 a4 f#4:2 e4 | f#4:6'
SB2 = 'd5:3 d5:2 c#5 | b4:3 f#4:3 | g4:2 a4 b4:3 | a4:6 | d5:3 e5:2 f#5 | e5:2 d5 c#5:3 | b4:2 d5 c#5:2 a4 | b4:6'
SC = 'f#5:6 | a5:3 f#5:3 | g5:3 e5:3 | f#5:6 | d5:3 g5:3 | f#5:3 d5:3 | e5:2 d5 c#5:3 | f#5:6'
SHA, SHB, SHB2, SHC = 'Bm Bm A D Bm Em G/F#m Bm', 'D Bm G D D A Bm F#m', 'D Bm G D D A G/A Bm', 'Bm D Em D G D A F#'


def rope(out):
    """Salt in the Rope: one calls, the rest pull. Low strings, a stamping foot, and a thin moon in the middle."""
    s = Tavern(.245, size=6, beat=3, lilt=(0, .05, .02), slow=(92, .7))
    s.scale = key(2)
    C = chords
    pull = ((0, 'b', 1.1), (2, 's', .5), (3, 's', 1), (5, 's', .6))
    foot = (.5, ('drum', 0, .8), ('frame', 0, 1), ('clap', 3, .4), ('tap', 3, .9), ('tap', 5, .45), ('frame', 5, .35, 4, 3))
    wave = dict(who='harp', vel=.46, lo=42, hi=80, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4)], [(0, 0), (1, 2), (2, 4), (3, 5), (4, 4), (5, 3)]])
    low_ = (('viola', 55, 66), ('deep', 31, 31))
    A, B, B2 = tune(SA), tune(SB), tune(SB2)
    s.hits(0, 4, .42, *foot[1:])
    b = s.dance(0, C('Bm Bm A Bm'), vel=.4, pattern=pull, bass=(.5, (0,)))

    def call(b, one, all_, line, harmony, v, vel, hits, **more):
        """Two bars alone, two bars with everybody."""
        gap = [[(0, None, 6)]] * 2
        s.melody(one, b, line, v, up=more.pop('up', 0), ornaments=.12)
        for who, w, up in all_:
            s.melody(who, b, gap + line[2:4] + gap + line[6:8], w, up=up)
        return s.dance(b, C(harmony), vel=vel, pattern=pull, hits=[hits], **more)

    b = call(b, 'cello', (('viola', .9, -12), ('bassoon', .5, -12), ('tenor', .5, 0)), A, SHA, .95, .46, foot, up=-12, bass=(.56, (0, 3)))
    b = call(b, 'cello', (('viola', .9, -12), ('horn', .5, -12), ('fiddle', .56, 0)), A, SHA, .98, .5, foot, up=-12, bass=(.6, (0, 3)), pad=(.32, low_))
    b = s.dance(b, C(SHB), ('fiddle', B, .72, 0, .25), ('lead', B, .6, 0, 0), vel=.52, pattern=pull, second=('tenor', .5), pad=(.4, LOWER), bass=(.6, (0, 3)), hits=[foot], gut=.5)
    b = s.dance(b, C(SHB2), ('fiddle', B2, .76, 0, .25), ('cello', B2, .8, -1, 0), vel=.54, pattern=pull, second=('tenor', .52), pad=(.42, low_), bass=(.62, (0, 3)), hits=[foot], gut=.5)
    b = call(b, 'tenor', (('fiddle', .6, 0), ('viola', .9, -12), ('horn', .5, -12)), A, SHA, .8, .48, foot, bass=(.58, (0, 3)), figure=[wave])
    # the wind drops
    s.sing('flute', b, tune(SC), .62)
    b = s.dance(b, C(SHC), vel=.3, pattern=((0, 'b', 1), (3, 's', .6)), pad=(.36, LOWER, .2), figure=[wave], hits=[(.2, ('drum', 0, 1, 2, 0))])
    s.sing('fiddle', b, tune(SC), .7)
    s.sing('cello', b, tune('d4:6 | f#4:3 a4:3 | b4:3 g4:3 | a4:6 | b4:3 d4:3 | a4:3 f#4:3 | c#4:6 | c#4:3 a#3:3'), .85, up=-12)
    b = s.dance(b, C(SHC), vel=.38, pattern=((0, 'b', 1), (3, 's', .7), (5, 's', .5)), pad=(.42, low_, .3), bass=(.5, (0,)), figure=[wave], hits=[(.32, ('drum', 0, 1), ('tap', 3, .6), ('tap', 5, .4))])
    b = call(b, 'cello', (('fiddle', .8, 0), ('tenor', .6, 0), ('horn', .6, -12), ('viola', .95, -12)), A, SHA, 1., .56, (.56, *foot[1:]), up=-12, bass=(.66, (0, 3)), pad=(.4, low_))
    b = s.dance(b, C(SHA), ('fiddle', A, .82, 0, .25), ('tenor', A, .56, 0, 0), ('cello', A, .9, -1, 0), vel=.58, pattern=pull, pad=(.48, low_), bass=(.68, (0, 3)), hits=[(.58, *foot[1:]), (.4, ('tamb', 3, 1))], figure=[wave], gut=.5)
    b = s.dance(b, C(SHB), ('fiddle', B, .84, 0, .25), ('flute', B, .56, 0, 0), ('lead', B, .66, 0, 0), vel=.58, pattern=pull, second=('horn', .5, -12), pad=(.5, LOWER), bass=(.68, (0, 3)), hits=[(.58, *foot[1:]), (.4, ('tamb', 3, 1))], figure=[wave], gut=.5)
    b = s.dance(b, C(SHB2), ('fiddle', B2, .86, 0, .25), ('flute', B2, .56, 0, 0), ('cello', B2, .9, -1, 0), vel=.6, pattern=pull, second=('horn', .5, -12), pad=(.5, LOWER), bass=(.7, (0, 3)), hits=[(.6, *foot[1:]), (.42, ('tamb', 3, 1))], figure=[wave], gut=.5)
    s.melody('cello', b, tune('b4:3 d5:2 e5 | f#5:3 e5:2 d5 | d5:2 c#5 b4:2 a4'), .9, up=-12)
    s.dance(b, C('Bm Bm G/F#m'), vel=.4, pattern=pull, hits=[(.4, *foot[1:])], pad=(.28, low_))
    ending(s, b + 3, [47 - 12, 47, 54, 59, 62, 66], .56, roll=.05)
    s.sing('cello', b + 3, tune('b3:6'), .8)
    s.hits(b + 3, 1, .5, ('drum', 0, 1), ('frame', 0, .8))
    b += 5
    return s, b, s.finish('rope', b * 6 * s.eighth + 3, out, room=(1.5, .9), loud=-18., air=2., stage=dict(lute=(-.38, 1., .24)))


ROOMS = SONGS = dict(cook=cook, donkey=donkey, rope=rope)

if __name__ == '__main__':
    run(SONGS)
